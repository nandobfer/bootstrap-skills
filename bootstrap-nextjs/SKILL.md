---
name: bootstrap-nextjs
description: Cria um app Next.js novo a partir do template desta skill (Next.js na última versão estável + React 19 + TypeScript estrito, Tailwind 4 + shadcn no design do Opex, cores derivadas da primária pelo módulo Tema com modos Claro/Escuro, MongoDB/Mongoose, Auth.js v5 com e-mail+senha e Google, usuários e perfis do Perfix, auditoria, Pusher, Vitest) já ligado à central `@nandobfer/integracoes` com os módulos auth, perfix, tema, termos, landing, pusher, smtp, storage-s3, gotenberg, internal-api, crons, ia (com fx-ptax e models-dev), engramind e exa. Use quando pedirem para criar, iniciar ou fazer bootstrap de um projeto/app Next.js, ou quando o bootstrap de projeto escolher a stack Next.js.
---

# Bootstrap Next.js — app novo com a central de integrações

O template em `template/` é um app **funcionando** (validado com typecheck, ESLint, Vitest e o app rodando contra um
Mongo real). O trabalho do agente é **copiar, renomear e ajustar**, nunca reescrever do zero nem "adaptar" peças.

## Quando usar

- Pedido de criar/bootstrapar um app, sistema ou projeto web em Next.js.
- O Agente de Bootstrap do Opex com a stack Next.js escolhida.

Não use para: projetos não Next (API pura, CLI, Rust...), para mexer em app existente, nem para o Opex ou o Zaturno.

## O que o template entrega

| Área | Conteúdo |
|---|---|
| Base | Next.js na última versão estável (instalada no passo 3), Turbopack no dev e no build, React 19, TS estrito, `output: "standalone"`, `basePath` opcional |
| Design | Kit do Opex: `src/components/{ui,list,motion,feedback,form-page,wizard}`, casca com rail lateral (`src/features/layout`), cores só por tokens do Tema (`globals.css` liga ao Tailwind), Framer Motion, sonner, lucide |
| Tema | Integração **Tema** da lib (≥ 0.11): a paleta inteira sai da primária (`deriveTheme`; marca com contraste 4,5:1, neutros na matiz dela, gráficos), injetada no layout raiz (`features/theme/palette.ts`: `THEME_BRIDGE_CSS` + `themeCss`); modos **Claro/Escuro** por pessoa (cookie `tema-modo`, `ThemeModeToggle` no menu, na apresentação e nas telas de entrada; Escuro de fábrica); logo, logo para fundo claro e ícone em Storage S3 (`/api/tema/assets/{logo,logoClaro,icone}`, padrão de fábrica em `public/brand/`, `ThemeLogo`) |
| Login | Auth.js v5, sessão JWT, `src/proxy.ts` (antigo middleware) com `PUBLIC_ROUTE_PATTERNS`; e-mail+senha (bcrypt) e Google, ligados/desligados na integração **Autenticação**; "Sair" encerra todas as sessões (`sessionVersion`) |
| Contas | **Primeira conta vira Administrador** (perfil com `*`). Depois, o cadastro só abre com perfil padrão (Integrações › Perfix) **e** termos publicados |
| Permissões | Perfix: catálogo em `src/lib/permissions/catalog.ts`, perfis em `roles`, guardas `withAuthRoute({ permission })` (API) e `requirePagePermission` (páginas → `forbidden.tsx`), menu filtrado, `usePermissions`/`Can` |
| Landing | Integração **Landing Page** (`@nandobfer/integracoes/landing`): `/` com topo, início, recursos, como funciona, convite final e rodapé, textos/ordem/visibilidade das seções e a rede de partículas publicados em versões imutáveis (`landing_versions`), rascunho, histórico e restaurar na central; conteúdo de fábrica em `src/features/landing/content.ts` (sem banco, vale ele) |
| Termos | Integração **Termos**: `/termos` e `/privacidade` públicas, aceite obrigatório da versão vigente (tela de aceite no layout, 403 `TERMS_ACCEPTANCE_REQUIRED` nas APIs, canais do Pusher negados) |
| Telas | `/` (apresentação), `/sign-in`, `/sign-up`, `/inicio`, `/integracoes/**` (central inteira), `/administracao/{usuarios,perfis,auditoria}` |
| APIs | `/api/health`, `/api/openapi.json` + `/api/docs` (API interna por token `mt_sys_…`, `/api/v1/whoami`), `/api/pusher/auth`, `/api/routines/scheduler-tick`, `/api/engramind/webhook`, catch-alls `/api/{integrations,ai,opencode,command-code}` |
| Rotinas | Agendador interno no `instrumentation.ts` (sem fila/Redis); `APP_PREVIEW=1` desliga |
| Engramind | App consumidor: configuração automática cria o agente `<slug>/assistente`, o canal `<slug>/global`, o token do agente e o webhook; fila de pendências + rotina; aba Memórias só leitura. **Nenhum agente de IA** vem pronto |
| IA | Hub "Provedores de IA" e "Agentes" (vazio até o app ter agentes), custos (PTAX, models.dev) |
| Testes | Vitest 5 (`node` padrão, `happy-dom` por arquivo), 50 testes das amarrações (registro, autorização da central, proxy, canais, contas, menu, paleta, logos e upload de arquivos do tema, cliente HTTP, landing, tela de entrada e página de apresentação) |

