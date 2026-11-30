import { describe, expect, it } from "vitest"
import { foregroundFor, hexToHslTriplet, themeCss } from "@/features/theme/color"

describe("cor primária do tema", () => {
    it("converte hex em HSL solto (formato dos tokens do globals.css)", () => {
        expect(hexToHslTriplet("#8000ff")).toBe("270 100% 50%")
        expect(hexToHslTriplet("#fff")).toBe("0 0% 100%")
        expect(hexToHslTriplet("azul")).toBeNull()
    })

    it("escolhe o texto de maior contraste sobre a primária", () => {
        expect(foregroundFor("#8000ff")).toBe("0 0% 100%")
        expect(foregroundFor("#facc15")).toBe("240 10% 4%")
    })

    it("sem cor salva não gera CSS (vale a de fábrica)", () => {
        expect(themeCss(null)).toBeNull()
        expect(themeCss("inválida")).toBeNull()
    })

    it("sobrescreve primária, anel e sidebar", () => {
        const css = themeCss("#0ea5e9")!
        expect(css).toContain("--primary:199 89% 48%")
        expect(css).toContain("--ring:199 89% 48%")
        expect(css).toContain("--sidebar-primary:199 89% 48%")
    })
})
