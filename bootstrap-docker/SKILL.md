---
name: bootstrap-docker
description: Provisiona a camada Docker de um projeto novo no host do dono (Docker rootless, usuário burgos) usando a infraestrutura compartilhada (MongoDB rs0, PostgreSQL, MySQL, Redis com ACL, MinIO, Soketi, Gotenberg, Evolution). Use ao criar Dockerfile, docker-compose.yml, docker-compose.deploy.yml, .dockerignore, .env/.env.example e .gitignore de um projeto, ao escolher e registrar uma porta livre em /home/used_ports e ao criar usuário/banco/bucket exclusivos do projeto nos serviços compartilhados.
---

# Bootstrap Docker — projeto novo no host do dono

Esta skill ensina a montar, do zero, a camada de containers de um projeto novo **neste host**, seguindo
o que já existe em `~/code/opex`, `~/code/zaturno-crm`, `~/code/ciliar`, `~/code/dndicas`,
`~/code/engramind`, `~/code/bardin`, `~/code/grimfight`, `~/code/bg3-mcp`, `~/code/genai` e afins.

## Quando usar

- Projeto novo que vai rodar em container neste host (produção ou prévia do Opex).
- Projeto existente que ainda não tem `Dockerfile`/`docker-compose.yml`.
- Precisa de porta publicada, banco, bucket, Redis ou tempo real (Soketi) da infraestrutura
  compartilhada.

Não use para: deploy em PaaS (Vercel, Fly, Cloud Run) ou para subir um SGBD próprio do projeto em
produção (aqui os SGBDs são **compartilhados**; o projeto só ganha usuário e banco dentro deles).
Para o pipeline do GitHub Actions (build no runner + SCP + `docker compose up`), use a skill
`setup-ci-cd` depois desta; esta skill já deixa o `docker-compose.deploy.yml` pronto para ela.

## Regras de ouro

1. **Segredos nunca vão para arquivo versionado nem para a resposta/chat.** Senhas geradas vão só no
   `.env` do projeto (ignorado pelo git). O `.env.example` tem só chaves vazias ou placeholders.
2. **Senhas de administrador dos serviços compartilhados não são lidas para fora do container.** Use
   as variáveis de ambiente que já existem dentro do próprio container (`docker exec ... sh -c '...
   "$VAR"'`), assim a senha de root não aparece no seu terminal, no log nem no histórico.
3. **Um usuário por projeto, com acesso só ao próprio banco/prefixo/bucket.** Vários projetos antigos
   usam o root (`burgos`) na URI — não repita isso em projeto novo.
4. **Somente leitura na infraestrutura**, com duas exceções previstas: anotar a porta em
   `/home/used_ports` e criar usuário/banco/bucket/ACL do projeto. Nunca edite os
   `docker-compose` dos serviços compartilhados, nunca reinicie, recrie ou pare containers que não
   são do projeto.
5. Docker é **rootless** (usuário `burgos`): o build usa `network: host`, volumes de dados ficam com
   UID mapeado (ex.: `100998`), e não há `sudo`.
6. Gere senhas com `openssl rand -hex 24` (hex: não precisa de URL-encoding na URI).

## Inventário dos serviços compartilhados

Todos os serviços ficam em `/home/<serviço>/docker-compose.y(a)ml` e se conectam por **redes Docker
externas** já criadas. Um container do projeto alcança o serviço pelo **nome do container** como
hostname, desde que esteja na rede externa correspondente.

| Serviço | Container | Imagem | Rede externa | Host interno (container→container) | Porta no host | Autenticação / onde ficam as credenciais |
|---|---|---|---|---|---|---|
| MongoDB (replica set `rs0`, 1 nó, keyFile) | `mongodb` | `mongo:8.2.x` | `mongodb-network` | `mongodb:27017` | `0.0.0.0:27017` | root em `MONGO_INITDB_ROOT_USERNAME/PASSWORD` de `/home/mongodb/docker-compose.yaml` (env do container) |
| PostgreSQL | `postgresql` | `postgres:latest` (18.x) | `postgresql-network` | `postgresql:5432` | `0.0.0.0:5432` | superusuário em `POSTGRES_USER/PASSWORD` de `/home/postgresql/docker-compose.yaml` (env do container) |
| MySQL 8.0 | `mysql-server` | `mysql:8.0` | `mysql-network` | `mysql-server:3306` | `127.0.0.1:3306` | root em `MYSQL_ROOT_PASSWORD` de `/home/mysql/docker-compose.yml` (env do container) |
| Redis 8 (ACL por projeto) | `redis` | `redis:8.x-alpine` | `redis-network` | `redis:6379` | `127.0.0.1:6379` | `user default off`; usuários em `/home/redis/users.acl` (hash SHA-256); senhas em texto em `/home/redis/.secrets` (600), ex.: `REDIS_ADMIN_PASSWORD` |
| MinIO (S3) | `minio` | `minio/minio` | `minio-network` | `http://minio:9000` | `9000` (API), `9001` (console) | root em `MINIO_ROOT_USER/PASSWORD` de `/home/minio/docker-compose.yaml`; `mc` já existe no container. Endpoint público: `https://s3.nandoburgos.dev` |
| Soketi (Pusher) | `soketi` | `quay.io/soketi/soketi:1.4` | `soketi-network` | `http://soketi:6001` | `0.0.0.0:6001` | app padrão único: `SOKETI_DEFAULT_APP_ID/KEY/SECRET` em `/home/soketi/docker-compose.yaml` (compartilhado; isole por prefixo de canal) |
| Gotenberg (HTML→PDF/PNG) | `gotenberg` | `gotenberg/gotenberg:9.x-chromium` | `gotenberg-network` | `http://gotenberg:3000` | `127.0.0.1:3010` | sem autenticação; compose em `/home/burgos/opex-envs/gotenberg/` |
| Evolution API (WhatsApp) | `evolution-api` | `evoapicloud/evolution-api` | `evolution-network` | `http://evolution-api:8080` | `0.0.0.0:7100` | `apikey` na configuração de `/home/evolution-api/` |
| MCPs em container | `playwright-mcp`, `mcp-ingress` | — | `mcp` | `http://playwright-mcp:8931` | `127.0.0.1:8931` | — |
| Umami (analytics) | `umami-umami-1` | `ghcr.io/umami-software/umami` | `umami_default` (própria) | — | `0.0.0.0:3000` | painel próprio |