Fora por padrão: multiempresa (`companyId`, `[slug]`, "visualizar como"), `github`, `pagamentos`, `planos`, `guias` e
agentes de IA (ver "Módulos novos da lib").

## Passo a passo

### 1. Copiar

```bash
DEST=~/code/<projeto>
mkdir -p "$DEST"
rsync -a --exclude node_modules --exclude .next --exclude .env --exclude '*.tsbuildinfo' \
  ~/bootstrap-skills/bootstrap-nextjs/template/ "$DEST/"
cd "$DEST" && git init -b main
```

### 2. Renomear (pontos únicos)

| Onde | O quê |
|---|---|
| `src/features/landing/content.ts` | conteúdo de fábrica da página de apresentação (textos do produto) |
| `src/lib/app.ts` | `APP_NAME`, `APP_DESCRIPTION`, `APP_SLUG` (minúsculo, sem espaço: vira app do Engramind, `User-Agent`, prefixos), `APP_REPOSITORY_URL` |
| `package.json` | `name` (= slug), `version` `0.1.0` |
| `public/brand/logo.svg`, `logo-claro.svg`, `icone.svg` | marca de fábrica (troque o texto "Meu App" dos logos; o claro tem o texto escuro) |
| `src/lib/theme/assets.ts` | `DEFAULT_PRIMARY` (`#8000FF`), só se o projeto pedir outra primária de fábrica: todas as cores saem dela |
| `.env.example` | `APP_SERVICE_NAME`, banco `MONGODB_URI` com o slug, porta |

Confira com `grep -rn "Meu App\|meuapp" --exclude-dir=node_modules .` que nada ficou para trás.

### 3. Instalar e validar

```bash
pnpm install
pnpm add --save-exact next@latest
pnpm add --save-dev --save-exact eslint-config-next@latest
cp .env.example .env   # AUTH_SECRET e INTEGRATIONS_ENCRYPTION_KEY: openssl rand -base64 32
npx tsc --noEmit && pnpm lint && npx vitest run
```

O número do Next no `package.json` do template é só o ponto de partida: o projeto nasce na última versão estável
(`latest`; o Next não publica uma tag `lts`), gravada **exata**. Nunca escreva `"next": "latest"` no `package.json`: a
versão mudaria sem aviso quando o lockfile fosse refeito. Se a versão nova quebrar a validação, corrija o app; só volte
à versão do template se não houver correção, e avise o dono. Depois disso, o `.github/dependabot.yml` do template abre
um Pull Request a cada versão nova.

Não rode `pnpm build` sem pedido. O Docker (Dockerfile, compose, banco/bucket do projeto nos serviços compartilhados)
é da skill **bootstrap-docker**; o `AGENTS.md` e o `aicontext/` são das skills **bootstrap-agents-md** e
**bootstrap-aicontext** — descreva nelas os módulos acima.

### 4. Primeiro acesso (documente para o dono)

1. Abrir `/sign-up` e criar a primeira conta → vira **Administrador**.
2. `/integracoes`: Pusher (Soketi), Storage S3 (MinIO; o Tema precisa dele para os arquivos), SMTP, Gotenberg,
   Autenticação (Google opcional; retorno `/api/auth/callback/google`), provedores de IA, Engramind (URL, URL pública
   do app, token **`kind: app`** do app `<slug>` emitido no gestor) → "Configuração automática".
3. Termos: publicar a primeira versão. Perfix: escolher o perfil padrão (ex.: Membro) para abrir o cadastro.
4. Landing Page: revisar os textos e publicar a primeira versão (sem publicação, vale o conteúdo de fábrica).

## Regras ao estender o app

- Camadas: `src/app` rotas; `src/features` regras; `src/lib` infraestrutura; `src/components` UI genérica.
- **Permissão nova**: ramo/folha em `src/lib/permissions/catalog.ts` → guarda na API (`withAuthRoute({ permission })`) e
  na página (`requirePagePermission`) → `requires` no item de `APP_NAV` (`src/features/layout/navigation.ts`).
- **Integração nova**: `defineIntegration` em `registry/definitions.ts`, adaptador em `registry/server.ts`, cliente em
  `registry/client.tsx`. Configuração só pela tela (sem `env`); segredos em campo privado (cifrado).
- **Rotina**: declarar em `registry/jobs.ts` e o executor em `adapters/crons.server.ts`.
- **Agente de IA**: `defineAiAgent` + aba em `aiClientAdapters({ tabs })` (`docs/ia-provedores-e-agentes.md` da lib);
  memórias pelo agente do Engramind (passos em `features/engramind/server/bootstrap.ts`).
- **Endpoint público por token**: rota em `/api/v1`, escopo em `PUBLIC_TOKEN_ROUTES` e a especificação em
  `features/public-api/openapi/spec.ts` no mesmo commit.
