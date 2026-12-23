---
name: bootstrap-agents-md
description: Escreve o AGENTS.md de um projeto novo criado pelo Agente de Bootstrap do Opex, no padrão do dono (guia normativo em pt-BR com ordem de leitura do aicontext, regras não negociáveis, padrões operacionais, fluxo implementar → documentar → testar, stack, testes, ambiente Docker rootless/worktree e checklist final). Use ao provisionar um repositório do zero (Next.js, API/servidor Node, Rust, lib npm ou jogo client-side) a partir do objetivo e da stack informados pelo usuário, ou quando pedirem "escrever o AGENTS.md", "criar o guia dos agentes" ou "AGENTS.md do projeto novo".
---

# Escrever o AGENTS.md de um projeto novo (bootstrap)

O AGENTS.md é o **guia normativo** que toda IA lê antes de mexer no repositório. Nos projetos do dono
ele sempre abre com "Guia normativo para qualquer IA que trabalhe neste repositório.", é escrito em
pt-BR, em frases imperativas curtas, e aponta para o `aicontext/` em vez de repetir detalhes.

No bootstrap o projeto tem só o esqueleto (README, `aicontext/`, Dockerfile, `docker-compose.yml`,
`.env.example`, health check ou página de entrada). Por isso o AGENTS.md descreve **as regras e a stack
decididas agora**, e não funcionalidades que ainda não existem.

## Quando usar

- No Agente de Bootstrap, logo depois de decidir objetivo, stack, porta e banco, e antes do primeiro
  commit na `main`. O AGENTS.md entra no mesmo push que o README e o `aicontext/`.
- Quando o usuário pedir para criar ou refazer o AGENTS.md de um repositório que ainda está no início.
- Não use para editar o AGENTS.md de um projeto maduro (Opex, Zaturno CRM): lá, siga a estrutura que já
  existe e mude só a seção afetada.

## Entradas necessárias

Antes de escrever, tenha em mãos (pergunte o que faltar; não invente):

| Entrada | Exemplo | Afeta |
|---|---|---|
| Nome e objetivo em 1–3 frases | "Planika: planejador de viagens em grupo" | Abertura, "Propósito e limites" |
| Tipo de projeto | Next.js, API Node, Rust, lib npm, jogo client-side, monorepo | Variação do template |
| Stack exata (com versões) | Next.js 16 + React 19, Mongo + Mongoose | Seção "Stack adotada" |
| Banco e nome do banco/usuário | Mongo, banco `ciliar`, usuário limitado | Banco, `.env`, ambiente |
| Porta no host (de `/home/used_ports`) | `3120` | Ambiente local/Docker |
| Redes Docker externas usadas | `mongodb-network`, `soketi-network`, `minio-network` | Ambiente local/Docker |
| Autenticação prevista | login do dono por `.env`, Auth.js, JWT, nenhuma | Regras não negociáveis |
| Fora do escopo | "sem backend", "sem multiempresa" | Regras não negociáveis |
| Referências somente leitura | `~/code/opex`, `reference/dndicas` | Seção de referências |
| Repositório GitHub | `nandobfer/<nome>` | Git e PRs, commits |

## Processo passo a passo

1. **Leia o que já foi gerado no bootstrap**: `package.json`/`Cargo.toml`, Dockerfile,
   `docker-compose.yml`, `.env.example`, a estrutura de pastas e o `aicontext/README.md`. O AGENTS.md
   só cita caminhos, scripts, variáveis e arquivos que existem de fato.
2. **Escolha a variação** (seção "Variações por tipo de projeto") e parta do template.
3. **Preencha os placeholders** `{{...}}` com as entradas. Remova as seções opcionais que não se
   aplicam; não deixe seção vazia, "TBD" solto nem placeholder sobrando.