Observação: o Postgres do Umami (`umami-db-1`) é **privado do Umami**; não use para outros projetos.

### Como inferir do `docker ps` o que existe (sempre confira antes de confiar na tabela)

```bash
docker ps --format '{{.Names}}\t{{.Image}}\t{{.Ports}}\t{{.Networks}}'
docker network ls --format '{{.Name}}'
ls /home                     # um diretório por serviço compartilhado/projeto antigo
```

- **Imagem → serviço**: `mongo:*` = MongoDB; `postgres:*` = PostgreSQL (o que está na
  `postgresql-network`); `mysql:*` = MySQL; `redis:*` = Redis; `minio/minio` = MinIO;
  `soketi` = tempo real; `gotenberg` = PDF.
- **Coluna `Networks`**: a rede compartilhada é a que o container do serviço usa sozinho
  (`mongodb-network`, `postgresql-network`...). Projetos que consomem o serviço aparecem nessa mesma rede.
- **Coluna `Ports`**: `127.0.0.1:X->` = só local (não exponha mais que isso); `0.0.0.0:X->` = aberta.
- Se um serviço esperado **não** aparecer, não o crie por conta própria: avise o dono e pare (ou
  deixe a variável vazia no `.env` com um comentário).
- Para conferir a topologia do Mongo (o membro do `rs0` se anuncia como `mongodb:27017`):

  ```bash
  docker exec mongodb sh -c 'mongosh -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" \
    --authenticationDatabase admin --quiet --eval "rs.conf().members.map(m=>m.host)"'
  ```

  Consequência: **de dentro de um container** use `mongodb:27017` sem `directConnection`; **do host**
  (`pnpm dev`, scripts `npx tsx`) use `127.0.0.1:27017` **com** `directConnection=true`, senão o driver
  tenta resolver `mongodb` e falha.

### Telemetria compartilhada (somente com adesão confirmada)

O Opex é o piloto. A arquitetura prevê um Prometheus compartilhado, gerido por um ambiente do Opex.
Confirme a disponibilidade e a autorização para o projeto. Por padrão, deixe o Compose do app sem
essa rede e sem serviços de telemetria. Se faltar infraestrutura, informe a lacuna e prossiga com os
recursos existentes. Não instale dependências, altere serviços ou cadastre alvos durante o bootstrap.

- A rede Docker privada `prometheus-network` é externa. `http://prometheus:9090` é o endereço interno
  do serviço para consumidores autorizados. Nunca publique a porta no host, no proxy público ou no
  navegador. Somente os serviços autorizados participam da rede. O Prometheus coleta métricas agregadas
  em endpoint privado e protegido do app; uma rota pública de saúde não deve expor essas métricas.
- Referência para o **serviço compartilhado**: 1 vCPU, 1,5 GiB de RAM, coleta a cada 30 s e retenção
  de 15 dias ou 6 GiB, o que limitar primeiro. O histórico consolidado e os diagnósticos ficam no
  MongoDB do Opex. Nunca conecte o app ao banco do Opex para isso.
- Reutilize o Umami existente para eventos de produto quando adotado. Preserve os logs sanitizados do
  app. Grafana, Loki, Tempo e OpenTelemetry Collector ficam fora do bootstrap. Não gere carga para
  validar a coleta nem torne o health check dependente desses serviços.

## Escolher e registrar a porta

