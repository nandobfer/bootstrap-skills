import { APP_NAME } from "@/lib/app"
import type { LandingContent } from "./schemas"

/**
 * Conteúdo de FÁBRICA da página de apresentação (`/`). Os textos vigentes vêm da integração "Landing Page" (versões
 * publicadas em `landing_versions`); este conteúdo vale enquanto nada foi publicado, quando a leitura falha e como
 * ponto de partida do primeiro rascunho. Reescreva-o para o produto ao criar o projeto.
 */
export const DEFAULT_LANDING_CONTENT: LandingContent = {
    seo: {
        titulo: `${APP_NAME}: tudo o que você precisa em um só lugar`,
        descricao: `Conheça o ${APP_NAME}: crie sua conta em minutos e comece a usar hoje mesmo.`,
    },
    botoes: { comecar: "Começar agora", entrar: "Entrar", acessar: "Acessar o app" },
    inicio: {
        chamada: "Feito para o seu dia a dia",
        titulo: "Organize o seu trabalho",
        destaque: "sem complicação.",
        subtitulo: `O ${APP_NAME} reúne o que importa num só lugar, com acesso seguro para toda a equipe.`,
        destaques: [
            { id: "destaque-1", texto: "Pronto para usar em minutos" },
            { id: "destaque-2", texto: "Com a cara da sua empresa" },
            { id: "destaque-3", texto: "Para equipes de qualquer tamanho" },
        ],
    },
    recursos: {
        rotuloMenu: "Recursos",
        chamada: "Recursos",
        titulo: "Tudo o que sua equipe precisa",
        descricao: "Menos planilha e menos retrabalho. Mais tempo para o que importa.",
        itens: [
            { id: "recurso-1", icone: "users", titulo: "Equipe e permissões", texto: "Convide pessoas e defina o que cada perfil pode ver e fazer." },
            { id: "recurso-2", icone: "sparkles", titulo: "Inteligência artificial", texto: "Assistentes que aceleram as tarefas repetitivas do dia a dia." },
            { id: "recurso-3", icone: "shield", titulo: "Seguro de verdade", texto: "Acesso por login, histórico de mudanças e credenciais sempre cifradas." },
        ],
    },
    passos: {
        rotuloMenu: "Como funciona",
        chamada: "Como funciona",
        titulo: "Comece em três passos",
        itens: [
            { id: "passo-1", titulo: "Crie sua conta", texto: "Cadastre-se em poucos minutos, sem instalar nada." },
            { id: "passo-2", titulo: "Deixe com a sua cara", texto: "Coloque o logo e as cores da empresa e convide a equipe." },
            { id: "passo-3", titulo: "Use todos os dias", texto: "Acompanhe tudo no mesmo lugar, do celular ou do computador." },
        ],
    },
    convite: {
        titulo: "Pronto para começar?",
        texto: `Crie sua conta e veja o ${APP_NAME} funcionando com a sua equipe.`,
    },
    rodape: { frase: `${APP_NAME}: tudo o que você precisa em um só lugar.` },
    secoes: [
        { id: "recursos", visivel: true },
        { id: "como-funciona", visivel: true },
        { id: "convite", visivel: true },
    ],
    particulas: { redeNoInicio: true },
}

/** Textos fixos (rótulos de regra, fora da integração). */
export const LANDING_FIXED_TEXT = {
    terms: "Termos de uso",
    privacy: "Política de privacidade",
}