4. **Escreva as regras não negociáveis específicas do projeto**: o que o projeto *não* é (ex.: "Não há
   API, backend, banco remoto ou autenticação neste projeto", Grim Fight), limites de segurança e o
   vocabulário oficial. Junte-as às regras fixas do dono (abaixo).
5. **Liste a stack adotada** só com o que está instalado ou decidido, com versões. Feche com a regra de
   não duplicar biblioteca.
6. **Ajuste o fluxo implementar → documentar → testar** ao runner de testes da stack (Vitest,
   `cargo nextest`/`cargo test`).
7. **Escreva a seção de ambiente** com a porta, as redes externas, os comandos do Compose e as regras
   de worktree.
8. **Feche com a checklist** numerada, uma linha por regra crítica do projeto.
9. **Mantenha o RTK fora**: o bloco `<!-- rtk-instructions -->` vem do AGENTS.md global e não é
   copiado para o projeto.
10. **Revise** com a checklist do fim desta skill.

## Regras fixas do dono (entram em todo AGENTS.md, adaptadas à stack)

- Texto da UI, mensagens de erro acionáveis e estados vazios em **pt-BR**. Em APIs, `code` estável em
  inglês e `message` em pt-BR (Engramind).
- **Tipagem estrita**: TypeScript strict, sem `any` nem `@ts-ignore` sem justificativa. Em Rust, sem
  `unwrap`/`expect` em caminhos de entrada ou falha externa (bg3-mcp), `clippy -D warnings`.
- **Nunca rodar build** (`pnpm build`, `next build`, `docker build`, EAS...) **sem pedido explícito**.
  Validar com typecheck, lint e testes focados.
- **Nunca rodar a suíte completa de testes sem pedido explícito**: só os testes afetados, escolhidos por
  arquivo ou caso. A suíte completa roda no CI.
- **Segredos fora do código**: nada de `.env`, tokens ou URIs com senha no Git, na imagem, em build
  args, no bundle do cliente, em logs ou na auditoria. `.env.example` só com placeholders.
- **Logging estruturado** (Pino no Node, `tracing` no Rust). Nunca `console.log`/`println!`/`dbg!` em
  código de produção.
- **Telemetria**: inclua a regra condicional do modelo abaixo. O Opex é o piloto do SDK unificado
  compatível com conceitos do OpenTelemetry. A futura entrada independente de telemetria em
  `@nandobfer/integracoes` só entra na stack se o projeto a adotar e a versão instalada a oferecer.
- Mutações relevantes preservam **auditoria** quando o projeto tiver dados de usuário.
- **Fluxo obrigatório implementar → documentar em `aicontext/` → testar**.
- **pnpm exclusivo** em projetos JS/TS; repositório único (não virar monorepo sem pedido).
- **Scripts avulsos com `npx tsx`**; o `package.json` só tem os scripts padrão (`dev`, `build`,
  `start`, `lint`, `test`).
- Sem filas (BullMQ), Redis/Valkey nem workers dedicados quando o trabalho cabe num `setInterval` do
  processo (`instrumentation.ts` no Next).
- PRs entram na `main` por **merge commit** (`gh pr merge --merge`), sem squash nem rebase.
- **Docker rootless** com redes externas compartilhadas e porta reservada em `/home/used_ports`.
- **Worktree**: copiar o `.env` do repositório principal; nunca symlink de `node_modules`
  (`pnpm install` no worktree).
- Referências de outros repositórios são **somente leitura**: ler e copiar pode; importar ou alterar,
  nunca.

## Template do AGENTS.md

Legenda: **[obrigatória]** sempre presente; **[opcional]** só quando se aplica (apague o marcador no
arquivo final). Ajuste a numeração das seções depois de remover as opcionais.

````markdown
# AGENTS.md

Guia normativo para qualquer IA que trabalhe neste repositório.

O **{{Nome}}** é {{objetivo em 1–3 frases: o que é, para quem, o que faz}}. {{Limite principal, ex.:
"É um app de uso pessoal de um único dono, protegido por login." ou "O serviço é desacoplado: não
conhece nenhum sistema consumidor."}}

<!-- [obrigatória] -->
## 1. Ordem obrigatória de leitura

Antes de implementar, leia nesta ordem:

1. `aicontext/README.md`
2. `aicontext/use-sempre-que-desenvolver.md`
3. `aicontext/use-diretrizes-do-projeto.md` quando houver decisão técnica ou arquitetural envolvida
4. O guia específico da tarefa:
   - Módulos: `aicontext/modules/*.md`
   - {{Guia de tópico que existe, ex.: UI e tema: `aicontext/use-para-atualizar-tema-e-componentes-ui.md`}}

Quando um arquivo obrigatório ainda não existir, registre a lacuna antes de implementar. Não invente
uma regra silenciosamente.

<!-- [opcional] projetos com escopo que muda: registra o que existe hoje -->
## 2. Estado atual

{{Ex.: "Bootstrap: só o health check `GET /health` está implementado. Nenhum módulo de negócio existe
ainda."}} Preserve nos documentos a distinção entre `Implementado`, `Planejado` e `TBD`; não descreva
estrutura planejada como código existente.

<!-- [obrigatória] -->
## 3. Regras não negociáveis

- {{Tipagem estrita da stack}}
- Mantenha separação de responsabilidades:
  - {{pasta}}: {{responsabilidade}}
  - {{pasta}}: {{responsabilidade}}
- {{O que o projeto não é / não deve ganhar, ex.: "Não crie API, backend ou autenticação."}}
- {{Regra de autenticação e acesso, ex.: "Toda API exige sessão válida, conferida no servidor."}}
- Segredos nunca entram no Git, na imagem, em build args, no bundle do cliente ou em logs.
- Mensagens para usuário, erros acionáveis e estados vazios devem estar em pt-BR.
- Operações relevantes preservam auditoria e logging estruturado ({{Pino | tracing}}).
- Ao alterar um fluxo, confira a medição existente e documente lacunas. Reutilize sinais sem duplicar
  emissões. Use chaves estáveis de funcionalidade e operação, labels de baixa cardinalidade e logs
  sanitizados. Nunca inclua IDs dinâmicos nas labels nem dados pessoais ou segredos na coleta.
  Respeite a amostragem e os limites do projeto. Teste com destinos simulados, sem gerar carga.
- A seção {{N}} é a stack adotada. Novas bibliotecas podem entrar quando necessárias, mas não adicione
  uma que duplique a função de outra já adotada.
- Nunca execute comandos de build ({{comandos}}) sem solicitação explícita do usuário. Valide com
  {{typecheck, lint e testes focados}}.
- **Nunca execute a suíte completa de testes sem solicitação explícita do usuário.** Rode só os testes
  do código afetado, selecionados por arquivo ou caso.
- {{Regra de infraestrutura, ex.: "Não use filas, Redis nem workers dedicados; trabalho periódico roda
  no próprio processo."}}
- **Toda tarefa de desenvolvimento segue o fluxo obrigatório da seção {{N}}**: implementar →
  documentar em `aicontext/` → cobrir com testes. Não encerre com testes ou documentação pendentes sem
  justificativa explícita.

<!-- [obrigatória] subseções só das áreas que existem -->
## 4. Padrões operacionais

### APIs  <!-- [opcional] -->

- {{Onde ficam as rotas}}; payloads validados com {{Zod | tipos serde}}.
- Respostas no envelope {{`{ success, data }` / `{ success, error, code, details }`}}.
- Handlers finos: regra no {{módulo/serviço/core}}, persistência no {{repositório/Store}}.

### UI e frontend  <!-- [opcional] -->

- {{Design system e tema}}; cores só por tokens, nunca hardcoded.
- Toda tela trata loading (skeleton), vazio, erro (com tentar novamente) e confirmação em ações
  críticas.
- Regra de negócio fora dos componentes (hooks, serviços).
- {{Biblioteca de animação}} para transições, respeitando movimento reduzido.

### Banco e integrações  <!-- [opcional] -->

- {{Banco}} exclusivo `{{nome_do_banco}}`, com usuário limitado a ele. Nunca use o banco de outro
  projeto.
- {{Regra de migrações}}.

### Referências somente leitura  <!-- [opcional] -->

- `{{caminho}}` pode ser **lido e copiado** (e adaptado). **Nunca importe** nem altere arquivos de lá.

### Git e Pull Requests

- Pull Requests entram na `main` por **merge commit** (`gh pr merge --merge`); não use squash nem
  rebase.
- {{Versionamento, ex.: "Não altere a versão a cada commit." ou a regra de SemVer da seção opcional}}

<!-- [obrigatória] -->
## 5. Fluxo obrigatório: implementar → documentar → testar

### Step 1 — Implementação

1. Classifique a mudança como **feature** ou **fix**.
2. Explore o código e leia o contexto pertinente em `aicontext/` antes de escrever código.
3. Implemente seguindo os padrões do projeto.
4. Registre quais arquivos/módulos foram tocados.

### Step 2 — Documentação em `aicontext/`

1. Infira o(s) módulo(s) pelos arquivos modificados.
2. Atualize o arquivo do módulo em `aicontext/modules/`, respeitando a estrutura existente:
   - **Feature nova**: nova entrada com comportamento, entradas, saídas e regras.
   - **Fix que muda comportamento documentado**: descreva o funcionamento correto.
   - **Fix interno sem mudança observável**: não altere a doc.
   - **Módulo sem doc**: crie `aicontext/modules/<modulo>.md` e registre no `aicontext/README.md`.

### Step 3 — Testes ({{Vitest | cargo nextest}})

1. Siga o padrão dos testes existentes em `{{__tests__/ | tests/it/}}`.
2. Feature: caminho feliz + ao menos um caso de borda. Fix: teste de regressão.
3. Rode só os testes afetados ({{comando}}).

<!-- [obrigatória] -->
## 6. Stack adotada

- {{Camada}}: {{biblioteca + versão}}
- Testes: {{runner}}
- Logging: {{Pino | tracing}}
- Build e execução: {{scripts do package.json | cargo}}; Docker (`Dockerfile` + `docker-compose.yml`)

<!-- [obrigatória] -->
## 7. Padrão de testes

- Escreva testes em `{{pasta}}`.
- Foque em comportamento e regra de negócio, não em detalhes de implementação.
- Chamadas a serviços externos (GitHub, IA, S3, SMTP) são sempre mockadas; nenhum teste usa rede,
  banco real ou credencial real.
- {{Regras do ambiente de teste da stack}}
- Comandos permitidos:
  - {{testes criados/alterados}}
  - {{testes relacionados ao código alterado}}

<!-- [obrigatória] -->
## 8. Ambiente local, Docker e git worktree

- Copie `.env.example` para `.env` e preencha. {{Como gerar segredos, ex.: `openssl rand -base64 32`}}
- O `.env` é escrito para o **Docker rootless** desta máquina: {{serviços e redes, ex.: "o Mongo é o
  container `mongodb` (rede `mongodb-network`)"}}. Para rodar fora do Docker, troque esses hosts por
  `localhost`.
- Porta: `{{PORTA}}` (reservada em `/home/used_ports`), publicada pelo Compose a partir de `PORT`.
- Desenvolvimento: `{{docker compose --profile dev up app-dev --watch}}`. Produção:
  `{{docker compose up -d app}}`.
- Ao criar um `git worktree`: copie o `.env` do repositório principal; **nunca** crie symlink do
  `node_modules` (rode `pnpm install` no worktree).

<!-- [opcional] projetos com versão publicada (lib, Rust, jogo) -->
## 9. Versionamento

- SemVer, começando em `0.1.0`. `{{package.json | Cargo.toml}}` é a única fonte da versão.
- {{Quando incrementar e onde registrar (CHANGELOG.md)}}. Crie a tag `vX.Y.Z` somente quando o usuário
  pedir uma release.

<!-- [obrigatória] -->
## 10. Checklist mínimo antes de encerrar

1. Li o contexto certo em `aicontext/`.
2. Mantive tipos, validação, auditoria e logging quando aplicável.
3. Segredos ficaram fora do código, da imagem e do cliente.
4. Segui o fluxo obrigatório (implementar → documentar → testar).
5. Escrevi testes cobrindo a mudança (ou justifiquei por que não) e rodei só os afetados; a suíte
   completa e o build só se o usuário pediu.
6. {{Regra crítica específica do projeto}}
````

## Variações por tipo de projeto

### Frontend/fullstack Next.js (padrão Opex, Zaturno CRM, Ciliar)

- Pastas: `src/app` (rotas, páginas, handlers), `src/features` (regras e fluxos), `src/lib`
  (infraestrutura: banco, logger, Pusher, constantes), `src/components` (UI genérica).
- APIs em `src/app/api` com Zod; axios do projeto com `baseURL: '/api'`, chamado **sem** prefixar
  `/api`; consumo por hooks TanStack Query, nada de `fetch` solto em componente.
- UI: Tailwind 4 + Shadcn/Radix, tokens de tema, sonner, lucide-react, date-fns (pt-BR), Framer Motion
  respeitando `prefers-reduced-motion`; `"use client"` só com interatividade.
- Tempo real (se houver): eventos só do servidor, canais privados, payload mínimo. Só inclua se o
  Pusher/Soketi já estiver na stack.
- Testes: Vitest + React Testing Library; teste de UI declara `@vitest-environment happy-dom`;
  setup sem `jest-dom`; `maxWorkers: "100%"`; `isolate: false` proibido. Comandos:
  `npx vitest run <arquivos>`, `npx vitest related --run <src>`, `npx vitest run --changed`.
- Ambiente: `pnpm dev` na `PORT`; Compose com `--profile dev ... --watch`.

### API/servidor Node (padrão genai, procar.api)

- Descreva o fluxo principal num bloco `txt` (ex.: "apps internas -> genai /generate -> opencode
  serve") e o **contrato HTTP** público (rota, auth, envelope de erro).
- Regras de segurança numa seção própria, em "NUNCA ..." (genai): portas internas não publicadas,
  segredos fora dos logs, nenhuma IA real em teste.
- Health check documentado (`GET /health`) e a porta do host em `127.0.0.1:{{PORTA}}:{{PORTA}}` quando
  um proxy do host fica na frente.
- Inclua "Armadilhas conhecidas" só quando houver uma de fato (no bootstrap normalmente não há).

### Rust (padrão Engramind, bg3-mcp, Bardin/api)

- Seções típicas: "Propósito e limites", "Arquitetura", "Segurança", "APIs", "Observabilidade",
  "Qualidade obrigatória", "Fluxo de trabalho", "Versionamento".
- Qualidade: `cargo fmt --check` e `cargo clippy --all-targets -- -D warnings`; sem `println!`,
  `eprintln!` ou `dbg!` no servidor (use `tracing`); `unsafe_code = "deny"`.
- Testes: comportamento novo tem teste, fix tem regressão; integração sem rede nem provedor real;
  rode só os afetados (`cargo nextest run -E 'test(/<módulo>::/)'` ou `cargo test <filtro>`).
- Container: multi-stage, sem toolchain na imagem final, usuário sem privilégios.
- Versionamento: `Cargo.toml` é a única fonte; atualize `Cargo.lock` junto.

### Lib npm (padrão engramind-client)

- Abertura diz **para quem é** a lib e o que fica fora dela (ex.: "A lib é só para consumidores. A
  gestão da rede fica com o gestor.").
- Regras: entradas públicas (`exports`) estáveis; peer dependencies declaradas, nunca embutidas;
  nenhuma cor fixa (só tokens do tema, garantido por teste); textos em pt-BR sobrescrevíveis.
- Toda mudança atualiza `CHANGELOG.md` e a versão do `package.json`; a tag `vX.Y.Z` igual à versão
  publica no npm por trusted publishing (OIDC, sem token), só quando o usuário pedir a release.
- Sem Docker/porta se a lib não roda como serviço: remova a seção de ambiente e deixe só "Desenvolvimento"
  (`pnpm install`, `pnpm typecheck`, testes focados).

### Jogo/app client-side e monorepos (Grim Fight, Bardin, Shekinah)

- Jogo client-side: a regra "não crie API, backend, autenticação ou banco remoto" entra nas regras
  não negociáveis; inclua cleanup de listeners/timers e persistência local compatível.
- Monorepo (só se o usuário pediu): limites dos workspaces, "aplicações dependem de pacotes
  compartilhados, nunca umas das outras", um lockfile na raiz, comandos dentro do pacote correto.

## Regras de qualidade

- **Normativo e imperativo**: "Use", "Nunca", "Não". Nada de "talvez", "seria bom", "idealmente".
- **Conciso**: o AGENTS.md de bootstrap fica entre ~60 e ~200 linhas. Detalhe técnico vai para
  `aicontext/`; o AGENTS.md aponta para lá ("Mantenha este guia curto: detalhes técnicos e de domínio
  pertencem a `aicontext/`", Shekinah Galaxy Quest).
- **Sem inventar**: não cite módulos, telas, canais Pusher, endpoints, scripts, integrações ou
  arquivos do `aicontext/` que o bootstrap não criou. Se uma regra depende de algo futuro, escreva-a
  como regra condicional ("Endpoint público novo atualiza a especificação OpenAPI no mesmo commit") e
  não como inventário.
- **Coerente com os arquivos**: portas, nomes de serviço do Compose, variáveis do `.env.example`,
  scripts do `package.json` e caminhos batem exatamente com o que foi gerado.
- **Sem segredos**: nomes de variáveis, nunca valores.
- **pt-BR com acentuação correta** (alguns projetos antigos estão sem acento; o padrão atual tem).
- **Uma regra num lugar só**: não repita a mesma regra em várias seções; referencie a seção.
- **Sem cópia cega**: regras de domínio de outro projeto (`companyId`, Perfix, WhatsApp, Agente
  Opex) não entram num projeto que não tem esse domínio.

## Exemplos reais das fontes

Abertura com propósito e limite (Opex):

> O **Opex** é um app Next.js **de uso pessoal**: um único **dono**, protegido por um login com
> credenciais do `.env` [...] e que pode ser publicado na internet.

Lacuna em vez de invenção (Engramind):

> Quando um arquivo obrigatório ainda não existir, registre a lacuna antes de implementar. Não invente
> uma regra silenciosamente.

Estado atual (bg3-mcp):

> O servidor MCP e a integracao de leitura com a bg3.wiki estao implementados. O dominio de mods
> continua pendente. Preserve nos documentos a distincao entre `implementado`, `verificado`,
> `planejado` e `TBD`.

O que o projeto não é (Grim Fight):

> Não há API, backend, banco remoto ou autenticação neste projeto. Toda regra de jogo roda no cliente.

Build sob pedido (D&Dicas):

> Nunca rode `pnpm build` ou qualquer build completo automaticamente. O build é custoso para a máquina
> e pode travar o ambiente.

Banco exclusivo (Ciliar):

> Banco exclusivo `ciliar`; nunca use o banco do Opex nem copie seu `.env` ou seus dados.

Segurança em "NUNCA" (genai):

> NUNCA publicar a porta `4096` em Docker/Nginx.
> NUNCA chamar IA real em testes automatizados.

Docker rootless e redes externas (Opex):

> O `.env` é escrito para o **Docker rootless** desta máquina: o Mongo é o container `mongodb` (rede
> `mongodb-network`), o Soketi é o container `soketi` (rede `soketi-network`) e o MinIO [...] (rede
> `minio-network`, Endpoint `http://minio:9000`).

Worktree (Zaturno CRM):

> **Nunca crie symlink do `node_modules`** apontando para o repositório principal. O `pnpm` segue o
> symlink e tenta reinstalar no alvo, podendo apagar/reinstalar os módulos do repo principal.

Container Rust (bg3-mcp):

> O container final deve executar como usuario sem privilegios. Use build multi-stage e nao inclua o
> toolchain Rust na imagem final.

Referência somente leitura (Bardin):

> Copie para o Bardin os componentes, tokens e layouts Glass necessarios [...]; nunca importe ou use
> diretamente arquivos de `reference/dndicas`.

## Checklist final

1. O arquivo abre com "Guia normativo para qualquer IA que trabalhe neste repositório." e um parágrafo
   de propósito e limites.
2. Tem as seções obrigatórias: ordem de leitura, regras não negociáveis, padrões operacionais, fluxo
   implementar → documentar → testar, stack, testes, ambiente (se for serviço) e checklist.
3. A ordem de leitura aponta só para arquivos do `aicontext/` que o bootstrap criou.
4. Tipagem estrita, pt-BR, segredos fora do código, logging estruturado, build e suíte completa só com
   pedido, merge commit e worktree estão presentes, adaptados à stack.
5. Stack lista só o que está instalado, com versões, e proíbe biblioteca duplicada.
6. Porta, redes Docker, serviços do Compose, variáveis e scripts conferem com os arquivos gerados e
   com `/home/used_ports`.
7. Nenhum placeholder `{{...}}`, marcador `[opcional]`, "TBD" solto ou seção vazia sobrou.
8. Nenhuma funcionalidade, módulo, endpoint ou integração inventada; regras futuras estão escritas
   como condicionais.
9. Nenhuma regra de domínio copiada de outro projeto sem que o domínio exista aqui.
10. O bloco RTK do AGENTS.md global não foi copiado.
11. Tamanho razoável (~60–200 linhas), em pt-BR com acentuação, sem valores de segredo.