O arquivo `/home/used_ports` é o registro de portas do host. Formato: uma linha `PORTA -> projeto`,
agrupada por milhar (linha em branco entre grupos), em ordem numérica; sufixo ` (127.0.0.1)` quando a
porta é publicada só no loopback. Exemplo real do formato:

```
4012 -> zaturno crm
4013 -> abacatepay-mcp

5010 -> dev.dndicas
```

### Faixas observadas

| Faixa | Uso |
|---|---|
| 3000–3099 | ferramentas/infra (Umami 3000, Gotenberg 3010) |
| 3306, 5432, 6379, 9000/9001, 27017 | SGBDs e storage compartilhados — nunca usar |
| **4001–4099** | **apps e APIs de projetos em produção, sequenciais** ← faixa padrão para projeto novo |
| 5000–5099 | variantes de desenvolvimento (`dev.<projeto>`), OpenCode (5050) |
| 6000–6099 | bardin, Soketi (6001), `dev.bardin` (6010) |
| 6100, 6200 | instâncias extras do Opex |
| 7000 | Opex |
| **7001–7098** | **reservadas para as prévias do Opex — nunca use** |
| 7100 | Evolution API |
| 8000 | Engramind · 8931 Playwright MCP (loopback) · 9601 métricas do Soketi |

Atenção: há portas em uso que **não** estão no arquivo (ex.: 3101, 6100) e portas efêmeras altas
(3xxxx/4xxxx). Por isso a escolha cruza três fontes.

### Procedimento

```bash
# 1) Portas ocupadas: registro + sockets escutando + publicações do Docker (inclui containers parados)
used=$( {
  grep -oE '^[0-9]+' /home/used_ports
  ss -ltnH | awk '{print $4}' | grep -oE '[0-9]+$'
  docker ps -a --format '{{.Ports}}' | grep -oE ':[0-9]+->' | tr -d ':->'
} | sort -un )

# 2) Primeira livre na faixa adequada (produção: 4001–4099; dev: 5000–5099)
for p in $(seq 4001 4099); do
  echo "$used" | grep -qx "$p" || { echo "$p"; break; }
done
```

3. Confirme de novo só a porta escolhida (`ss -ltn | grep -w ":$PORTA"` e
   `grep -E "^$PORTA " /home/used_ports` não devem retornar nada).
4. **Anote no `/home/used_ports`** com a ferramenta de edição (não com `>`/`sed -i` cego): insira
   `PORTA -> <projeto>` na posição numérica correta, dentro do grupo da milhar, preservando as demais
   linhas e as linhas em branco. Use o mesmo nome do projeto Compose/diretório. Se publicar só no
   loopback, acrescente ` (127.0.0.1)`. Releia o arquivo logo antes de editar (outra sessão pode ter
   reservado a mesma porta) e releia depois para conferir.
5. Grave a porta no `.env` do projeto como `PORT=<PORTA>` (e no `.env.example` um valor de exemplo,
   não necessariamente o real).
6. Variante de dev separada (ex.: `dev.<projeto>`) só se o dono pedir; nesse caso registre-a também.

## Usuário e banco por projeto em cada SGBD

Convenções: `<proj>` = nome curto do projeto em minúsculas, sem espaço (ex.: `meuapp`). Banco
`<proj>`, usuário `<proj>_app` (Mongo/MySQL/Postgres) ou `<proj>` (Redis/MinIO). Gere a senha no
shell, use-a no comando e grave **direto** no `.env` — não a imprima.

```bash
PASS=$(openssl rand -hex 24)
```

Todos os comandos abaixo são idempotentes ou checam antes de criar. Rode só o(s) SGBD(s) que o
projeto usa.

### MongoDB (replica set `rs0`)

```bash
docker exec -i mongodb sh -c 'mongosh -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin --quiet' <<EOF
const db2 = db.getSiblingDB("<proj>");
const roles = [{ role: "readWrite", db: "<proj>" }, { role: "dbAdmin", db: "<proj>" }];
if (db2.getUser("<proj>_app")) {
  db2.updateUser("<proj>_app", { pwd: "$PASS", roles });
  print("usuário atualizado");
} else {
  db2.createUser({ user: "<proj>_app", pwd: "$PASS", roles });
  print("usuário criado");
}
EOF
```

- O usuário nasce **no banco do projeto** → `authSource=<proj>` (padrão do genai e do ciliar).
- O banco passa a existir na primeira escrita; não precisa criar.
- Transações funcionam (é replica set) — não altere a configuração do `rs0`.

`.env`:

```dotenv
# container → container (rede mongodb-network)
MONGODB_URI=mongodb://<proj>_app:<senha>@mongodb:27017/<proj>?authSource=<proj>
# scripts no host (pnpm dev / npx tsx), se o projeto precisar
# MONGODB_URI=mongodb://<proj>_app:<senha>@127.0.0.1:27017/<proj>?authSource=<proj>&directConnection=true
```

