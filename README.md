# bootstrap-skills

Skills de bootstrap de projetos usadas pelos agentes (OpenCode e o Agente de Bootstrap do Opex).

| Skill | O que faz |
|---|---|
| `bootstrap-nextjs` | App Next.js novo a partir do `template/` (central `@nandobfer/integracoes`, Auth.js + Perfix, design do Opex) |
| `bootstrap-docker` | Camada Docker no host com os serviços compartilhados |
| `bootstrap-agents-md` | `AGENTS.md` do projeto |
| `bootstrap-aicontext` | Diretório `aicontext/` do projeto |

Instalação local: copie cada pasta para `~/.agents/skills/` (no `bootstrap-nextjs`, sem `node_modules`).
Para validar o template: `cd bootstrap-nextjs/template && pnpm install && npx tsc --noEmit && pnpm lint && npx vitest run`.
