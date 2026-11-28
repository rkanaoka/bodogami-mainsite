# Bodogami — comandos de produção (VPS com Docker)
#
# No servidor (dentro da pasta do projeto):
#   make init      → primeira instalação (gera .env.prod, sobe, cria tabelas, conteúdo e admin)
#   make up / down / restart / logs / ps
#   make release   → backup + build + sobe + migra (o que o deploy roda no servidor)
#
# Na sua máquina (com acesso SSH à VPS):
#   make deploy DEPLOY_HOST=usuario@ip-da-vps
#
# Configurações locais de deploy podem ficar em .deploy.env (não vai para o Git), ex.:
#   DEPLOY_HOST=root@123.45.67.89
#   DEPLOY_PATH=/opt/bodogami-site
#   DEPLOY_BRANCH=main

-include .deploy.env

PROJECT       ?= bodogami
ENV_FILE      ?= .env.prod
DEPLOY_HOST   ?=
DEPLOY_PATH   ?= /opt/bodogami-site
DEPLOY_BRANCH ?= main
BACKUP_DIR    ?= backups
KEEP_BACKUPS  ?= 14

# Lê do .env.prod sem interpretar o resto do arquivo (senhas podem ter caracteres especiais)
envget = $(shell grep -E '^$(1)=' $(ENV_FILE) 2>/dev/null | tail -1 | cut -d= -f2-)
PROXY_NETWORK ?= $(call envget,PROXY_NETWORK)
APP_PORT      ?= $(call envget,APP_PORT)

COMPOSE_FILES := -f docker-compose.yml $(if $(strip $(PROXY_NETWORK)),-f docker-compose.proxy.yml)
COMPOSE       := docker compose -p $(PROJECT) --env-file $(ENV_FILE) $(COMPOSE_FILES)
DB_EXEC       := $(COMPOSE) exec -T db sh -c
STAMP         := $(shell date +%Y%m%d-%H%M%S)

.DEFAULT_GOAL := help
.PHONY: help env check-env init build up down restart logs ps shell db-shell migrate seed admin \
        backup restore release deploy prune status

help: ## Lista os comandos
	@awk 'BEGIN {FS = ":.*##"; printf "\nUso: make \033[36m<comando>\033[0m\n\n"} /^[a-zA-Z_-]+:.*##/ { printf "  \033[36m%-10s\033[0m %s\n", $$1, $$2 }' $(MAKEFILE_LIST)
	@echo ""

# ---------------------------------------------------------------- configuração

env: ## Cria o .env.prod com senhas aleatórias (não sobrescreve se já existir)
	@if [ -f $(ENV_FILE) ]; then echo "$(ENV_FILE) já existe — nada a fazer."; exit 0; fi; \
	cp .env.prod.example $(ENV_FILE); \
	for key in SESSION_SECRET DB_PASSWORD DB_ROOT_PASSWORD; do \
	  val=$$(openssl rand -hex 32); \
	  sed -i "s|^$$key=__GERAR__|$$key=$$val|" $(ENV_FILE); \
	done; \
	chmod 600 $(ENV_FILE); \
	echo "✓ $(ENV_FILE) criado. Revise DOMAIN, BASE_URL, APP_PORT e PROXY_NETWORK antes de subir."

check-env:
	@test -f $(ENV_FILE) || { echo "✗ $(ENV_FILE) não encontrado. Rode 'make env' primeiro."; exit 1; }
	@! grep -q '__GERAR__' $(ENV_FILE) || { echo "✗ Há valores __GERAR__ no $(ENV_FILE)."; exit 1; }
	@if [ -n "$(strip $(PROXY_NETWORK))" ] && ! docker network inspect $(PROXY_NETWORK) >/dev/null 2>&1; then \
	  echo "✗ Rede do proxy '$(PROXY_NETWORK)' não existe (veja 'docker network ls')."; exit 1; fi

init: env ## Primeira instalação: sobe tudo, cria tabelas, conteúdo inicial e usuário admin
	@$(MAKE) --no-print-directory check-env
	$(COMPOSE) up -d --build
	@$(MAKE) --no-print-directory migrate seed
	@echo ""
	@echo "Agora crie seu acesso ao painel:"
	@echo "  make admin NAME=\"Seu Nome\" EMAIL=voce@bodogami.com.br"

# ---------------------------------------------------------------- ciclo de vida

build: check-env ## Gera a imagem do app
	$(COMPOSE) build --pull app

up: check-env ## Sobe o app e o banco (em segundo plano)
	$(COMPOSE) up -d
	@$(MAKE) --no-print-directory status

down: ## Derruba os containers (dados e uploads são preservados nos volumes)
	$(COMPOSE) down

restart: check-env ## Reinicia só o app
	$(COMPOSE) restart app

logs: ## Acompanha os logs (make logs S=db para o banco)
	$(COMPOSE) logs -f --tail=100 $(or $(S),app)

ps: ## Mostra os containers do projeto
	$(COMPOSE) ps

status: ## Verifica se o site está respondendo
	@port="$(or $(APP_PORT),3010)"; \
	for i in $$(seq 1 30); do \
	  if curl -fsS -o /dev/null "http://127.0.0.1:$$port/robots.txt"; then echo "✓ Site respondendo em http://127.0.0.1:$$port"; exit 0; fi; \
	  sleep 2; \
	done; \
	echo "✗ Site não respondeu em http://127.0.0.1:$$port — veja 'make logs'"; exit 1

