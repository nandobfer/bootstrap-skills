---
name: bootstrap-aicontext
description: Cria o diretório `aicontext/` inicial de um projeto novo durante o bootstrap (Agente de Bootstrap do Opex). Gera o índice (`README.md`), os guias de topo (`use-sempre-que-desenvolver.md`, `use-diretrizes-do-projeto.md`, `use-para-atualizar-containers-e-deploy.md` e, em apps com UI, `use-para-atualizar-tema-e-componentes-ui.md`) e o primeiro módulo (`modules/base.md`), documentando apenas o que existe no bootstrap (stack, pastas, ambiente/Docker/deploy, health check/página inicial, padrões de desenvolvimento e testes). Use quando o bootstrap precisar escrever o aicontext do projeto novo, ou quando pedirem "criar aicontext", "documentação de contexto para IA" ou "aicontext inicial".
---

# Bootstrap do `aicontext/`

O `aicontext/` é a **documentação normativa para desenvolvimento assistido por IA** do projeto. Ele
reflete o **estado atual do código** e diz como desenvolver nele. O `README.md` da raiz do repositório é
para pessoas (usuário/operador); o `aicontext/` é para agentes. O `AGENTS.md` da raiz manda lê-lo antes
de qualquer implementação, e toda tarefa futura segue o fluxo **implementar → documentar em
`aicontext/` → testar**.

Padrão extraído de: `opex`, `zaturno-crm`, `dndicas`, `ciliar`, `planika` (Next.js/React), `procar.api`
(API Express/Prisma), `bg3-mcp`, `bardin`, `engramind` (Rust), `shekinah-galaxy-quest` (monorepo
Nest/Vite/Expo), `grimfight` (jogo, aicontext plano sem índice — **não** siga esse formato).

## Quando usar

- Na etapa do bootstrap em que o repositório já tem stack escolhida, estrutura de pastas, Dockerfile,
  `docker-compose.yml`, `.env.example`, porta e o código mínimo "no ar" (health check e/ou página
  inicial). Escreva o aicontext **depois** desses artefatos existirem, para documentar fatos e não
  intenções.
- Antes de escrever o `AGENTS.md` final (ele referencia os arquivos daqui) ou junto com ele.
- Não use para documentar módulos de negócio que ainda não existem.

## Princípios (normativos)