- **Tempo real**: evento só do servidor (`publishAppEvent`) depois de gravar e auditar; canal novo exige regra em
  `src/lib/pusher/channel-auth.ts`.
- Cliente HTTP (`src/lib/api.ts`) sem `Content-Type` fixo: com `application/json` na instância, o axios converte
  `FormData` em JSON e todo upload perde o arquivo (ex.: logos do Tema caindo em `MISSING_FILE`).
- Mutação relevante: `recordAudit` (sem segredos) + Pino. Textos ao usuário em pt-BR.
- **Cores só por tokens do Tema** (`bg-background`, `bg-card`, `text-muted-foreground`, `bg-primary`, `text-primary-text`,
  `bg-primary-subtle`, `bg-panel`...), que valem nos dois modos. Transparência: `bg-primary/15` ou
  `color-mix(in_oklab,var(--primary)_18%,transparent)`; nunca `hsl(var(--x))` nem hex na interface. Cor fixa só com par
  `dark:` (a variante segue `data-theme`). Confira toda tela nova nos dois modos.
- Componente de lib sem `"use client"` (ex.: `@nandobfer/perfix/react`) entra por um wrapper cliente
  (`AppPermissionsProvider`), nunca direto num Server Component.

## Telemetria ao estender um fluxo

O Opex é o piloto do SDK unificado compatível com conceitos do OpenTelemetry. A entrada independente
de telemetria em `@nandobfer/integracoes` é futura. Confira os exports e a documentação da versão
instalada antes de usá-la. O bootstrap não exige esse módulo. Não instale pacotes, crie adaptadores
paralelos ou registre integrações e variáveis preventivamente.

- Confira o que o app já mede. Quando adotados, reutilize o Umami existente para comportamento e
  eventos de produto e o Prometheus compartilhado para métricas técnicas agregadas. Preserve o Pino
  sanitizado. Documente lacunas em vez de duplicar o envio do mesmo sinal em componentes e serviços.
- Use chaves estáveis de funcionalidade e operação, resultados de conjunto limitado e versões pelos
  deploys no Opex. Nunca use IDs dinâmicos, rotas reais ou texto livre como labels.
- Se houver coleta própria no navegador, amostre e agrupe eventos. Valide origem, autorização, esquema,
  atributos, tamanho e frequência dos lotes no servidor. Exclua dados pessoais, conteúdo e credenciais.
  Mantenha o endpoint de métricas privado e protegido; nunca exponha o Prometheus ao cliente.
- Teste emissão única, entradas inválidas e indisponibilidade com destinos simulados, sem carga nem rede
  real. A falha da coleta deve preservar a operação do usuário.

## Módulos novos da lib

A biblioteca `@nandobfer/integracoes` continua recebendo módulos extraídos do Zaturno. **Use sempre o módulo da lib em
vez de código próprio** quando ele existir na versão instalada:

- **Tema**: já vem da lib (`temaIntegration`/`temaServer`/`temaClient`, paleta derivada e modos, `docs/tema-derivado.md`); o app injeta só o armazenamento (`features/theme/server/module.ts`) e aplica a paleta no layout raiz.
- **Landing page** (0.9.0): já vem da lib. O app injeta o schema do conteúdo (`features/landing/schemas.ts`), o
  conteúdo de fábrica, o armazenamento (`features/landing/server/module.ts`), os campos do rascunho e a prévia
  (`features/landing/components/editor/`); a página pública (`features/landing/components/`) lê a vigente por
  `getPublicLandingContent()`. Seção nova na página: campo no schema + conteúdo de fábrica + aba em
  `editor/landing-form.ts`/`LandingTabFields.tsx` + id em `LANDING_SECTION_IDS` + componente em `LandingPage.tsx`.
- **Planos e Guias** (0.9.0): só se o projeto pedir, seguindo `docs/planos-landing-guias.md` da lib (o app injeta o
  armazenamento, os schemas e as telas, como na Landing).
- Antes de atualizar a lib: `CHANGELOG.md` e `docs/` da tag nova; atualize `github:nandobfer/integracoes#vX.Y.Z` e rode
  typecheck + testes.

## Checklist

- [ ] Template copiado sem `node_modules`, `.next` e `.env`; `git init`.
- [ ] `src/lib/app.ts`, `package.json`, `public/brand/*` e `.env.example` com o nome do projeto; nenhum "Meu App"/"meuapp".
- [ ] Telas novas conferidas nos modos Claro e Escuro (só tokens do Tema, nada de `hsl(var(--x))`).
- [ ] Next na última versão estável, com número exato no `package.json`, e `.github/dependabot.yml` no projeto.
- [ ] `pnpm install`; `npx tsc --noEmit`, `pnpm lint` e `npx vitest run` passando.
- [ ] Nada além dos módulos listados (sem multiempresa, sem `github`/`pagamentos`, sem agentes) salvo pedido explícito.
- [ ] Passos de primeiro acesso registrados para o dono (README/aicontext).