Quando o projeto roda tanto no host quanto no Docker, siga o padrão do ciliar: `MONGODB_URI` (host,
`127.0.0.1` + `directConnection=true`) e `DOCKER_MONGODB_URI` (container, `mongodb`), com o compose
mapeando `MONGODB_URI: ${DOCKER_MONGODB_URI:?...}`.

### PostgreSQL

O superusuário entra pelo socket local do container (sem senha).

```bash
docker exec -i postgresql sh -c 'psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d postgres' <<EOF
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '<proj>_app') THEN
    CREATE ROLE <proj>_app LOGIN PASSWORD '$PASS';
  ELSE
    ALTER ROLE <proj>_app WITH LOGIN PASSWORD '$PASS';
  END IF;
END
\$\$;
SELECT 'CREATE DATABASE <proj> OWNER <proj>_app'
  WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = '<proj>')\gexec
REVOKE ALL ON DATABASE <proj> FROM PUBLIC;
GRANT ALL PRIVILEGES ON DATABASE <proj> TO <proj>_app;
EOF
```

- O dono do banco é o usuário do projeto (no Postgres 15+ o schema `public` pertence ao dono do banco,
  então migrações funcionam sem `GRANT` extra).
- Se a ferramenta de migração precisar de banco sombra (`prisma migrate dev`), crie
  `<proj>_shadow` com o mesmo dono — só em desenvolvimento.

`.env`:

```dotenv
DATABASE_URL=postgresql://<proj>_app:<senha>@postgresql:5432/<proj>
```

Rede do compose: `postgresql-network`.

### MySQL 8.0

```bash
docker exec -i mysql-server sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD"' 2>/dev/null <<EOF
CREATE DATABASE IF NOT EXISTS \`<proj>\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS '<proj>_app'@'%' IDENTIFIED BY '$PASS';
ALTER USER '<proj>_app'@'%' IDENTIFIED BY '$PASS';
GRANT ALL PRIVILEGES ON \`<proj>\`.* TO '<proj>_app'@'%';
FLUSH PRIVILEGES;
EOF
```

- `2>/dev/null` só cala o aviso "password on the command line" (a senha não sai do container).
- Banco sombra do Prisma em dev: crie `<proj>_shadow` e dê `GRANT ALL` nele também.
- O MySQL só publica em `127.0.0.1:3306`; do container use `mysql-server`.

`.env`:

```dotenv
DATABASE_URL=mysql://<proj>_app:<senha>@mysql-server:3306/<proj>
```

Rede do compose: `mysql-network`.

### Redis (ACL por prefixo)

O Redis não tem usuário `default`; cada projeto ganha um usuário preso ao prefixo `<proj>:` de chaves
e canais. O `users.acl` é montado só-leitura no container: edite-o **no host** e recarregue.

1. Gere a senha e o hash:

   ```bash
   PASS=$(openssl rand -hex 24)
   HASH=$(printf '%s' "$PASS" | sha256sum | cut -d' ' -f1)
   ```

2. Acrescente **uma** linha ao fim de `/home/redis/users.acl` (siga o modelo do usuário `evolution`
   já existente; confira antes que `<proj>` ainda não existe):

   ```
   user <proj> on #<HASH> resetkeys ~<proj>:* resetchannels &<proj>:* -@all +@all -@admin -@dangerous +info +client|setinfo +client|setname +client|id
   ```

   Faça isso com a ferramenta de edição ou `printf '%s\n' "user <proj> on #$HASH ..." >> /home/redis/users.acl`
   (append, nunca sobrescrever).

3. Recarregue a ACL autenticando como `admin` pelo stdin (a senha não vai para argumentos):

   ```bash
   { printf 'AUTH admin %s\n' "$(sed -n 's/^REDIS_ADMIN_PASSWORD=//p' /home/redis/.secrets)"; echo 'ACL LOAD'; } \
     | docker exec -i redis redis-cli --no-auth-warning
   ```

   Esperado: `OK` / `OK`. Se `ACL LOAD` falhar, o arquivo tem erro de sintaxe — corrija a linha
   recém-adicionada (o Redis mantém a ACL antiga até o próximo `LOAD` válido).

4. Teste o usuário novo: `{ printf 'AUTH <proj> %s\n' "$PASS"; echo 'SET <proj>:ping 1'; echo 'GET <proj>:ping'; echo 'DEL <proj>:ping'; } | docker exec -i redis redis-cli --no-auth-warning`
   (e `SET outro:ping 1` deve dar `NOPERM`).

5. A senha em texto do usuário do projeto fica **só no `.env` do projeto** (URL abaixo). Não a acrescente em
   `/home/redis/.secrets`: o `users.acl` guarda apenas o hash SHA-256, e o `.secrets` fica restrito à senha de admin.
   Para trocar a senha depois, gere outra, troque o hash no `users.acl`, rode `ACL LOAD` e atualize o `.env`.

`.env` (o app deve prefixar todas as chaves com `<proj>:` — ex.: `keyPrefix` do ioredis):

