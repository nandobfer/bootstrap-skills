import type { Metadata, Viewport } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { cn } from "@/lib/utils"
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app"
import { QueryProvider } from "@/lib/react-query/QueryProvider"
import { PusherConfigBridge } from "@/lib/pusher/PusherConfigBridge"
import { getPusherClientConfig } from "@/lib/pusher/public-config"
import { themeAssetUrl } from "@/lib/theme/assets"
import { Toaster } from "@/components/ui/toast"
import { MotionProvider } from "@/components/motion/MotionProvider"
import { auth } from "@/auth"
import { AuthSessionProvider } from "@/features/auth/components/AuthSessionProvider"
import { AppIntegrationsProvider } from "@/features/integrations/registry/client"
import { themeCss } from "@/features/theme/color"
import { getThemeState } from "@/features/theme/server/state"

const inter = Inter({ variable: "--font-sans", subsets: ["latin"] })

/**
 * Sempre renderizado por requisição: o layout lê o ambiente do servidor (sessão, tema e a config do Pusher no banco).
 * Estático, o `next build` — que roda no Docker SEM o `.env` — congelaria os valores do build.
 */
export const dynamic = "force-dynamic"

export async function generateMetadata(): Promise<Metadata> {
    const theme = await getThemeState()
    return {
        title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
        description: APP_DESCRIPTION,
        applicationName: APP_NAME,
        icons: { icon: themeAssetUrl("icone", theme.versions) },
    }
}

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    // Key e cluster/URL do Pusher vêm da integração (banco → .env), não do build; o espaço de nomes dos canais separa
    // esta instância das outras no mesmo Soketi. A cor primária vem da integração Tema.
    const [pusherConfig, session, theme] = await Promise.all([getPusherClientConfig(), auth(), getThemeState()])
    const css = themeCss(theme.primaria)
    return (
        <html lang="pt-BR" className="dark" style={{ colorScheme: "dark" }}>
            <head>{css && <style data-theme-primary dangerouslySetInnerHTML={{ __html: css }} />}</head>
            <body className={cn("min-h-screen bg-background font-sans antialiased", inter.variable)}>
                <PusherConfigBridge config={pusherConfig} />
                <AuthSessionProvider session={session}>
                    <QueryProvider>
                        <AppIntegrationsProvider>
                            <MotionProvider>
                                {children}
                                <Toaster richColors theme="dark" position="top-right" />
                            </MotionProvider>
                        </AppIntegrationsProvider>
                    </QueryProvider>
                </AuthSessionProvider>
            </body>
        </html>
    )
}
