# ─────────────────────────────────────────────────────────────────────────────
# bodogami-mainsite (site.bodogami.tech) — Makefile (produção / VPS)
#
# Opera sobre o docker-compose.yml da raiz (site + MySQL próprio), que já
# assume que existe uma stack "infra" rodando o Traefik na rede externa
# `infra_default`. Diferente dos outros projetos, este sobe o próprio banco
# (MySQL, sem porta exposta) — dados e uploads ficam em volumes Docker.
#
# Uso: make <target>
# ─────────────────────────────────────────────────────────────────────────────
.DEFAULT_GOAL := help
.PHONY: help env check-env init up down restart deploy logs ps status build pull \
        migrate seed admin backup restore shell shell-db dump-local import-initial

COMPOSE = docker compose
SITE    = $(COMPOSE) exec -T bodogami-mainsite
DB      = $(COMPOSE) exec -T bodogami-mainsite-db sh -c
MYSQL   = mysql -u"$$MYSQL_USER" -p"$$MYSQL_PASSWORD" "$$MYSQL_DATABASE"
UPLOADS_VOLUME = bodogami-mainsite_uploads

BACKUP_DIR   ?= backups
KEEP_BACKUPS ?= 14
STAMP        := $(shell date +%Y%m%d-%H%M%S)