```dotenv
REDIS_URL=redis://<proj>:<senha>@redis:6379/0
REDIS_KEY_PREFIX=<proj>:
```

Rede do compose: `redis-network`. Política `noeviction` com `maxmemory 2gb`: cache sempre com TTL.

### MinIO (bucket + usuário + política)

Tudo roda dentro do container `minio` (o `mc` existe lá). `\$` = variável do container; `$PASS` =
variável do host.

```bash
S3_SECRET=$(openssl rand -hex 24)
docker exec -i minio sh -s <<EOF
set -e
mc alias set local http://127.0.0.1:9000 "\$MINIO_ROOT_USER" "\$MINIO_ROOT_PASSWORD" >/dev/null
mc mb --ignore-existing local/<proj>
cat > /tmp/<proj>-rw.json <<'JSON'
{
  "Version": "2012-10-17",
  "Statement": [
    { "Effect": "Allow", "Action": ["s3:GetBucketLocation", "s3:ListBucket", "s3:ListBucketMultipartUploads"],
      "Resource": ["arn:aws:s3:::<proj>"] },
    { "Effect": "Allow", "Action": ["s3:GetObject", "s3:PutObject", "s3:DeleteObject",
      "s3:AbortMultipartUpload", "s3:ListMultipartUploadParts"],
      "Resource": ["arn:aws:s3:::<proj>/*"] }
  ]
}
JSON
mc admin policy create local <proj>-rw /tmp/<proj>-rw.json
mc admin user add local <proj> "$S3_SECRET"
mc admin policy attach local <proj>-rw --user <proj> || true
rm -f /tmp/<proj>-rw.json
mc alias rm local >/dev/null
EOF
```

- `policy attach` repetido falha com "already attached": por isso o `|| true`.
- Leitura pública de um prefixo só se o projeto pedir: `mc anonymous set download local/<proj>/public`.

`.env`:

```dotenv
S3_ENDPOINT=http://minio:9000
S3_PUBLIC_ENDPOINT=https://s3.nandoburgos.dev
S3_REGION=us-east-1
S3_BUCKET=<proj>
S3_ACCESS_KEY_ID=<proj>
S3_SECRET_ACCESS_KEY=<senha>
S3_FORCE_PATH_STYLE=true
```

Rede do compose: `minio-network`.

### Soketi, Gotenberg, Evolution (sem provisionamento)

- **Soketi**: não há app por projeto; use o app padrão (credenciais no compose do Soketi) e prefixe os
  canais com o projeto (`private-<proj>-...`). Servidor: `http://soketi:6001`; navegador: o endereço que
  ele alcança (`ws://<IP-do-host>:6001` ou domínio com TLS), nunca `localhost`. Copie os valores para o
  `.env` lendo o arquivo do Soketi sem ecoar no chat.
- **Gotenberg**: `GOTENBERG_URL=http://gotenberg:3000`, rede `gotenberg-network`.
- **Evolution**: `EVOLUTION_URL=http://evolution-api:8080`, rede `evolution-network`; a chave é do dono.

## Templates

Substitua `<proj>` e ajuste as redes ao que o projeto realmente usa (**redes externas mínimas**:
só as dos serviços consumidos).

### Dockerfile — Next.js standalone com pnpm (padrão opex/zaturno/ciliar)

Exige `output: "standalone"` no `next.config.*` e uma rota de saúde (`/api/health` → 200).

```dockerfile
# syntax=docker/dockerfile:1

FROM node:22-alpine AS base

# Stage 1: Dependências
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml* ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts

# Stage 2: Desenvolvimento (perfil dev do compose)
FROM deps AS dev
WORKDIR /app
COPY . .
ENV HOSTNAME="0.0.0.0"

# Stage 3: Build
FROM base AS builder
WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

COPY --from=deps /app/node_modules ./node_modules
# Reaproveita o pnpm baixado pelo corepack no estágio deps (build de prévia sem rede para o registry).
COPY --from=deps /root/.cache/node/corepack /root/.cache/node/corepack
COPY . .

# Variáveis públicas entram no bundle do cliente durante o next build.
ARG NEXT_PUBLIC_APP_URL
ARG NEXT_PUBLIC_PUSHER_KEY
ARG NEXT_PUBLIC_PUSHER_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_PUSHER_KEY=$NEXT_PUBLIC_PUSHER_KEY
ENV NEXT_PUBLIC_PUSHER_URL=$NEXT_PUBLIC_PUSHER_URL

# Placeholders de build: evitam exigir segredos reais na imagem.
ENV MONGODB_URI="mongodb://localhost:27017/dummy"
ENV NEXT_TELEMETRY_DISABLED=1
# Host/runner com pouca memória: heap maior evita OOM no next build.
ENV NODE_OPTIONS=--max-old-space-size=4096

RUN pnpm run build

# Stage 4: Runner
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
RUN mkdir .next && chown nextjs:nodejs .next
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
# Documentação viva lida em runtime pelos agentes (o standalone não rastreia).
# COPY --from=builder --chown=nextjs:nodejs /app/aicontext ./aicontext

USER nextjs

CMD ["node", "server.js"]
```

