"use client"

import type { ReactNode } from "react"
import dynamic from "next/dynamic"
import { motion } from "framer-motion"
import { APP_NAME } from "@/lib/app"
import { withBasePath } from "@/lib/base-path"
import { cn } from "@/lib/utils"

// Canvas de partículas só no cliente (lê os tokens do tema do DOM): evita divergência de hidratação.
const LoginParticleBackground = dynamic(() => import("./LoginParticleBackground").then((mod) => mod.LoginParticleBackground), {
    ssr: false,
})

/**
 * Moldura das telas fora da casca (entrar, criar conta, aceite dos termos): centralizada na viewport, fundo de
 * partículas e o cartão. `isolate` cria um stacking context no `main` para que as camadas do fundo (`z-0`) fiquem
 * acima do `bg-background` e abaixo do conteúdo (`z-10`).
 */
export function AuthFrame({ children, logoUrl, subtitle, notice, wide = false }: { children: ReactNode; logoUrl?: string; subtitle?: string; notice?: string | null; wide?: boolean }) {
    return (
        <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-10">
            <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top,hsl(var(--primary)/0.18),transparent_60%)]" aria-hidden="true" />
            <LoginParticleBackground />

            <motion.div
                initial={{ opacity: 0, y: 16, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className={cn("relative z-10 flex w-full flex-col items-center", wide ? "max-w-3xl" : "max-w-sm")}
            >
                {logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- logo do Tema (arquivo enviado ou padrão de fábrica).
                    <img src={withBasePath(logoUrl)} alt={APP_NAME} className="h-14 w-auto max-w-full" />
                ) : (
                    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">{APP_NAME}</h1>
                )}
                {subtitle && <p className="mt-2 text-base text-muted-foreground sm:text-lg">{subtitle}</p>}

                {notice && <p className="mt-4 w-full rounded-md border border-warning/40 bg-warning/10 px-3 py-2 text-center text-sm text-warning">{notice}</p>}

                <div className="mt-8 w-full rounded-xl border border-border/70 bg-card/80 p-6 shadow-[0_0_50px_-18px_hsl(var(--primary))] backdrop-blur-md">{children}</div>
            </motion.div>
        </main>
    )
}