shell: ## Abre um terminal dentro do container do app
	$(COMPOSE) exec app sh

db-shell: ## Abre o cliente MySQL
	$(COMPOSE) exec db sh -c 'mysql -u"$$MYSQL_USER" -p"$$MYSQL_PASSWORD" "$$MYSQL_DATABASE"'

# ---------------------------------------------------------------- banco e conteúdo

migrate: ## Cria/atualiza as tabelas
	$(COMPOSE) exec -T app node scripts/migrate.js

seed: ## Carrega o conteúdo inicial (só preenche o que estiver vazio)
	$(COMPOSE) exec -T app node scripts/seed.js

admin: ## Cria/redefine usuário do painel: make admin NAME="Nome" EMAIL=a@b.com [PASS=senha]
	@test -n "$(EMAIL)" || { echo 'Uso: make admin NAME="Seu Nome" EMAIL=voce@bodogami.com.br [PASS=senha]'; exit 1; }
	$(COMPOSE) exec -T app node scripts/create-admin.js "$(or $(NAME),Admin)" "$(EMAIL)" $(if $(PASS),"$(PASS)")

backup: ## Salva banco + uploads em backups/AAAAMMDD-HHMMSS (guarda os últimos KEEP_BACKUPS)
	@mkdir -p $(BACKUP_DIR)
	@$(DB_EXEC) 'exec mysqldump --single-transaction --no-tablespaces -u"$$MYSQL_USER" -p"$$MYSQL_PASSWORD" "$$MYSQL_DATABASE"' 2>/dev/null \
	  | gzip > $(BACKUP_DIR)/$(STAMP)-db.sql.gz
	@$(COMPOSE) exec -T app tar -czf - -C /app/public uploads > $(BACKUP_DIR)/$(STAMP)-uploads.tar.gz
	@test -s $(BACKUP_DIR)/$(STAMP)-db.sql.gz || { echo "✗ Backup do banco vazio"; exit 1; }
	@ls -1t $(BACKUP_DIR)/*-db.sql.gz 2>/dev/null | tail -n +$$(( $(KEEP_BACKUPS) + 1 )) | xargs -r rm -f
	@ls -1t $(BACKUP_DIR)/*-uploads.tar.gz 2>/dev/null | tail -n +$$(( $(KEEP_BACKUPS) + 1 )) | xargs -r rm -f
	@echo "✓ Backup: $(BACKUP_DIR)/$(STAMP)-db.sql.gz e $(BACKUP_DIR)/$(STAMP)-uploads.tar.gz"

restore: ## Restaura o banco: make restore FILE=backups/xxx-db.sql.gz [UPLOADS=backups/xxx-uploads.tar.gz]
	@test -f "$(FILE)" || { echo "Uso: make restore FILE=backups/AAAAMMDD-HHMMSS-db.sql.gz"; exit 1; }
	@printf "Isto vai SUBSTITUIR o banco atual por $(FILE). Digite 'sim' para continuar: "; read ok; [ "$$ok" = "sim" ]
	gunzip -c "$(FILE)" | $(DB_EXEC) 'exec mysql -u"$$MYSQL_USER" -p"$$MYSQL_PASSWORD" "$$MYSQL_DATABASE"'
	@if [ -n "$(UPLOADS)" ]; then $(COMPOSE) exec -T app tar -xzf - -C /app/public < "$(UPLOADS)" && echo "✓ Uploads restaurados"; fi
	@echo "✓ Banco restaurado"

# ---------------------------------------------------------------- deploy

release: check-env ## (no servidor) backup → build → sobe → migra → verifica
	@if [ -n "$$($(COMPOSE) ps -q db 2>/dev/null)" ]; then $(MAKE) --no-print-directory backup; else echo "(sem banco rodando — backup pulado)"; fi
	$(COMPOSE) build --pull app
	$(COMPOSE) up -d --remove-orphans
	@$(MAKE) --no-print-directory migrate status
	@docker image prune -f --filter "label=com.docker.compose.project=$(PROJECT)" >/dev/null 2>&1 || true
	@echo "✓ Release concluído em $$(date '+%d/%m/%Y %H:%M')"

deploy: ## (da sua máquina) atualiza o código na VPS via SSH e roda o release
	@test -n "$(DEPLOY_HOST)" || { echo "Informe DEPLOY_HOST (ex.: make deploy DEPLOY_HOST=root@1.2.3.4) ou crie .deploy.env"; exit 1; }
	@echo "→ Deploy da branch '$(DEPLOY_BRANCH)' em $(DEPLOY_HOST):$(DEPLOY_PATH)"
	ssh $(DEPLOY_HOST) 'set -e; cd $(DEPLOY_PATH); \
	  git fetch --prune origin; \
	  git checkout $(DEPLOY_BRANCH); \
	  git pull --ff-only origin $(DEPLOY_BRANCH); \
	  echo "  versão: $$(git log -1 --format="%h %s")"; \
	  make release'

prune: ## Remove imagens Docker antigas sem uso (não mexe em volumes)
	docker image prune -f