O `server.js` do standalone lê `PORT` do ambiente — o compose injeta a porta escolhida.

### Dockerfile — API Node/TypeScript com pnpm

```dockerfile
# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml* ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile --ignore-scripts

FROM deps AS dev
COPY . .
CMD ["pnpm", "dev"]

FROM deps AS builder
COPY . .
RUN pnpm run build

FROM base AS prod-deps
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml* ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --prod --frozen-lockfile --ignore-scripts

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=builder --chown=node:node /app/dist ./dist
COPY --chown=node:node package.json ./
USER node
CMD ["node", "dist/index.js"]
```

Com Prisma: copie `prisma/` para o builder e o runner, rode `pnpm exec prisma generate` no builder e
inicie com `sh -c "npx prisma migrate deploy && exec node dist/index.js"` (padrão do procar.api).

### Dockerfile — Rust (padrão engramind/bardin/bg3-mcp)

```dockerfile
# syntax=docker/dockerfile:1.7
ARG RUST_VERSION=1.98.0

FROM rust:${RUST_VERSION}-bookworm AS chef
WORKDIR /app
RUN cargo install cargo-chef --version 0.1.78 --locked

FROM chef AS planner
COPY . .
RUN cargo chef prepare --recipe-path recipe.json

# Dependências em camada própria (cache); só o crate é recompilado.
FROM chef AS builder
COPY --from=planner /app/recipe.json recipe.json
RUN cargo chef cook --release --locked --recipe-path recipe.json
COPY . .
RUN cargo build --release --locked --bin <bin>

# Opcional: estágio de dev com cargo-watch (padrão bardin)
FROM rust:${RUST_VERSION}-bookworm AS dev
WORKDIR /app
RUN cargo install cargo-watch --locked
COPY . .
CMD ["cargo", "watch", "-x", "run --bin <bin>"]

FROM debian:bookworm-slim AS runtime
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 10001 app \
    && useradd --system --uid 10001 --gid app --home-dir /nonexistent --shell /usr/sbin/nologin app
COPY --from=builder /app/target/release/<bin> /usr/local/bin/<bin>
USER app
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
    CMD curl --fail --silent http://127.0.0.1:${PORT:-8080}/health > /dev/null || exit 1
ENTRYPOINT ["/usr/local/bin/<bin>"]
```

Para crates com `rust-toolchain.toml`, ignore-o no `.dockerignore` (a imagem já traz o toolchain).

### Dockerfile — SPA estática (Vite) com nginx sem root (padrão grimfight)

```dockerfile
FROM node:22-alpine AS builder
WORKDIR /app
ENV PNPM_HOME="/pnpm" PATH="/pnpm:$PATH"
RUN corepack enable
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml* ./
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
COPY . .
RUN pnpm run build

FROM nginxinc/nginx-unprivileged:alpine AS runner
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
```

`nginx.conf` escuta fixo em `8080` com `try_files $uri $uri/ /index.html;`; o compose publica
`"0.0.0.0:${PORT}:8080"`.

### docker-compose.yml (Next.js / Node, com perfil dev)

```yaml
# Projeto Compose com a porta no nome: prévias (outra PORT) não colidem com a produção.
name: "<proj>-${PORT:?defina PORT no .env}"

services:
  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: runner
      # Docker rootless: o build sai pela rede do host.
      network: host
      args:
        NEXT_PUBLIC_APP_URL: ${NEXT_PUBLIC_APP_URL:-}
    restart: always
    env_file:
      # Opcional: worktrees de prévia podem não ter .env; aí as variáveis vêm do ambiente.
      - path: .env
        required: false
    ports:
      - "${PORT:?defina PORT no .env}:${PORT:?defina PORT no .env}"
    environment:
      NODE_ENV: production
      PORT: ${PORT:?defina PORT no .env}
    healthcheck:
      test: ["CMD", "node", "-e", "fetch('http://127.0.0.1:'+process.env.PORT+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 20s
    networks:
      - mongodb-network
      # - postgresql-network
      # - redis-network
      # - minio-network
      # - soketi-network
    deploy:
      resources:
        limits:
          cpus: "2.0"
          memory: 4G

  app-dev:
    pull_policy: build
    profiles:
      - dev
    build:
      context: .
      dockerfile: Dockerfile
      target: dev
      network: host
    env_file:
      - path: .env
        required: false
    ports:
      - "${PORT:?defina PORT no .env}:${PORT:?defina PORT no .env}"
    environment:
      NODE_ENV: development
      PORT: ${PORT:?defina PORT no .env}
    command: ["pnpm", "exec", "next", "dev", "--turbo", "--hostname", "0.0.0.0", "--port", "${PORT:?defina PORT no .env}"]
    networks:
      - mongodb-network
    deploy:
      resources:
        limits:
          cpus: "3.0"
          memory: 6G
    develop:
      watch:
        - action: sync
          path: ./src
          target: /app/src
        - action: sync
          path: ./public
          target: /app/public
        - action: rebuild
          path: ./package.json
        - action: rebuild
          path: ./pnpm-lock.yaml
        - action: rebuild
          path: ./Dockerfile

networks:
  mongodb-network:
    external: true
  # postgresql-network:
  #   external: true
```

