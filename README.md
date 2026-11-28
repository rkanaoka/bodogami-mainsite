# Bodogami — site institucional

Site do restaurante **Bodogami** (www.bodogami.com.br), refeito do zero em **Node.js + MySQL** para substituir o WordPress, com painel administrativo próprio.

- **Home em capítulos com parallax**: fotos em tela cheia que se movem com a rolagem, textos que surgem, galeria horizontal fixa e navegação lateral numerada (GSAP ScrollTrigger + Lenis).
- **Painel `/admin`**: edita a home, páginas, blog, agenda, cardápio, perguntas frequentes, mídia, mensagens do formulário, configurações (endereço, horários, couvert, links) e usuários.
- **Conteúdo migrado** do site atual: páginas, 15 posts do blog, cardápio de mar/2025 (88 itens), agenda, FAQ e fotos. As URLs antigas do WordPress redirecionam (301) para as novas.

## Estrutura

```
app.js                  ← arquivo de inicialização (cPanel / Passenger)
src/
  app.js                ← Express: segurança, sessão, rotas
  routes/public.js      ← páginas do site, contato, sitemap, redirecionamentos
  routes/admin.js       ← painel (login, CRUD genérico, mídia, mensagens, usuários)
  admin/resources.js    ← define os conteúdos editáveis e seus campos
  lib/                  ← configurações, utilitários, e-mail
views/public/           ← templates EJS do site
views/admin/            ← templates EJS do painel
public/css, public/js   ← estilos e scripts (site.js = parallax)
public/uploads/         ← imagens (seed/ e wp/ = migradas; novas vão em AAAA/MM/)
db/schema.sql           ← estrutura do banco
db/seed.sql             ← conteúdo inicial pronto para importar no phpMyAdmin
db/seed/                ← fonte do conteúdo inicial (seed-data.js, wp.json)
scripts/                ← migrate, seed, create-admin, import-wp
```

## Rodar localmente

Requer Node.js 18.17+ e um MySQL 5.7+/MariaDB 10.3+.

```bash
npm install
cp .env.example .env          # ajuste DB_* e coloque NODE_ENV=development
npm run setup                 # cria as tabelas e carrega o conteúdo inicial
npm run admin:create -- "Seu Nome" voce@bodogami.com.br "uma-senha-forte"
npm run dev                   # http://localhost:3000  e  http://localhost:3000/admin
```

Comandos úteis:

| Comando | O que faz |
|---|---|
| `npm run db:migrate` | Cria/atualiza as tabelas (seguro repetir) |
| `npm run db:seed` | Preenche só o que estiver vazio |
| `npm run db:reset` | **Apaga** e recria home, cardápio, agenda, FAQ, páginas e posts |
| `npm run admin:create -- "Nome" email [senha]` | Cria usuário ou redefine a senha |
| `npm run import:wp` | Reimporta posts/páginas do WordPress (precisa das devDependencies) |

## Publicar em VPS com Docker (Makefile)

Cada projeto da VPS fica isolado: este sobe como o projeto Compose `bodogami`, com **MySQL próprio** (sem porta exposta) e o app publicado só em `127.0.0.1:APP_PORT`, para o proxy reverso que já atende os outros sites.

### Primeira instalação (na VPS)
```bash
git clone https://github.com/rkanaoka/bodogami-mainsite.git /opt/bodogami-site
cd /opt/bodogami-site
make env                 # gera .env.prod com senhas aleatórias
nano .env.prod           # revise DOMAIN, BASE_URL, APP_PORT (porta livre) e PROXY_NETWORK
make init                # build + sobe + tabelas + conteúdo inicial
make admin NAME="Rafael Kanaoka" EMAIL=seu-email@bodogami.com.br
```

### Ligar ao proxy reverso
- **Proxy em container (Traefik, nginx-proxy, Nginx Proxy Manager):** coloque o nome da rede dele em `PROXY_NETWORK` (veja `docker network ls`) e rode `make up`. O `docker-compose.proxy.yml` já traz os labels do Traefik e as variáveis do nginx-proxy. No NPM, aponte o host para `http://bodogami-app-1:3000`.
- **Nginx/Caddy instalado direto na VPS:** deixe `PROXY_NETWORK` vazio e encaminhe o domínio para `http://127.0.0.1:APP_PORT`. Exemplo Nginx:
  ```nginx
  server {
    server_name www.bodogami.com.br bodogami.com.br;
    client_max_body_size 10m;
    location / {
      proxy_pass http://127.0.0.1:3010;
      proxy_set_header Host $host;
      proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
      proxy_set_header X-Forwarded-Proto $scheme;
    }
  }
  ```
  Ative o HTTPS (ex.: `certbot --nginx`). O login do painel exige HTTPS em produção.

