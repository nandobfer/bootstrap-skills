/**
 * Identidade do app (módulo PURO: servidor e navegador). Ponto ÚNICO dos textos e identificadores que mudam de projeto
 * para projeto: título, descrição, slug (Engramind, `User-Agent`, prefixos) e repositório.
 */

export const APP_NAME = "Meu App"
export const APP_DESCRIPTION = "Aplicação Next.js com a central de integrações"
/** Slug curto, minúsculo e sem espaço (ex.: `meuapp`): app no Engramind, identidade nas chamadas externas. */
export const APP_SLUG = "meuapp"
export const APP_REPOSITORY_URL = "https://github.com/nandobfer/meuapp"

/** Identidade enviada nas chamadas a serviços externos (Exa, Engramind, Perfix, OpenCode Go, Command Code). */
export const APP_USER_AGENT = APP_SLUG