# Primeiro dump (local → prod). Arquivos fora do Git e da imagem Docker.
INITIAL_DUMP    ?= db/initial-dump.sql.gz
INITIAL_UPLOADS ?= db/initial-uploads.tar.gz
LOCAL_ENV       ?= .env
# Lê uma variável do .env local sem interpretar o arquivo (remove aspas e espaços)
localenv = $(strip $(subst ",,$(subst ',,$(shell grep -E '^$(1) *=' $(LOCAL_ENV) 2>/dev/null | tail -1 | cut -d= -f2-))))

## ── Help ─────────────────────────────────────────────────────────────────────
help:
	@echo ""
	@echo "  bodogami-mainsite (site.bodogami.tech) — comandos disponíveis (prod/VPS)"
	@echo "  ─────────────────────────────────────────────────────────────────"
	@echo "  make env          Cria o .env com senhas aleatórias (não sobrescreve)"
	@echo "  make init         1a instalação: sobe tudo + tabelas + conteúdo inicial"
	@echo "  make admin NAME=\"Nome\" EMAIL=a@b.com [PASS=senha]  Cria/redefine usuário do painel"
	@echo "  ─────────────────────────────────────────────────────────────────"
	@echo "  make up           Sobe o site + banco em background"
	@echo "  make down         Para e remove os containers (volumes preservados)"
	@echo "  make restart      Para e sobe de novo (sem rebuild)"
	@echo "  make deploy       git pull + backup + rebuild da imagem + up -d (fluxo padrão de deploy)"
	@echo "  make build        Rebuilda a imagem sem cache (sem subir)"
	@echo "  make pull         git pull na branch atual"
	@echo "  make logs         Segue os logs de todos os serviços"
	@echo "  make logs s=NAME  Segue os logs de um serviço específico (ex: s=bodogami-mainsite-db)"
	@echo "  make ps           Lista os containers em execução"
	@echo "  make status       Mostra o healthcheck do site"
	@echo "  ─────────────────────────────────────────────────────────────────"
	@echo "  make migrate      Cria/atualiza as tabelas manualmente"
	@echo "  make seed         Carrega o conteúdo inicial (só preenche o que estiver vazio)"
	@echo "  make backup       Banco + uploads em backups/ (guarda os últimos $(KEEP_BACKUPS))"
	@echo "  make restore f=   Restaura um .sql.gz (ex: f=backups/AAAAMMDD-HHMMSS-db.sql.gz [u=...-uploads.tar.gz])"
	@echo "  make shell        sh no container do site"
	@echo "  make shell-db     cliente MySQL no container do banco"
	@echo "  ─────────────────────────────────────────────────────────────────"
	@echo "  make dump-local      (sua máquina) Gera $(INITIAL_DUMP) a partir do banco do .env local"
	@echo "  make import-initial  (VPS) Importa o primeiro dump em prod — roda UMA única vez"
	@echo ""

## ── Configuração ─────────────────────────────────────────────────────────────
env:
	@if [ -f .env ]; then echo ".env já existe — nada a fazer."; exit 0; fi; \
	cp .env.prod.example .env; \
	for key in SESSION_SECRET DB_PASSWORD DB_ROOT_PASSWORD; do \
	  sed -i "s|^$$key=__GERAR__|$$key=$$(openssl rand -hex 32)|" .env; \
	done; \
	chmod 600 .env; \
	echo "✓  .env criado. Revise BASE_URL e SMTP_* antes de subir."

check-env:
	@test -f .env || { echo "✗  .env não encontrado. Rode 'make env' primeiro."; exit 1; }
	@! grep -q '__GERAR__' .env || { echo "✗  Há valores __GERAR__ no .env."; exit 1; }
	@for key in SESSION_SECRET DB_NAME DB_USER DB_PASSWORD DB_ROOT_PASSWORD; do \
	  val=$$(grep -E "^$$key *=" .env | tail -1 | cut -d= -f2- | tr -d "\"' "); \
	  test -n "$$val" || { echo "✗  $$key não está definido no .env (gere senhas com: openssl rand -hex 32)."; exit 1; }; \
	done
	@! grep -qE '^DB_USER *= *"?root"?$$' .env || { echo "✗  DB_USER não pode ser 'root' (a imagem do MySQL cria esse usuário à parte)."; exit 1; }
	@test $$(grep -E '^SESSION_SECRET *=' .env | tail -1 | cut -d= -f2- | tr -d "\"' " | wc -c) -gt 32 || { echo "✗  SESSION_SECRET precisa ter pelo menos 32 caracteres."; exit 1; }

init: env
	@$(MAKE) --no-print-directory check-env
	$(COMPOSE) up -d --build --wait
	@$(MAKE) --no-print-directory seed
	@echo ""
	@echo "Agora crie seu acesso ao painel:"
	@echo "  make admin NAME=\"Seu Nome\" EMAIL=voce@bodogami.com.br"

## ── Docker ───────────────────────────────────────────────────────────────────
up: check-env
	$(COMPOSE) up -d
	@echo "✓  Serviços no ar."

down:
	$(COMPOSE) down

restart: down up

build: check-env
	$(COMPOSE) build --no-cache

pull:
	git pull

# Fluxo padrão de deploy na VPS: atualiza o código, faz backup (se o banco já
# estiver rodando), rebuilda a imagem e recria os containers. As tabelas são
# criadas/atualizadas automaticamente pelo container do site ao subir (ver CMD
# no Dockerfile) — não é preciso rodar `make migrate` à parte.
deploy: pull
	@$(MAKE) --no-print-directory check-env
	@if [ "$$(docker inspect -f '{{.State.Health.Status}}' bodogami-mainsite-db 2>/dev/null)" = "healthy" ]; then \
	  $(MAKE) --no-print-directory backup; \
	else echo "(banco não está no ar/saudável — backup pulado)"; fi
	@$(MAKE) --no-print-directory build up
	@echo "✓  Deploy concluído."

logs:
ifdef s
	$(COMPOSE) logs -f $(s)
else
	$(COMPOSE) logs -f
endif

ps:
	$(COMPOSE) ps

status:
	@docker inspect --format '{{.Name}}: {{.State.Health.Status}}' bodogami-mainsite

## ── Banco e conteúdo ─────────────────────────────────────────────────────────
migrate:
	$(SITE) node scripts/migrate.js
	@echo "✓  Migrações aplicadas."

seed:
	$(SITE) node scripts/seed.js
	@echo "✓  Seed concluído."

admin:
ifndef EMAIL
	@echo 'Uso: make admin NAME="Seu Nome" EMAIL=voce@bodogami.com.br [PASS=senha]'
	@exit 1
endif
	$(SITE) node scripts/create-admin.js "$(or $(NAME),Admin)" "$(EMAIL)" $(if $(PASS),"$(PASS)")

## ── Backup ───────────────────────────────────────────────────────────────────
backup:
	@mkdir -p $(BACKUP_DIR)
	@$(DB) 'exec mysqldump --single-transaction --no-tablespaces -u"$$MYSQL_USER" -p"$$MYSQL_PASSWORD" "$$MYSQL_DATABASE"' 2>/dev/null \
	  | gzip > $(BACKUP_DIR)/$(STAMP)-db.sql.gz
	@# Lê o volume direto (não depende do container do site estar rodando)
	@docker run --rm -v $(UPLOADS_VOLUME):/data/uploads:ro alpine tar -czf - -C /data uploads > $(BACKUP_DIR)/$(STAMP)-uploads.tar.gz
	@test -s $(BACKUP_DIR)/$(STAMP)-db.sql.gz || { echo "✗  Backup do banco vazio"; exit 1; }
	@ls -1t $(BACKUP_DIR)/*-db.sql.gz 2>/dev/null | tail -n +$$(( $(KEEP_BACKUPS) + 1 )) | xargs -r rm -f
	@ls -1t $(BACKUP_DIR)/*-uploads.tar.gz 2>/dev/null | tail -n +$$(( $(KEEP_BACKUPS) + 1 )) | xargs -r rm -f
	@echo "✓  Backup: $(BACKUP_DIR)/$(STAMP)-db.sql.gz e $(BACKUP_DIR)/$(STAMP)-uploads.tar.gz"

restore:
ifndef f
	@echo "Uso: make restore f=backups/AAAAMMDD-HHMMSS-db.sql.gz [u=backups/AAAAMMDD-HHMMSS-uploads.tar.gz]"
	@exit 1
endif
	@printf "Isto vai SUBSTITUIR o banco atual por $(f). Digite 'sim' para continuar: "; read ok; [ "$$ok" = "sim" ]
	gunzip -c "$(f)" | $(DB) 'exec mysql -u"$$MYSQL_USER" -p"$$MYSQL_PASSWORD" "$$MYSQL_DATABASE"'
	@if [ -n "$(u)" ]; then docker run --rm -i -v $(UPLOADS_VOLUME):/data/uploads alpine tar -xzf - -C /data < "$(u)" && echo "✓  Uploads restaurados"; fi
	@echo "✓  Banco restaurado."

## ── Shells ───────────────────────────────────────────────────────────────────
shell:
	$(COMPOSE) exec bodogami-mainsite sh

shell-db:
	$(COMPOSE) exec bodogami-mainsite-db sh -c 'mysql -u"$$MYSQL_USER" -p"$$MYSQL_PASSWORD" "$$MYSQL_DATABASE"'

## ── Primeiro dump (local → prod, uma única vez) ──────────────────────────────
# 1. Na sua máquina: `make dump-local` lê DB_HOST/DB_PORT/DB_USER/DB_PASSWORD/
#    DB_NAME do .env local e gera $(INITIAL_DUMP) (estrutura + dados, sem a
#    tabela de sessões) e, se houver, $(INITIAL_UPLOADS) com public/uploads.
#    O mysqldump roda num container mysql:8.0 (não precisa de MySQL instalado);
#    localhost/127.0.0.1 vira host.docker.internal para alcançar o banco local.
# 2. Copie os arquivos para a VPS (scp — ficam fora do Git de propósito).
# 3. Na VPS, com o site já no ar (`make env` + `make up`): `make import-initial`.
#    Faz backup, importa e grava a tabela-marcador `_initial_import`; se ela já
#    existir, o comando se recusa a rodar de novo.
dump-local:
	@test -f $(LOCAL_ENV) || { echo "✗  $(LOCAL_ENV) não encontrado (use LOCAL_ENV=caminho/do/.env)."; exit 1; }
	@test -n "$(call localenv,DB_NAME)" || { echo "✗  DB_NAME não definido em $(LOCAL_ENV)."; exit 1; }
	@host="$(or $(call localenv,DB_HOST),localhost)"; \
	case "$$host" in localhost|127.0.0.1) host=host.docker.internal;; esac; \
	echo "→ Dump de $(call localenv,DB_NAME) em $$host:$(or $(call localenv,DB_PORT),3306)…"; \
	docker run --rm -e MYSQL_PWD='$(call localenv,DB_PASSWORD)' --add-host=host.docker.internal:host-gateway mysql:8.0 \
	  sh -c 'mysqldump -h "$$0" -P "$$1" -u "$$2" --single-transaction --no-tablespaces \
	    --column-statistics=0 --set-gtid-purged=OFF --skip-triggers --default-character-set=utf8mb4 \
	    --add-drop-table --ignore-table="$$3.sessions" "$$3" > /tmp/d.sql && gzip -c /tmp/d.sql' \
	  "$$host" "$(or $(call localenv,DB_PORT),3306)" "$(or $(call localenv,DB_USER),root)" "$(call localenv,DB_NAME)" \
	  > $(INITIAL_DUMP) || { rm -f $(INITIAL_DUMP); echo "✗  Falha no dump."; exit 1; }
	@gunzip -c $(INITIAL_DUMP) | grep -q '^CREATE TABLE' || { rm -f $(INITIAL_DUMP); echo "✗  Dump sem tabelas — o banco $(call localenv,DB_NAME) está vazio?"; exit 1; }
	@echo "✓  $(INITIAL_DUMP): $$(gunzip -c $(INITIAL_DUMP) | grep -c '^CREATE TABLE') tabelas"
	@if ls public/uploads/* >/dev/null 2>&1; then tar -czf $(INITIAL_UPLOADS) -C public uploads && echo "✓  $(INITIAL_UPLOADS)"; fi
	@echo "Envie para a VPS:"
	@echo "     scp db/initial-*.gz usuario@VPS:/caminho/bodogami-mainsite/db/"

import-initial: check-env
	@test -f $(INITIAL_DUMP) || { echo "✗  $(INITIAL_DUMP) não encontrado (gere com 'make dump-local' e envie via scp)."; exit 1; }
	@test -n "$$($(COMPOSE) ps -q bodogami-mainsite-db 2>/dev/null)" || { echo "✗  Banco não está rodando — 'make up' primeiro."; exit 1; }
	@if $(DB) 'exec $(MYSQL) -N -e "SELECT imported_at FROM _initial_import"' 2>/dev/null; then \
	  echo "✗  O primeiro dump já foi importado (data acima). Não roda de novo."; exit 1; fi
	@printf "Isto vai SUBSTITUIR as tabelas de prod pelo conteúdo de $(INITIAL_DUMP). Digite 'sim' para continuar: "; read ok; [ "$$ok" = "sim" ]
	@$(MAKE) --no-print-directory backup
	gunzip -c $(INITIAL_DUMP) | $(DB) 'exec $(MYSQL)'
	@$(DB) 'exec $(MYSQL) -e "CREATE TABLE _initial_import (imported_at DATETIME NOT NULL); INSERT INTO _initial_import VALUES (NOW());"'
	@if [ -f $(INITIAL_UPLOADS) ]; then docker run --rm -i -v $(UPLOADS_VOLUME):/data/uploads alpine tar -xzf - -C /data < $(INITIAL_UPLOADS) && echo "✓  Uploads importados"; fi
	$(COMPOSE) restart bodogami-mainsite
	@echo "✓  Primeiro dump importado. Marcador gravado em _initial_import."
