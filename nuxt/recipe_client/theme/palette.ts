/**
 * Material Design 3 colour schemes generated from a single seed colour.
 *
 * MD3 builds every colour role from *tonal palettes*: one hue + one chroma, sampled at
 * fixed tones (0 = black … 100 = white). MD3's "tone" is CIE L* (perceived lightness),
 * so a role at tone 40 has roughly the same contrast against tone 100 whatever the hue.
 * Official MD3 tooling uses the HCT colour space; this is a dependency-free approximation
 * in CIE LCh(ab), which shares the same lightness axis. Tones are exact, chroma is
 * reduced where needed to stay inside sRGB.
 *
 * Do not edit roles here to change the look: change SEED_COLOR in plugins/vuetify.ts.
 */
import type { ThemeDefinition } from 'vuetify'

type Rgb = [number, number, number]

// D65 reference white, CIE constants
const WHITE: Rgb = [0.95047, 1, 1.08883]
const EPSILON = 216 / 24389
const KAPPA = 24389 / 27

const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const fromLinear = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function hexToRgb(hex: string): Rgb {
    const n = parseInt(hex.replace('#', ''), 16)
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => v / 255) as Rgb
}

function rgbToHex(rgb: Rgb): string {
    return '#' + rgb
        .map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase()
}

/** sRGB hex -> CIE LCh(ab): lightness (= MD3 tone), chroma, hue in degrees */
export function hexToLch(hex: string): { l: number, c: number, h: number } {
    const [r, g, b] = hexToRgb(hex).map(toLinear) as Rgb
    const xyz: Rgb = [
        0.4124564 * r + 0.3575761 * g + 0.1804375 * b,
        0.2126729 * r + 0.7151522 * g + 0.0721750 * b,
        0.0193339 * r + 0.1191920 * g + 0.9503041 * b,
    ]
    const [fx, fy, fz] = xyz.map((v, i) => {
        const t = v / WHITE[i]!
        return t > EPSILON ? Math.cbrt(t) : (KAPPA * t + 16) / 116
    }) as Rgb
    const a = 500 * (fx - fy)
    const bb = 200 * (fy - fz)
    return { l: 116 * fy - 16, c: Math.hypot(a, bb), h: ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360 }
}

/** CIE LCh(ab) -> linear sRGB (may fall outside 0..1 when out of gamut) */
function lchToLinearRgb(l: number, c: number, h: number): Rgb {
    const rad = (h * Math.PI) / 180
    const fy = (l + 16) / 116
    const fx = fy + (c * Math.cos(rad)) / 500
    const fz = fy - (c * Math.sin(rad)) / 200
    const inv = (t: number) => (t ** 3 > EPSILON ? t ** 3 : (116 * t - 16) / KAPPA)
    const x = WHITE[0] * inv(fx)
    const y = l > KAPPA * EPSILON ? fy ** 3 : l / KAPPA
    const z = WHITE[2] * inv(fz)
    return [
        3.2404542 * x - 1.5371385 * y - 0.4985314 * z,
        -0.9692660 * x + 1.8760108 * y + 0.0415560 * z,
        0.0556434 * x - 0.2040259 * y + 1.0572252 * z,
    ]
}

const inGamut = (rgb: Rgb) => rgb.every(v => v >= -1e-4 && v <= 1 + 1e-4)

