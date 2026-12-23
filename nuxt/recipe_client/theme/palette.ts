/**
 * Material Design 3 colour schemes: accents from one seed colour, surfaces from a neutral hue.
 *
 * MD3 builds every colour role from *tonal palettes*: one hue + one chroma, sampled at
 * fixed tones (0 = black … 100 = white). MD3's "tone" is CIE L* (perceived lightness),
 * so a role at tone 35 has roughly the same contrast against tone 100 whatever the hue.
 * Official MD3 tooling uses the HCT colour space; this is a dependency-free approximation
 * in CIE LCh(ab), which shares the same lightness axis. Tones are exact, chroma is
 * reduced where needed to stay inside sRGB.
 *
 * Unlike baseline MD3, the neutrals do NOT take the seed's hue: a green seed would turn the
 * surfaces green-grey. The light surfaces use their own sand hue, the dark ones a green-grey.
 *
 * To change the look, don't edit roles here. In plugins/vuetify.ts, change SEED_COLOR for the
 * accents, and pass buildThemes a second argument (a CIE LCh hue) for the light surfaces.
 * The tones are chosen for WCAG 2.2 AA on sand; re-check contrast after changing either.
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

/** CIE LCh hue of the light surfaces: sandy beige. */
const SAND_HUE = 88
/** CIE LCh hue of the dark surfaces and of the inverse surface: green-grey, never brown. */
const DARK_NEUTRAL_HUE = 150

/**
 * Light (sand) and dark Vuetify themes with the MD3 colour roles.
 *
 * Naming where Vuetify and MD3 disagree:
 * - Vuetify's `surface-variant` / `on-surface-variant` paint tooltips, snackbars and badges,
 *   which in MD3 are `inverse-surface` / `inverse-on-surface`. They are set to those values here.
 * - MD3's own surface-variant pair is therefore exposed as `md-surface-variant` /
 *   `md-on-surface-variant`. Use `md-on-surface-variant` for secondary text and icons.
 * - `surface-light` (Vuetify's default toolbar fill) maps to surface-container-high.
 */
export function buildThemes(seed: string, neutralHue = SAND_HUE): { light: ThemeDefinition, dark: ThemeDefinition } {
    const { c, h } = hexToLch(seed)

    const primary = tonalPalette(h, clamp(c, 28, 64))
    const secondary = tonalPalette(h, 18)
    const ochre = tonalPalette(75, 48)
    const sand = tonalPalette(neutralHue, 16)
    const greenGrey = tonalPalette(DARK_NEUTRAL_HUE, 5)
    // Text and outlines: only a trace of hue, so black reads as black and grey never as brown
    const ink = tonalPalette(neutralHue, 2)
    const sandVariant = tonalPalette(neutralHue, 6)
    const error = tonalPalette(30, 70)
    // Status colours Vuetify alerts and icons use, kept at the same tones as the roles.
    const success = tonalPalette(140, 44)
    const warning = tonalPalette(55, 64)
    const info = tonalPalette(250, 40)

    const scheme = (dark: boolean): ThemeDefinition => {
        const n = dark ? greenGrey : sand
        const variant = dark ? greenGrey : sandVariant
        const onSurface = dark ? greenGrey(95) : ink(6)
        const black = ink(6)

        /** Accent role + on-role + container + on-container. Tone 35 (MD3 baseline: 40) in light,
         * because these also have to pass as text on sand, which is darker than MD3's tone 98. */
        const accent = (name: string, p: (t: number) => string, lightTone = 35) => ({
            [name]: p(dark ? 80 : lightTone),
            [`on-${name}`]: p(dark ? 15 : 100),
            [`${name}-container`]: p(dark ? 32 : 82),
            [`on-${name}-container`]: p(dark ? 92 : 10),
        })

        // Light: sand at tone 92, cards one step deeper. Dark: lifted well above the MD3
        // baseline (surface 6), which read as near-black in review.
        const containers = {
            'surface-container-lowest': n(dark ? 10 : 96),
            'surface-container-low': n(dark ? 18 : 89),
            'surface-container': n(dark ? 20 : 88),
            'surface-container-high': n(dark ? 23 : 87),
            'surface-container-highest': n(dark ? 27 : 85),
            'surface-dim': n(dark ? 10 : 83),
            'surface-bright': n(dark ? 32 : 96),
        }
        // Every surface level carries on-surface text, not Vuetify's computed black/white
        const onContainers = Object.fromEntries(Object.keys(containers).map(k => [`on-${k}`, onSurface]))
        const inverseSurface = greenGrey(dark ? 90 : 20)
        const inverseOnSurface = greenGrey(dark ? 15 : 95)

        return {
            dark,
            colors: {
                background: n(dark ? 14 : 92),
                'on-background': onSurface,
                surface: n(dark ? 14 : 92),
                'on-surface': onSurface,
                ...containers,
                ...onContainers,
                'surface-light': containers['surface-container-high'],
                'on-surface-light': onSurface,
                // Vuetify's "surface-variant" = MD3 inverse surface (tooltips, snackbars)
                'surface-variant': inverseSurface,
                'on-surface-variant': inverseOnSurface,
                'inverse-surface': inverseSurface,
                'inverse-on-surface': inverseOnSurface,
                'inverse-primary': primary(dark ? 35 : 80),
                'md-surface-variant': variant(dark ? 32 : 84),
                'md-on-surface-variant': variant(dark ? 82 : 26),
                outline: variant(dark ? 64 : 45),
                'outline-variant': variant(dark ? 36 : 74),
                ...accent('primary', primary),
                ...accent('secondary', secondary),
                // Ochre is only ochre when light: at the accent tones above it turns brown.
                // So it is a light fill with black text in both schemes, never a text colour.
                tertiary: ochre(dark ? 80 : 68),
                'on-tertiary': black,
                'tertiary-container': ochre(dark ? 68 : 80),
                'on-tertiary-container': black,
                ...accent('error', error, 34), // one step darker: it is also text on a red-tinted alert
                success: success(dark ? 80 : 35),
                'on-success': success(dark ? 15 : 100),
                warning: warning(dark ? 80 : 36),
                'on-warning': dark ? black : '#FFFFFF',
                info: info(dark ? 80 : 35),
                'on-info': info(dark ? 15 : 100),
            },
            // Vuetify dims text with these; its defaults (0.87 / 0.6) turn black text grey
            variables: {
                'high-emphasis-opacity': 1,
                'medium-emphasis-opacity': 0.8,
                'disabled-opacity': 0.5,
            },
        }
    }

    return { light: scheme(false), dark: scheme(true) }
}