1. **Só o que existe.** O projeto está no bootstrap: não crie `modules/<dominio>.md` para domínios que
   não têm código. Funcionalidade futura entra, no máximo, como uma linha **Planejado** ou **TBD**.
   (bg3-mcp: "Documentação planejada não prova que o código correspondente existe."; procar.api: "Não
   trate código comentado, legado ou sem caller como funcionalidade ativa.")
2. **Estados explícitos.** Use os quatro estados de bg3-mcp/procar.api quando precisar marcar algo:
   **Implementado** (no código e, se houver, coberto por teste), **Verificado** (observado diretamente),
   **Planejado** (decidido, não implementado), **TBD** (depende de decisão/pesquisa). Nunca invente
   contrato: escreva `TBD`.
3. **pt-BR, com acentuação**, frases curtas, no imperativo ("Use", "Nunca", "Não adicione"). Nomes de
   arquivo em kebab-case **sem acento**.
4. **Conciso e normativo.** Documente comportamento, regras, contratos e decisões; não repita código.
   (Opex: "Concisão: documente comportamento, regras e decisões; não repita o código.") Cada regra fica
   no arquivo mais específico; nos outros, referencie (procar.api: "use referências em vez de
   duplicação").
5. **Nunca segredos.** Nada de valores reais do `.env`, tokens, senhas, IPs internos sensíveis ou
   credenciais. Variáveis aparecem só pelo nome, default e finalidade.
6. **Coerência com os artefatos.** Comandos, portas, nomes de serviço, redes, variáveis e caminhos citados
   precisam bater exatamente com `package.json`/`Cargo.toml`, `Dockerfile`, `docker-compose*.yml` e
   `.env.example` gerados no bootstrap. Confira antes de escrever.
7. **Prefixos dos guias** (procar.api, "Convenções"):
   - `use-sempre-*`: regras de toda tarefa;
   - `use-quando-*`: regras de um contexto de desenvolvimento (API, banco, MCP, web...);
   - `use-para-*`: procedimento de uma tarefa específica (containers e deploy, tema e UI, autenticação);
   - `modules/*`: estado e contrato de um domínio/módulo.
8. **Telemetria**: verifique o que já é medido antes de documentar fontes e lacunas. O Opex é o piloto
   do SDK unificado compatível com conceitos do OpenTelemetry. A entrada independente de telemetria em
   `@nandobfer/integracoes` é futura. Só documente seu uso se a versão instalada a exportar e o projeto
   a utilizar. Não crie módulo, dependência ou infraestrutura para preencher o modelo.

## Estrutura padrão

```text
aicontext/
  README.md                                   # índice + ordem de leitura + estados + regra de atualização
  use-sempre-que-desenvolver.md               # regras gerais, estrutura, testes, checklist
  use-diretrizes-do-projeto.md                # objetivo, stack, arquitetura, configuração, decisões, pendências
  use-para-atualizar-containers-e-deploy.md   # Dockerfile, Compose, .env, porta, banco, deploy, validação
  use-para-atualizar-tema-e-componentes-ui.md # só se houver UI (Next.js/React)
  modules/
    base.md                                   # o que está no ar: health check, página inicial, config, logs
```

Opcionais, **só se o bootstrap já criou o assunto**:

- `use-quando-desenvolver-api.md` — se já houver padrão de rota/resposta/erro além do health check
  (procar.api, dndicas, engramind).
- `use-quando-alterar-banco-de-dados.md` — se já houver ORM/migrações configurados (procar.api).
- `use-quando-escrever-testes.md` — se o setup de testes for não trivial (monorepo, vários pacotes; ex.:
  planika). Caso contrário, a seção "Testes" de `use-sempre-que-desenvolver.md` basta.

## Processo passo a passo

1. **Inventarie o que foi criado.** Leia (não invente): `package.json`/`Cargo.toml`, lockfile e gerenciador,
   `tsconfig`/toolchain, árvore de `src/` (2–3 níveis), `Dockerfile`, `docker-compose*.yml`,
   `.dockerignore`, `.env.example`, a rota de health check e a página inicial, config de testes
   (`vitest.config.ts`, `tests/`), workflow de CI se existir, e o `AGENTS.md` que está sendo escrito.
2. **Classifique o tipo de projeto** (Next.js, API Node, Rust, lib) e escolha as variações da seção
   "Variações por tipo de projeto".
3. **Colete os fatos obrigatórios**: nome do projeto, objetivo em 1–2 frases, stack com versões fixadas,
   porta (e se foi registrada, ex. `/home/used_ports`), banco (tipo, nome do banco, rede Docker externa),
   redes externas, comandos de dev/teste/lint/typecheck, endpoint de health e o que ele verifica, rota da
   página inicial, variáveis do `.env.example`.
4. **Crie `aicontext/` e `aicontext/modules/`.**
5. **Escreva os arquivos na ordem**: `use-diretrizes-do-projeto.md` → `use-para-atualizar-containers-e-deploy.md`
   → `modules/base.md` → `use-sempre-que-desenvolver.md` → (UI) `use-para-atualizar-tema-e-componentes-ui.md`
   → `README.md` por último (o índice lista exatamente o que existe).
6. **Substitua todos os placeholders** `{{...}}`. Remova seções que não se aplicam em vez de deixá-las
   vazias; se um fato não está decidido, escreva `TBD` com uma linha de motivo e registre em "Pendências".
7. **Amarre com o `AGENTS.md`**: a seção "Ordem obrigatória de leitura" do `AGENTS.md` deve listar
   `aicontext/README.md`, `aicontext/use-sempre-que-desenvolver.md`, o guia específico por tarefa e
   `aicontext/modules/` (formato usado por opex, bg3-mcp, procar.api, engramind). O fluxo
   implementar → documentar → testar do `AGENTS.md` aponta para `aicontext/modules/`.
8. **Verifique** com o checklist final. Não rode build nem a suíte completa para isso.

---

## Templates

Placeholders: `{{NOME}}` (nome do projeto), `{{SLUG}}`, `{{OBJETIVO}}`, `{{STACK_*}}`, `{{PORTA}}`,
`{{BANCO}}`, `{{REDE_BANCO}}`, `{{CMD_DEV}}`, `{{CMD_TESTE_ARQUIVO}}`, `{{CMD_TYPECHECK}}`, `{{CMD_LINT}}`,
`{{HEALTH_PATH}}`, `{{HOME_PATH}}`, `{{DATA}}`. Blocos marcados `<!-- se ... -->` são condicionais: mantenha
ou remova o bloco inteiro e apague o comentário.

### 1. `aicontext/README.md`

~~~markdown
# Documentação de Contexto para IA — {{NOME}}

Esta pasta concentra as regras de desenvolvimento, as decisões técnicas e o estado verificado do
{{NOME}}. O `README.md` da raiz é voltado a quem usa e opera o projeto; este diretório orienta o
desenvolvimento assistido por IA.

{{OBJETIVO}}

## Estado atual

Projeto em **bootstrap** (criado em {{DATA}}): {{RESUMO_DO_QUE_ESTA_NO_AR}} (ex.: "página inicial em
`/` e health check em `/api/health`, sem módulos de negócio"). Módulos novos ganham um arquivo em
`modules/` quando forem implementados.

## Estado da documentação

- **Implementado**: presente em um caminho ativo do código (cobertura de teste informada à parte).
- **Verificado**: observado diretamente no código, configuração ou artefato do repositório.
- **Planejado**: decisão tomada, ainda não implementada.
- **TBD**: depende de decisão ou pesquisa.

Documentação planejada não prova que o código existe.

## Ordem de leitura

1. Este `README.md`.
2. `use-sempre-que-desenvolver.md` em toda alteração de código.
3. `use-diretrizes-do-projeto.md` para arquitetura, dependências ou decisão técnica.
4. O guia específico da tarefa.
5. Os módulos afetados em `modules/`.

## Guias

| Arquivo | Quando usar |
| --- | --- |
| `use-sempre-que-desenvolver.md` | Toda alteração de código |
| `use-diretrizes-do-projeto.md` | Stack, arquitetura, configuração e decisões técnicas |
| `use-para-atualizar-containers-e-deploy.md` | Dockerfile, Compose, `.env`, porta, banco e deploy |
<!-- se houver UI -->
| `use-para-atualizar-tema-e-componentes-ui.md` | Tema, componentes, animações, formulários e estados de tela |

## Módulos (`modules/`)

| Arquivo | Módulo | Quando consultar |
| --- | --- | --- |
| `modules/base.md` | Base | Health check, página inicial, configuração, logs e erros |

## Convenções

- `use-sempre-*`: regras de toda tarefa.
- `use-quando-*`: regras de um contexto de desenvolvimento.
- `use-para-*`: procedimento de uma tarefa específica.
- `modules/*`: estado e contrato de um módulo.

## Atualização

Atualize esta documentação no mesmo commit quando houver:

- Módulo novo (crie `modules/<modulo>.md` e registre-o na tabela acima).
- Mudança em rota, contrato, payload, resposta ou status relevante.
- Nova variável de ambiente, dependência de runtime, serviço no Compose ou mudança de porta.
- Mudança de modelo persistido ou migração.
- Decisão arquitetural ou troca de biblioteca.
- Mudança de sinal, fonte, unidade, amostragem ou cobertura de telemetria.

Detalhes internos sem efeito observável não são documentados. Fix que muda comportamento documentado
atualiza a descrição para o comportamento correto (descreva o funcionamento atual, não o bug).
~~~

### 2. `aicontext/use-sempre-que-desenvolver.md`

~~~markdown
# Use Sempre Que Desenvolver

Regras gerais do {{NOME}}. Leia antes de qualquer implementação.

| Situação | Arquivo |
| --- | --- |
| Por que algo foi feito de determinada forma | `use-diretrizes-do-projeto.md` |
| Docker, Compose, `.env`, porta ou deploy | `use-para-atualizar-containers-e-deploy.md` |
| Módulo específico | `modules/*.md` |

## Princípios

- Comece com a menor implementação correta.
- Crie módulos e abstrações só quando houver código que justifique a separação.
- Descreva e preserve o sistema existente antes de propor uma arquitetura ideal.
- Não esconda incerteza: use `TBD` em vez de inventar contratos.
- Mensagens ao usuário, erros acionáveis e estados vazios em pt-BR.

## Estrutura atual

```text
{{ARVORE_DE_PASTAS_REAL_COM_COMENTARIO_POR_PASTA}}
```

{{RESPONSABILIDADE_DE_CADA_CAMADA}}  <!-- ex.: "`src/app`: rotas e páginas; `src/features`: regras de
negócio; `src/lib`: infraestrutura compartilhada; `src/components`: UI genérica." -->

## Linguagem e tipos

{{REGRAS_DA_LINGUAGEM}}  <!-- ver "Variações por tipo de projeto" -->

## Nomenclatura

- {{CONVENCOES}}  <!-- ex. TS: componentes PascalCase, funções camelCase, constantes UPPER_SNAKE_CASE,
  arquivos e pastas kebab-case. Rust: módulos snake_case, tipos PascalCase. -->

## Erros e logs

- {{PADRAO_DE_ERRO}}  <!-- ex.: "Rotas usam `withRoute` e `DomainError`; nunca exponha stack trace." -->
- Logs estruturados com {{LOGGER}}; nunca `console.log`/`println!` em código de produção.
- Nunca registre segredos, cookies, tokens, payloads pessoais ou bodies externos integrais.

## Telemetria

- Para cada fluxo alterado, confira se uma medição existente responde à pergunta de uso ou de saúde
  técnica. Reaproveite a emissão e documente a cobertura ou a lacuna no módulo afetado.
- Se houver coleta, use chaves estáveis de funcionalidade e operação. Só aceite labels de conjunto
  limitado, sem IDs dinâmicos, URLs reais ou texto livre. Vincule versões pelos deploys quando disponíveis.
- Limite volume e frequência, amostre sinais frequentes e preserve o fluxo se a coleta falhar. Se existir
  endpoint de métricas, mantenha-o privado e protegido. Valide e limite lotes do navegador no servidor.
  Teste com destinos simulados, sem carga.

## Segurança

- Trate todo input externo como não confiável; valide em runtime ({{VALIDADOR}}).
- Segredos só em variáveis de ambiente não versionadas (`.env`); `.env.example` só com nomes e
  placeholders.

## Testes

- Runner: {{RUNNER}} (config em `{{CONFIG_TESTES}}`), testes em `{{PASTA_TESTES}}` com o padrão
  `{{PADRAO_NOME}}` (ex.: `*.test.ts`).
- Teste comportamento e contratos públicos, não detalhes internos.
- Feature: caminho feliz + ao menos um caso de borda. Fix: ao menos um teste de regressão que falharia
  antes da correção.
- Serviços externos e banco real são sempre mockados/efêmeros em testes automatizados; nunca rede real.
- Rode só os testes afetados: `{{CMD_TESTE_ARQUIVO}}`. Não rode a suíte completa nem build sem pedido
  explícito.

## Fluxo obrigatório

1. **Implementar** seguindo este guia e o módulo afetado.
2. **Documentar** em `aicontext/`: módulo afetado em `modules/` (crie e registre no `README.md` se for
   novo); guias de topo só se uma regra geral mudou.
3. **Testar** com {{RUNNER}} conforme a seção "Testes".

## Checklist de encerramento

1. Inputs novos têm validação em runtime.
2. Erros e logs não vazam detalhes internos nem dados pessoais.
3. Testes foram adicionados (ou a ausência foi justificada) e os afetados passam.
4. `{{CMD_TYPECHECK}}` e `{{CMD_LINT}}` passam.
5. `aicontext/` foi atualizado se comportamento, contrato ou configuração mudou.
6. Variáveis novas constam no `.env.example` e em `use-diretrizes-do-projeto.md`.
7. Nenhum segredo ou valor real de ambiente foi versionado.
~~~

### 3. `aicontext/use-diretrizes-do-projeto.md`

~~~markdown
# Diretrizes do Projeto

## Objetivo

{{OBJETIVO_DETALHADO}}  <!-- 2 a 4 frases: o que é, para quem, o que não é. -->

## Estado implementado

```text
{{DIAGRAMA_ASCII_DO_FLUXO}}  <!-- ex.: Navegador -> Next.js (porta {{PORTA}}) -> MongoDB ({{BANCO}}) -->
```

A aplicação expõe `{{HOME_PATH}}` e `{{HEALTH_PATH}}`. {{O_QUE_NAO_EXISTE_AINDA}}  <!-- ex.: "Não há
autenticação, filas nem tempo real." -->

## Stack

| Camada | Escolha | Versão |
| --- | --- | --- |
| Linguagem | {{LINGUAGEM}} | {{VERSAO}} |
| Framework | {{FRAMEWORK}} | {{VERSAO}} |
| Banco | {{BANCO_TIPO}} + {{ORM}} | {{VERSAO}} |
| Validação | {{VALIDADOR}} | {{VERSAO}} |
| Logs | {{LOGGER}} | {{VERSAO}} |
| Testes | {{RUNNER}} | {{VERSAO}} |
| Gerenciador | {{PNPM_OU_CARGO}} | {{VERSAO}} (lockfile versionado) |

Não adicione uma biblioteca que duplique a função de outra já adotada.

## Arquitetura de pastas

{{REGRA_DE_CAMADAS}}  <!-- quem pode depender de quem; onde fica regra de negócio x infraestrutura. -->

## Configuração

| Variável | Default | Finalidade |
| --- | --- | --- |
| `PORT` | `{{PORTA}}` | Porta HTTP |
| `{{VAR_BANCO}}` | obrigatória | Conexão com o banco |
| {{...}} | | |

Variáveis obrigatórias ausentes impedem o startup com mensagem clara. Variável nova entra no
`.env.example` e nesta tabela no mesmo commit.

## Decisões

- {{DECISAO}}: {{MOTIVO}}  <!-- ex.: "App Next.js único, sem monorepo." / "Sem filas nem Redis." -->

## Pendências

- {{TBD_E_MOTIVO}}  <!-- ex.: "Autenticação: TBD." / "Domínio público e TLS: TBD." -->
~~~

### 4. `aicontext/use-para-atualizar-containers-e-deploy.md`

~~~markdown
# Use Para Atualizar Containers e Deploy

## Estado

**Implementado**: {{RESUMO}}  <!-- ex.: "Dockerfile multi-stage, Compose com serviço `app` (produção) e
`app-dev` (perfil `dev`), health check em `{{HEALTH_PATH}}`." -->

## Dockerfile

- Build multi-stage: {{ESTAGIOS}}  <!-- ex.: deps → dev → builder → runner -->.
- Imagem base fixada: `{{IMAGEM_BASE}}`; instalação com lockfile congelado.
- A imagem final não leva fontes, toolchain nem dependências de desenvolvimento.
- Executa como usuário sem privilégios (`{{USUARIO}}`).
- `.env*`, `.git`, caches e dados locais ficam fora do contexto (`.dockerignore`).
- Segredos de runtime vêm do `.env` via Compose, nunca de build args.

## Compose

- Projeto `{{NOME_PROJETO_COMPOSE}}` (ex.: `{{SLUG}}-${PORT}`), sem `container_name` fixo no base para
  permitir prévias em projeto isolado.
- Serviços: {{SERVICOS}}. Não adicione serviços (banco, Redis...) sem necessidade concreta.
- Porta publicada: `${PORT}` (padrão `{{PORTA}}`, registrada em `{{REGISTRO_DE_PORTAS}}`).
- Redes externas: `{{REDE_BANCO}}` {{OUTRAS_REDES}}. Elas precisam existir antes do `up`; o Compose não
  cria nem recria o banco compartilhado.
- `restart: unless-stopped` e `healthcheck` em `{{HEALTH_PATH}}`, que não consulta serviços externos.

## Ambiente

- `.env.example` é o contrato versionado; `.env` é local e está no `.gitignore`.
- Dentro do container, o banco é alcançado pelo nome do container na rede externa
  (`{{HOST_BANCO_DOCKER}}`), nunca por `localhost`; fora do Docker, use `localhost`/`127.0.0.1`.
- Banco dedicado `{{BANCO}}` com usuário próprio; nunca reutilize o banco ou as credenciais de outro
  projeto.

## Comandos

```sh
docker compose config --quiet
{{CMD_DEV_DOCKER}}      # ex.: docker compose --profile dev up --build --watch app-dev
{{CMD_PROD_DOCKER}}     # ex.: docker compose up -d --build app
```

Build, `up` e deploy só com pedido explícito.

## Deploy

{{DEPLOY}}  <!-- ex.: "Push na `main` dispara o workflow `.github/workflows/ci-cd.yml`: ..." ou
"Deploy automático: TBD." -->

## Validação

1. `docker compose config --quiet`.
2. Subir o serviço (quando autorizado) e conferir o estado do health check.
3. `curl -fsS http://localhost:${PORT}{{HEALTH_PATH}}` responde {{RESPOSTA_ESPERADA}}.
4. Confirmar que nenhum segredo aparece no contexto nem nas camadas da imagem.
~~~

### 5. `aicontext/modules/base.md`

~~~markdown
# Módulo: Base

## Estado

**Implementado** no bootstrap: {{RESUMO}}. Sem módulos de negócio.

## Arquivos

- `{{ARQUIVO_HEALTH}}`: health check.
- `{{ARQUIVO_HOME}}`: página inicial.  <!-- remova em API/lib -->
- `{{ARQUIVO_CONFIG}}`: carga e validação da configuração.
- `{{ARQUIVO_LOGGER}}`: logger central.
- `{{ARQUIVO_DB}}`: conexão com o banco.  <!-- remova se não houver banco -->

## Rotas

| Método | Caminho | Uso |
| --- | --- | --- |
| `GET` | `{{HOME_PATH}}` | Página inicial |
| `GET` | `{{HEALTH_PATH}}` | Saúde do processo |

## Health check

- Resposta: `{{RESPOSTA}}`  <!-- ex.: `200 { status: "ok", name, version }` -->.
- Verifica {{O_QUE_VERIFICA}}  <!-- "somente o processo" ou "processo + ping no banco" -->. Usado pelo
  `healthcheck` do Compose.

## Página inicial

{{COMPORTAMENTO}}  <!-- ex.: "Exibe o nome do projeto e o estado do health check; sem dados simulados.
Recursos futuros aparecem como 'Em desenvolvimento'." -->

## Configuração e startup

- {{REGRAS}}  <!-- ex.: "Variáveis obrigatórias ausentes encerram o startup com erro em pt-BR." -->

## Regras

- {{REGRA}}  <!-- ex.: "O health check nunca chama serviços externos." -->

## Testes

- `{{ARQUIVO_TESTE}}`: {{O_QUE_COBRE}}.
~~~

### 6. `aicontext/use-para-atualizar-tema-e-componentes-ui.md` (só com UI)

~~~markdown
# Use Para Atualizar Tema e Componentes UI

## Tema

- {{TEMA}}  <!-- ex.: "Tema escuro fixo, primária `{{COR}}`; cores só por tokens (`bg-primary`,
  `text-foreground`), nunca valores hardcoded." -->
- Tokens definidos em `{{ARQUIVO_TOKENS}}`.

## Componentes

- Base: {{KIT}}  <!-- ex.: Shadcn/ui + Radix em `src/components/ui` -->; crie wrappers por composição.
- Componentes com responsabilidade única, até ~200 linhas.
- Ícones só de {{ICONES}}; toasts só de {{TOASTS}}.

## Estados de tela

- Carregamento com skeleton que acompanha a estrutura final; vazio com ícone + texto + ação; erro com
  "Tentar novamente".

## Animações

- {{LIB_ANIMACAO}} para entrada/saída e trocas de estado, 150–300 ms, respeitando
  `prefers-reduced-motion`.

## Formulários

- {{LIB_FORM}} com o mesmo schema de validação da API e mensagens pt-BR.
~~~

---

## Template de doc de módulo (uso futuro)

Use quando um módulo for **implementado** depois do bootstrap. Título com nome do módulo e, opcionalmente,
a pasta (Opex: `# Recursos do servidor (`src/features/host-metrics`)`). Remova seções que não se aplicam.

~~~markdown
# Módulo: {{NOME_DO_MODULO}}  <!-- ou: # {{Nome}} (`src/features/{{pasta}}`) -->

{{O_QUE_FAZ_EM_1_A_3_FRASES}} Fora do escopo: {{FORA_DO_ESCOPO}}.

## Estado

**Implementado** | **Planejado** | **TBD**: {{RESUMO}}.

## Arquivos

- `{{caminho}}`: {{papel}}.

## Comportamento

- {{FLUXO_PRINCIPAL_EM_PASSOS_OU_BULLETS}}

## Entradas e saídas

| Método | Caminho | Entrada | Saída | Erros |
| --- | --- | --- | --- | --- |
| `POST` | `/api/{{recurso}}` | `{{schema}}` | `201 {{dto}}` | `400`, `404`, `409` |

## Modelo persistido

- Coleção/tabela `{{nome}}`: {{campos obrigatórios, únicos, índices}}.

## Regras de negócio

- {{REGRA}}  <!-- frases normativas: "Nunca...", "Sempre...", com o motivo quando não for óbvio -->

## Eventos e rotinas

- {{EVENTO}} em `{{CANAL}}` com payload `{{ids e o que mudou}}`; {{ROTINA_PERIODICA}}.

## Telemetria  <!-- só quando aplicável; descreva apenas as fontes confirmadas -->

- {{PERGUNTA, FUNCIONALIDADE E OPERAÇÃO ESTÁVEIS}}: {{SINAL, UNIDADE, DENOMINADOR E FONTE REUTILIZADA}}.
- {{AMBIENTE, DEPLOY, AGREGAÇÃO, AMOSTRAGEM, LIMITES, RETENÇÃO, CONSULTA AUTORIZADA E LACUNAS}}.

## Segurança e auditoria

- {{QUEM_PODE}}, {{O_QUE_E_AUDITADO}}, {{O_QUE_NUNCA_SAI_NO_LOG}}.

## Testes

- `{{arquivo}}`: {{o que cobre}}.

## Pendências

- {{TBD}}
~~~

Exemplos reais de tom e granularidade:

- procar.api, `modules/customers.md`: "Atualizar um pedido executa nested update no cliente relacionado.
  Essa operação afeta todos os pedidos que apontam para o mesmo cliente. Não transforme esse comportamento
  em cópia por pedido, ou o inverso, sem migração e decisão de produto explícitas."
- bg3-mcp, `modules/infrastructure.md`: "`GET /health` devolve nome, versão e status do processo sem
  consultar a fonte. Indisponibilidade da bg3.wiki não torna o container unhealthy."
- Opex, `modules/host-metrics.md`: seções "Fonte dos dados", "Regras (`logic.ts`, puro)", "Servidor" com
  o DTO, o evento de tempo real (`host-metrics-updated` em `private-app`) e a rotina com seu intervalo.
- bg3-mcp, `modules/mcp.md`: tabela de endpoints, "Ciclo de requisição" numerado e "Fora do escopo".

---

## Variações por tipo de projeto

### Next.js (app web; ex.: opex, ciliar, zaturno-crm, dndicas)

- Crie `use-para-atualizar-tema-e-componentes-ui.md`.
- Estrutura típica em `use-sempre-que-desenvolver.md`: `src/app` (rotas, páginas, route handlers),
  `src/features/<feature>` (regras de negócio: `components/`, `hooks/`, `server/`, `schemas/`),
  `src/lib` (banco, logger, infraestrutura), `src/components` (UI genérica).
- Regras de linguagem: TypeScript `strict`, sem `any`/`@ts-ignore` sem justificativa, tipos derivados de
  Zod (`z.infer`), `"use client"` só com interatividade.
- `modules/base.md`: página inicial (`/`) e `GET /api/health`.
- Testes: Vitest; componentes declaram ambiente de DOM por arquivo (Opex usa `@vitest-environment
  happy-dom`).
- Deploy: estágio `runner` com Next standalone; `NEXT_PUBLIC_*` nunca contém segredos. Se o app expõe sua
  documentação viva a um agente, o Dockerfile copia `aicontext/` (ciliar, `modules/deployment.md`).

### API Node (Express/Nest/Fastify; ex.: procar.api, planika.api)

- Sem guia de UI. Se o bootstrap já tem padrão de resposta/erro, crie `use-quando-desenvolver-api.md`
  (formato de resposta, status HTTP, validação, OpenAPI se houver).
- Se há ORM/migrações, crie `use-quando-alterar-banco-de-dados.md` ("Migrações aplicadas nunca são
  reescritas").
- Regras de linguagem (procar.api): "Valide query, body e multipart em runtime. Um cast `as Tipo` não
  valida dados."; "Lance instâncias de `Error`, não strings."
- `modules/base.md`: health check, bootstrap do servidor, middlewares e conexão com o banco (procar.api e
  bg3-mcp chamam esse módulo de `modules/infrastructure.md`; use `base.md` por padrão, ou
  `infrastructure.md` se o projeto for só API).

### Rust (Axum/serviço/MCP; ex.: bg3-mcp, bardin, engramind)

- Regras de linguagem (bg3-mcp): "Use `Result` e erros tipados em operações falíveis."; `serde` para
  contratos; `tracing` para logs; funções assíncronas canceláveis e com timeout; não exponha erros
  internos ao cliente.
- `use-diretrizes-do-projeto.md` com diagrama ASCII do fluxo e tabela de variáveis com default
  (bg3-mcp); toolchain fixada (`rust-toolchain`/versão).
- Docker (bg3-mcp/engramind): multi-stage, `cargo build --locked --release`, runtime slim com certificados
  CA, usuário sem privilégios, `HEALTHCHECK`. Desenvolvimento e testes podem rodar fora do Docker
  (`cargo run`, `cargo test`/`cargo nextest run`).
- Engramind usa `use-para-entender-o-proposito-e-arquitetura.md` em vez de "diretrizes"; mantenha o nome
  padrão `use-diretrizes-do-projeto.md` em projetos novos.

### Lib (pacote npm/crate; ex.: engramind-client)

- Sem Docker, porta, banco nem health check: **não** crie `use-para-atualizar-containers-e-deploy.md`.
  Troque por `use-para-publicar-versoes.md` (build com `tsup`/`cargo`, versionamento semver, `CHANGELOG.md`,
  publicação) **somente se** o bootstrap já configurou a publicação; senão registre "Publicação: TBD" em
  "Pendências".
- `modules/base.md` vira `modules/api-publica.md`: o que o pacote exporta hoje (entrada, tipos públicos,
  exemplo mínimo de uso), sem rotas.
- Regras: API pública estável e tipada, sem efeitos colaterais na importação, dependências de runtime
  mínimas.

### Monorepo (ex.: planika, shekinah-galaxy-quest, bardin)

- `README.md` com "Estrutura do projeto" listando cada pacote/app e sua stack; guias `use-quando-*` por
  aplicação (bardin: `use-quando-desenvolver-api-rust.md`, `use-quando-desenvolver-web.md`).
- Comandos sempre indicam o pacote (planika: "Execute comandos dentro do pacote correto").

---

## Checklist final

1. `aicontext/README.md` existe, lista **exatamente** os arquivos criados (nenhum link quebrado, nenhum
   arquivo fora do índice) e tem ordem de leitura, estados e regra de atualização.
2. Existem `use-sempre-que-desenvolver.md`, `use-diretrizes-do-projeto.md`, o guia de containers/deploy
   (exceto lib), `modules/base.md` (ou equivalente) e, com UI, o guia de tema.
3. Nenhum `modules/<dominio>.md` de algo que não tem código; futuro só como **Planejado**/**TBD**.
4. Nenhum placeholder `{{...}}` nem comentário `<!-- ... -->` de template restou.
5. Porta, comandos, nomes de serviço, redes, rota de health e variáveis batem com `Dockerfile`,
   `docker-compose*.yml`, `.env.example` e `package.json`/`Cargo.toml`.
6. Nenhum segredo, senha, token ou valor real de `.env`.
7. Tudo em pt-BR com acentuação, frases curtas e normativas, sem colar código além de árvores, tabelas e
   comandos.
8. O `AGENTS.md` referencia `aicontext/README.md`, `aicontext/use-sempre-que-desenvolver.md`, os guias
   específicos e `aicontext/modules/`, e o fluxo implementar → documentar → testar aponta para eles.
9. O `.dockerignore` não exclui `aicontext/` se o app for ler a própria documentação em runtime (caso
   contrário, é indiferente).
