/**
 * Conversões da cor primária do tema (módulo PURO). Os tokens do `globals.css` são números HSL soltos
 * (`--primary: 270 100% 50%`, usados como `hsl(var(--primary))`): a cor salva em hex vira esse formato, e o texto
 * sobre a primária é branco ou quase preto, o que tiver mais contraste.
 */

const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

function channels(hex: string): [number, number, number] | null {
    const match = HEX.exec(hex.trim())
    if (!match) return null
    const raw = match[1]!.length === 3 ? [...match[1]!].map((c) => c + c).join("") : match[1]!
    return [0, 2, 4].map((i) => parseInt(raw.slice(i, i + 2), 16) / 255) as [number, number, number]
}

/** `#8000ff` → `270 100% 50%`; `null` para valor inválido. */
export function hexToHslTriplet(hex: string): string | null {
    const rgb = channels(hex)
    if (!rgb) return null
    const [r, g, b] = rgb
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const l = (max + min) / 2
    let h = 0
    let s = 0
    if (max !== min) {
        const d = max - min
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
        if (max === r) h = (g - b) / d + (g < b ? 6 : 0)
        else if (max === g) h = (b - r) / d + 2
        else h = (r - g) / d + 4
        h *= 60
    }
    return `${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`
}

function luminance(hex: string): number | null {
    const rgb = channels(hex)
    if (!rgb) return null
    const [r, g, b] = rgb.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)) as [number, number, number]
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Texto sobre a primária: branco (`0 0% 100%`) ou quase preto (`240 10% 4%`), o de maior contraste. */
export function foregroundFor(hex: string): string {
    const l = luminance(hex)
    if (l === null) return "0 0% 100%"
    const contrastWhite = 1.05 / (l + 0.05)
    const contrastDark = (l + 0.05) / 0.0545
    return contrastWhite >= contrastDark ? "0 0% 100%" : "240 10% 4%"
}

/** CSS que aplica a primária salva por cima dos tokens de fábrica (`null` = cor de fábrica, sem CSS). */
export function themeCss(primaria: string | null): string | null {
    if (!primaria) return null
    const hsl = hexToHslTriplet(primaria)
    if (!hsl) return null
    const fg = foregroundFor(primaria)
    return `:root:root{--primary:${hsl};--primary-foreground:${fg};--ring:${hsl};--sidebar-primary:${hsl};--sidebar-primary-foreground:${fg};--sidebar-ring:${hsl}}`
}
