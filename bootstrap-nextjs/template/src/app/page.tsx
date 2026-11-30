import Link from "next/link"
import { APP_DESCRIPTION, APP_NAME } from "@/lib/app"
import { themeAssetUrl } from "@/lib/theme/assets"
import { withBasePath } from "@/lib/base-path"
import { Button } from "@/components/ui/button"
import { FadeIn } from "@/components/motion/FadeIn"
import { getThemeState } from "@/features/theme/server/state"

export const dynamic = "force-dynamic"

/**
 * Página pública de apresentação (`/`). Quando a biblioteca de integrações publicar o módulo `landing`, o conteúdo
 * desta página passa a vir da integração "Landing page" (ver o SKILL.md do bootstrap-nextjs).
 */
export default async function LandingPage() {
    const theme = await getThemeState()
    return (
        <main className="relative isolate flex min-h-screen flex-col overflow-hidden bg-background">
            <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.22),transparent_60%)]" aria-hidden="true" />
            <header className="flex items-center justify-between px-6 py-5 md:px-10">
                {/* eslint-disable-next-line @next/next/no-img-element -- logo do Tema (arquivo enviado ou padrão de fábrica). */}
                <img src={withBasePath(themeAssetUrl("logo", theme.versions))} alt={APP_NAME} className="h-9 w-auto" />
                <Button asChild variant="outline" size="sm" className="bg-transparent">
                    <Link href="/sign-in">Entrar</Link>
                </Button>
            </header>
            <section className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <FadeIn className="flex max-w-2xl flex-col items-center gap-6">
                    <h1 className="text-4xl font-bold tracking-tight sm:text-6xl">{APP_NAME}</h1>
                    <p className="text-lg text-muted-foreground sm:text-xl">{APP_DESCRIPTION}</p>
                    <div className="flex flex-wrap justify-center gap-3">
                        <Button asChild size="lg">
                            <Link href="/sign-up">Criar conta</Link>
                        </Button>
                        <Button asChild size="lg" variant="outline" className="bg-transparent">
                            <Link href="/sign-in">Já tenho conta</Link>
                        </Button>
                    </div>
                </FadeIn>
            </section>
            <footer className="flex flex-wrap items-center justify-center gap-4 px-6 py-6 text-sm text-muted-foreground">
                <Link href="/termos" className="hover:text-foreground">
                    Termos de uso
                </Link>
                <Link href="/privacidade" className="hover:text-foreground">
                    Política de privacidade
                </Link>
            </footer>
        </main>
    )
}