/** A tonal palette: fixed hue and target chroma, sampled by tone (CIE L*). */
function tonalPalette(hue: number, chroma: number) {
    return (tone: number): string => {
        if (tone >= 100) return '#FFFFFF'
        if (tone <= 0) return '#000000'
        // Keep the tone exact; binary-search the highest chroma that still fits in sRGB.
        let lo = 0
        let hi = chroma
        if (!inGamut(lchToLinearRgb(tone, hi, hue))) {
            for (let i = 0; i < 20; i++) {
                const mid = (lo + hi) / 2
                if (inGamut(lchToLinearRgb(tone, mid, hue))) lo = mid
                else hi = mid
            }
            hi = lo
        }
        return rgbToHex(lchToLinearRgb(tone, hi, hue).map(fromLinear) as Rgb)
    }
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/**
 * Light and dark Vuetify themes with the MD3 colour roles.
 *
 * Naming where Vuetify and MD3 disagree:
 * - Vuetify's `surface-variant` / `on-surface-variant` paint tooltips, snackbars and badges,
 *   which in MD3 are `inverse-surface` / `inverse-on-surface`. They are set to those values here.
 * - MD3's own surface-variant pair is therefore exposed as `md-surface-variant` /
 *   `md-on-surface-variant`. Use `md-on-surface-variant` for secondary text and icons.
 * - `surface-light` (Vuetify's default toolbar fill) maps to surface-container-high.
 */
export function buildThemes(seed: string): { light: ThemeDefinition, dark: ThemeDefinition } {
    const { c, h } = hexToLch(seed)

    const primary = tonalPalette(h, clamp(c, 36, 64))
    const secondary = tonalPalette(h, 16)
    const tertiary = tonalPalette((h + 60) % 360, 32)
    const neutral = tonalPalette(h, 4)
    // Dark surfaces carry a little more of the seed hue so they read warm, not grey
    const neutralDark = tonalPalette(h, 6)
    const neutralVariant = tonalPalette(h, 10)
    const error = tonalPalette(30, 70)
    // Status colours Vuetify alerts and icons use, kept at the same tones as the roles.
    const success = tonalPalette(140, 44)
    const warning = tonalPalette(75, 56)
    const info = tonalPalette(250, 40)

    /** Accent role + on-role + container + on-container, MD3 tone mapping per scheme */
    const accent = (name: string, p: (t: number) => string, dark: boolean) => ({
        [name]: p(dark ? 80 : 40),
        [`on-${name}`]: p(dark ? 20 : 100),
        [`${name}-container`]: p(dark ? 30 : 90),
        [`on-${name}-container`]: p(dark ? 90 : 10),
    })

    const scheme = (dark: boolean): ThemeDefinition => {
        const n = dark ? neutralDark : neutral
        const onSurface = n(dark ? 90 : 10)
        // Dark ladder is lifted above the MD3 baseline (surface 6) to surface 10, because tone 6
        // read as near-black in review. Containers step up from it to 24.
        const containers = {
            'surface-container-lowest': n(dark ? 8 : 100),
            'surface-container-low': n(dark ? 13 : 96),
            'surface-container': n(dark ? 15 : 94),
            'surface-container-high': n(dark ? 19 : 92),
            'surface-container-highest': n(dark ? 24 : 90),
            'surface-dim': n(dark ? 8 : 87),
            'surface-bright': n(dark ? 28 : 98),
        }
        // Every surface level carries on-surface text, not Vuetify's computed black/white
        const onContainers = Object.fromEntries(Object.keys(containers).map(k => [`on-${k}`, onSurface]))

        return {
            dark,
            colors: {
                background: n(dark ? 10 : 98),
                'on-background': onSurface,
                surface: n(dark ? 10 : 98),
                'on-surface': onSurface,
                ...containers,
                ...onContainers,
                'surface-light': containers['surface-container-high'],
                'on-surface-light': onSurface,
                // Vuetify's "surface-variant" = MD3 inverse surface (tooltips, snackbars)
                'surface-variant': n(dark ? 90 : 20),
                'on-surface-variant': n(dark ? 20 : 95),
                'inverse-surface': n(dark ? 90 : 20),
                'inverse-on-surface': n(dark ? 20 : 95),
                'inverse-primary': primary(dark ? 40 : 80),
                'md-surface-variant': neutralVariant(dark ? 30 : 90),
                'md-on-surface-variant': neutralVariant(dark ? 80 : 30),
                outline: neutralVariant(dark ? 60 : 50),
                'outline-variant': neutralVariant(dark ? 30 : 80),
                ...accent('primary', primary, dark),
                ...accent('secondary', secondary, dark),
                ...accent('tertiary', tertiary, dark),
                ...accent('error', error, dark),
                success: success(dark ? 80 : 40),
                'on-success': success(dark ? 20 : 100),
                warning: warning(dark ? 80 : 40),
                'on-warning': warning(dark ? 20 : 100),
                info: info(dark ? 80 : 40),
                'on-info': info(dark ? 20 : 100),
            },
        }
    }

    return { light: scheme(false), dark: scheme(true) }
}