### Dia a dia
| Comando | Onde | O que faz |
|---|---|---|
| `make deploy` | sua máquina | SSH na VPS → `git pull` → `make release` |
| `make release` | VPS | backup → build → sobe → migra → verifica |
| `make up` / `make down` / `make restart` | VPS | sobe / derruba (dados preservados) / reinicia o app |
| `make logs` / `make ps` / `make status` | VPS | logs, containers, teste de resposta |
| `make backup` / `make restore FILE=…` | VPS | banco + uploads em `backups/` (guarda 14) |
| `make shell` / `make db-shell` | VPS | terminal no app / cliente MySQL |

Para o `make deploy`, crie um `.deploy.env` (fora do Git) na sua máquina:
```
DEPLOY_HOST=root@IP-DA-VPS
DEPLOY_PATH=/opt/bodogami-site
DEPLOY_BRANCH=main
```

## Publicar na HostGator (cPanel)

> **Importante:** o site precisa de suporte a **Node.js** na hospedagem. No cPanel, procure o ícone **"Setup Node.js App"** (ou "Node.js Selector"). Se ele não aparecer no seu plano, peça à HostGator para habilitar ou migre para um plano que suporte Node.js (ex.: VPS). Hospedagem só com PHP não roda este site.

### 1. Banco de dados
1. cPanel → **Bancos de dados MySQL®**: crie o banco (ex.: `usuario_bodogami`), um usuário e adicione o usuário ao banco com **todos os privilégios**.
2. cPanel → **phpMyAdmin** → selecione o banco → **Importar**:
   1. `db/schema.sql` (estrutura)
   2. `db/seed.sql` (conteúdo inicial)

   *(Alternativa: pelo Terminal, `npm run setup` faz os dois passos.)*

### 2. Enviar os arquivos
Use **cPanel → Git™ Version Control** (clonar este repositório) ou envie um `.zip` pelo **Gerenciador de Arquivos** para uma pasta **fora** do `public_html`, por exemplo `/home/usuario/bodogami-site`.
Não envie `node_modules/` nem `.env`.

### 3. Criar a aplicação Node.js
cPanel → **Setup Node.js App** → **Create Application**:

| Campo | Valor |
|---|---|
| Node.js version | 20 ou 22 (mínimo 18) |
| Application mode | Production |
| Application root | `bodogami-site` |
| Application URL | `www.bodogami.com.br` |
| Application startup file | `app.js` |

Em **Environment variables**, adicione as variáveis do `.env.example` (ou crie o arquivo `.env` dentro de `bodogami-site`):
`NODE_ENV=production`, `BASE_URL=https://www.bodogami.com.br`, `SESSION_SECRET` (texto aleatório longo), `DB_HOST=localhost`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` e, se quiser receber as mensagens por e-mail, `SMTP_*`.

Clique em **Run NPM Install** e depois em **Restart**.

### 4. Criar o primeiro acesso ao painel
No **Terminal** do cPanel (copie o comando "source …/activate" exibido no topo da página do app):

```bash
source /home/usuario/nodevenv/bodogami-site/20/bin/activate && cd ~/bodogami-site
npm run admin:create -- "Rafael Kanaoka" seu-email@bodogami.com.br
```

A senha gerada aparece na tela. Entre em `https://www.bodogami.com.br/admin` e troque a senha em **Usuários**.

### 5. Trocar o domínio do WordPress para o novo site
1. Faça **backup completo** do WordPress (cPanel → Backup) antes de qualquer mudança.
2. O app Node.js passa a responder pelo domínio escolhido em *Application URL*. Se o WordPress estiver no `public_html` do mesmo domínio, mova-o para uma subpasta (ex.: `public_html/wp-antigo`) ou para um subdomínio, para não conflitar.
3. Ative o **SSL** (cPanel → SSL/TLS Status → AutoSSL) — o login do painel exige HTTPS em produção.
4. Envie o novo sitemap no Google Search Console: `https://www.bodogami.com.br/sitemap.xml`.

### Atualizações e backup
- Depois de alterar o código: envie os arquivos (ou `git pull`) e clique em **Restart** no Setup Node.js App.
- Faça backup periódico do **banco** (phpMyAdmin → Exportar) e da pasta **`public/uploads`** (imagens enviadas pelo painel).

## Segurança
- Senhas com bcrypt, sessão em MySQL com cookie `httpOnly`/`secure`, proteção CSRF em todos os formulários, limite de tentativas no login e no contato, honeypot anti-spam, HTML do editor sanitizado, uploads restritos a imagens/PDF/MP4.
- O campo **Configurações → Avançado → Código extra no `<head>`** aceita scripts (Google Analytics, Pixel). Só dê acesso ao painel a pessoas de confiança.
