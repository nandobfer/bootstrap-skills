"use client"

import type { ReactNode } from "react"
import { motion } from "framer-motion"
import { fadeUp } from "./presets"

/** Entrada suave de um bloco (usável em Server Components). */
export function FadeIn({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className={className}>
            {children}
        </motion.div>
    )
}