Uso: produção `docker compose up -d --build app`; desenvolvimento
`docker compose --profile dev up app-dev --watch`. Os serviços com `profiles` não sobem num `up` sem
perfil.

Variações:
- **Rust/API sem dev**: um serviço `api`, `init: true`, `restart: unless-stopped`, porta interna fixa
  (`"${PORT}:8080"`) e healthcheck com `curl` (o runtime instala `curl`).
- **Endurecimento (padrão bg3-mcp)** para serviços sem escrita em disco: `read_only: true`,
  `tmpfs: ["/tmp:size=16m,mode=1777"]`, `security_opt: ["no-new-privileges:true"]`.
- **Dados persistentes do próprio app** (SQLite, cache de modelos): volume **nomeado** (`<proj>-data:/data`)
  declarado em `volumes:`; bind mount só para arquivos de configuração (`:ro`).
- **Rede interna própria** entre serviços do mesmo projeto (padrão bardin): rede não externa com
  `internal: true`, e só o serviço web na rede pública.
- **Alias numa rede compartilhada**: o nome de serviço `app` é genérico; se outro serviço precisar
  chamar este app por uma rede compartilhada, dê um alias único (`aliases: [<proj>-${PORT}]`).

### docker-compose.deploy.yml (override de produção, para o CI/CD)

```yaml
# Aplicado junto do docker-compose.yml pelo deploy (-f docker-compose.yml -f docker-compose.deploy.yml).
# Fixa a imagem construída no GitHub Actions e impede build/pull no servidor:
# docker compose ... -p <projeto> up -d --no-build --pull never app
services:
  app:
    image: ${<PROJ>_IMAGE:?defina <PROJ>_IMAGE (repositório:tag)}
    pull_policy: never
```

Se a produção precisar de nome de container estável, ponha `container_name` **só aqui**, nunca no
compose base (senão a prévia colide com a produção — lição do grimfight).

### .dockerignore

```
node_modules
**/node_modules
.next
out
build
dist
coverage
target
.git
.github
.gitignore
.env
.env.*
!.env.example
Dockerfile*
.dockerignore
docker-compose*.yml
docker-compose*.yaml
*.log*
*.tsbuildinfo
.vscode
.idea
docs
__tests__
.opencode
.cortexkit
.codegraph
worktrees
```

Não ignore o que o `Dockerfile` copia (ex.: `aicontext/` quando a imagem leva a documentação, `nginx.conf`,
`prisma/`). Para Rust, acrescente `rust-toolchain.toml` e `data/`.

### .env.example

```dotenv
# Copie para .env e preencha. Nunca versione valores reais.

# Aplicação
# Porta publicada no host (registrada em /home/used_ports). O app escuta na mesma porta.
PORT=4000
NEXT_PUBLIC_APP_URL=http://localhost:4000
LOG_LEVEL=info

# Segredos do app: gere com `openssl rand -base64 32`
AUTH_SECRET=

# Banco — valores para o Docker rootless (o hostname é o nome do container na rede externa).
# Rodando fora do Docker, troque o host por 127.0.0.1 (Mongo: acrescente &directConnection=true).
MONGODB_URI=mongodb://<proj>_app:<senha>@mongodb:27017/<proj>?authSource=<proj>
# DATABASE_URL=postgresql://<proj>_app:<senha>@postgresql:5432/<proj>
# DATABASE_URL=mysql://<proj>_app:<senha>@mysql-server:3306/<proj>
# REDIS_URL=redis://<proj>:<senha>@redis:6379/0
# REDIS_KEY_PREFIX=<proj>:

# Storage S3 (MinIO compartilhado)
# S3_ENDPOINT=http://minio:9000
# S3_PUBLIC_ENDPOINT=https://s3.nandoburgos.dev
# S3_REGION=us-east-1
# S3_BUCKET=<proj>
# S3_ACCESS_KEY_ID=
# S3_SECRET_ACCESS_KEY=
# S3_FORCE_PATH_STYLE=true

# Tempo real (Soketi). Servidor: http://soketi:6001. NEXT_PUBLIC_PUSHER_URL é o endereço que o
# NAVEGADOR alcança (IP do servidor ou domínio), nunca localhost.
# PUSHER_APP_ID=
# PUSHER_KEY=
# PUSHER_SECRET=
# PUSHER_URL=http://soketi:6001
# NEXT_PUBLIC_PUSHER_KEY=
# NEXT_PUBLIC_PUSHER_URL=
```

