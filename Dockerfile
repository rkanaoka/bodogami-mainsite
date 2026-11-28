# Bodogami — imagem de produção
FROM node:20-alpine

ENV NODE_ENV=production \
    PORT=3000
WORKDIR /app

# Dependências primeiro (aproveita o cache do Docker quando só o código muda)
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --chown=node:node . .
# A pasta de uploads vira um volume; o conteúdo inicial (seed/, wp/) é copiado para ele na 1ª subida
RUN mkdir -p public/uploads && chown -R node:node public/uploads

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/robots.txt').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

# Cria/atualiza as tabelas (idempotente) antes de subir o servidor — o deploy
# não depende de rodar `make migrate` à parte. O banco já está saudável aqui
# (depends_on: service_healthy no docker-compose.yml).
CMD ["sh", "-c", "node scripts/migrate.js && node app.js"]
