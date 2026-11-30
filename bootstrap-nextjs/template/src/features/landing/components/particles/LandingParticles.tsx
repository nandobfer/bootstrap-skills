"use client"

import dynamic from "next/dynamic"

/** Partículas só no cliente (lêem os tokens do tema do DOM): evita divergência de hidratação. */
export const LandingParticles = dynamic(() => import("./LandingParticlesCanvas").then((mod) => mod.LandingParticlesCanvas), { ssr: false })