O `.env` real é uma cópia com os valores provisionados acima, criado com `umask 077` (permissão 600).

### .gitignore (mínimo obrigatório)

```gitignore
# Ambiente
.env
.env.*
!.env.example

# Dependências e build
node_modules/
.next/
out/
dist/
coverage/
target/
*.tsbuildinfo
next-env.d.ts

# Sistema
.DS_Store
*.log

# Worktrees do desenvolvimento agêntico (prévias do Opex)
/worktrees/
```

## Convenções observadas

- **Nome do projeto Compose**: `name: "<proj>-${PORT:?defina PORT no .env}"` (opex, zaturno-crm,
  ciliar, engramind). Containers ficam `<proj>-<porta>-app-1`. Não fixe `container_name` no base.
- **Serviço principal** chama `app` (Node/Next) ou `api` (Rust); dev é `app-dev` no perfil `dev` com
  `develop.watch`. Perfis extras observados: `init` (jobs de criação de banco/bucket), `test`, `e2e`,
  `contract` (bardin), `prod`.
- **`${VAR:?mensagem pt-BR}`** para variáveis obrigatórias (o `compose config` falha cedo) e
  `${VAR:-padrão}` para opcionais.
- **Build**: multi-stage com alvos nomeados (`deps`, `dev`, `builder`, `runner`/`runtime`); cache do pnpm
  com `--mount=type=cache,id=pnpm,target=/pnpm/store`; `--frozen-lockfile --ignore-scripts`;
  `network: host` no build (rootless). Segredos nunca em `ARG`/`ENV` — só placeholders de build.
- **Usuário não-root** no estágio final: `nextjs` (uid 1001) no Next, `node` em APIs Node, uid 10001 em
  Rust, `nginx-unprivileged` em SPA.
- **restart**: `always` (apps Next) ou `unless-stopped` (APIs/serviços). `init: true` em binários.
- **Limites**: `deploy.resources.limits` (apps Next 2 CPU/4G, dev 3 CPU/6G, SPA 1 CPU/256M).
- **Healthcheck**: rota `/health`, `/health/live` ou `/health/ready`; `curl` em imagens Debian, `node -e fetch`
  em Alpine sem curl; `$$` para escapar variável do container no compose.
- **Porta**: mesma porta dentro e fora (`"${PORT}:${PORT}"`) em Node/Next; porta interna fixa
  (`8080`) em Rust/nginx. Loopback (`127.0.0.1:`) para serviços que só o host consome.
- **Redes**: só as externas dos serviços consumidos, declaradas com `external: true`.
- **Labels**: nenhum projeto define labels próprias; o Compose aplica `com.docker.compose.*` (use
  `docker inspect <c> --format '{{json .Config.Labels}}'` para descobrir de qual diretório/projeto um
  container veio).
- **Deploy (CI/CD)**: a imagem é construída no runner (`docker buildx build --load`, tag
  `<repo>:<sha>`), salva com `docker save | gzip`, enviada por SCP, carregada com `docker load` e o
  serviço é recriado com
  `docker compose --project-directory <dir> -f docker-compose.yml -f docker-compose.deploy.yml -p <projeto> up -d --no-build --pull never <serviço>`.
  O `.env` **precisa existir** no diretório remoto (o deploy falha se faltar). Projeto, serviço e
  repositório da imagem vêm de *Variables* do Environment; chave SSH e host vêm de *Secrets*.

## Checklist final

1. [ ] `docker ps`/`docker network ls` conferidos; o projeto usa só redes externas existentes.
2. [ ] Porta escolhida livre nas três fontes, **anotada em `/home/used_ports`** no formato
       `PORTA -> projeto`, na posição numérica certa, e gravada em `PORT=` no `.env`.
3. [ ] Usuário/banco/bucket/ACL criados para o projeto (nada com o root), testados com uma conexão
       usando as credenciais novas.
4. [ ] Senhas do projeto só no `.env` (600), inclusive a do Redis (nunca em `/home/redis/.secrets`).
       Nenhum segredo no chat, no `.env.example`, no Dockerfile ou no compose.
5. [ ] `git check-ignore -v .env` confirma que o `.env` é ignorado; `git status` não lista o `.env`.
6. [ ] `docker compose config --quiet` passa (com o `.env`), e também
       `docker compose -f docker-compose.yml -f docker-compose.deploy.yml config --quiet` com
       `<PROJ>_IMAGE=teste:1` no ambiente.
7. [ ] `.dockerignore` exclui `.env`, `node_modules`, `.git`, artefatos de build e `worktrees`, e não
       exclui nada que o Dockerfile copia.
8. [ ] (Opcional, só se o dono pedir build) `docker compose build app` e `docker compose up -d app`,
       depois `docker compose ps` mostrando `healthy` e `curl -fsS http://127.0.0.1:$PORT/<rota de saúde>`.
9. [ ] Resumo ao dono: porta, redes, usuários criados (sem senhas) e onde estão as credenciais.
