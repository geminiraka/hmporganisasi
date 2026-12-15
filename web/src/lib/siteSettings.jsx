import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { site } from '../content/site'
import { api, mediaUrl } from './api'

const SETTINGS_CACHE_KEY = 'hmpppkn.site-settings'
const THEME_VARS_KEY = 'hmpppkn.theme-vars'

export const THEME_DEFAULTS = {
  forest: '#9d1424',
  mint: '#f2c6c2',
  signal: '#e7a51b',
  paper: '#faf2ec',
  ink: '#2b0d12',
  night: '#1c060a',
  display_font: 'manrope',
  body_font: 'manrope',
  logo_icon: 'letter',
  logo_letter: 'A',
  logo_image: '',
  logo_image_2: '',
  logo_dual: false,
  logo_opacity: 100,
  logo_opacity_2: 100,
}

export const THEME_PRESETS = [
  {
    id: 'merah-pancasila',
    name: 'Merah Pancasila',
    note: 'Merah marun, rose lembut, dan emas hangat.',
    theme: {
      forest: '#9d1424',
      mint: '#f2c6c2',
      signal: '#e7a51b',
      paper: '#faf2ec',
      ink: '#2b0d12',
      night: '#1c060a',
    },
  },
  {
    id: 'violet',
    name: 'Violet Kreatif',
    note: 'Violet dalam, lavender, dan oranye.',
    theme: {
      forest: '#43128f',
      mint: '#c9b6f2',
      signal: '#ff7a00',
      paper: '#f5f1fb',
      ink: '#1c1035',
      night: '#170a3b',
    },
  },
  {
    id: 'lembar',
    name: 'Lembar Aksara',
    note: 'Kertas hangat, pinus, dan oker.',
    theme: {
      forest: '#1b3a2a',
      mint: '#b8ccab',
      signal: '#c07a34',
      paper: '#f2ede1',
      ink: '#171a16',
      night: '#0f130f',
    },
  },
  {
    id: 'hutan',
    name: 'Hutan Malam',
    note: 'Hijau dalam dengan aksen kuning tua.',
    theme: {
      forest: '#123528',
      mint: '#a9c6b0',
      signal: '#c9a227',
      paper: '#f1ece0',
      ink: '#14180f',
      night: '#0b120d',
    },
  },
  {
    id: 'tanah',
    name: 'Tanah Liat',
    note: 'Cokelat bata dan krem tua.',
    theme: {
      forest: '#3b2b22',
      mint: '#cbb79f',
      signal: '#b4552f',
      paper: '#f4ede2',
      ink: '#1d1714',
      night: '#191210',
    },
  },
  {
    id: 'tinta',
    name: 'Tinta Biru',
    note: 'Biru tinta dengan oker hangat.',
    theme: {
      forest: '#1e3040',
      mint: '#b8c8cf',
      signal: '#c98b3f',
      paper: '#f0eee7',
      ink: '#15191d',
      night: '#0d1317',
    },
  },
]

export const CONTENT_DEFAULTS = {
  hero_eyebrow: 'Periode {period} · Aktif & terbuka',
  hero_title: 'Bergerak terukur,',
  hero_accent: 'berdampak nyata.',
  hero_description:
    'Kabinet OSIS {school}. Program, agenda, dan aspirasi siswa dalam satu catatan yang bisa dibaca, diperiksa, dan dilanjutkan bersama.',
  hero_image: '',
  footer_note:
    'Kabinet OSIS {school}. Catatan program, agenda, dan aspirasi siswa yang dikerjakan bersama, bukan sekadar dipajang.',
  announcement_enabled: false,
  announcement_text: '',
  announcement_url: '',
  navbar_autohide: true,
  navbar_show_login: true,
  navbar_cta_label: 'Aspirasi',
  navbar_cta_url: '/aspirasi',
  parallax_enabled: true,
  parallax_strength: 18,
  video_enabled: false,
  video_title: 'Satu menit bersama Aksara',
  video_description: 'Rekam jejak kegiatan kabinet dalam satu tayangan singkat.',
  video_youtube_url: '',
  video_path: '',
}

export const IDENTITY_DEFAULTS = {
  name: site.name,
  short: site.short,
  school: site.school,
  period: site.period,
  tagline: site.tagline,
  address: site.address,
  email: site.email,
  instagram: site.instagram,
  phone: site.phone,
  founded: 1987,
}

export const DISPLAY_FONTS = [
  { value: 'manrope', label: 'Manrope (bawaan)', family: 'Manrope, "Plus Jakarta Sans", "Segoe UI", sans-serif', google: 'Manrope:wght@400;500;600;700;800' },
  { value: 'instrument-serif', label: 'Instrument Serif', family: '"Instrument Serif", Georgia, serif', google: 'Instrument+Serif:ital@0;1' },
  { value: 'playfair-display', label: 'Playfair Display', family: '"Playfair Display", Georgia, serif', google: 'Playfair+Display:ital,wght@0,400;0,600;1,400' },
  { value: 'dm-serif-display', label: 'DM Serif Display', family: '"DM Serif Display", Georgia, serif', google: 'DM+Serif+Display:ital@0;1' },
  { value: 'fraunces', label: 'Fraunces', family: 'Fraunces, Georgia, serif', google: 'Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,600;1,9..144,400' },
  { value: 'cormorant-garamond', label: 'Cormorant Garamond', family: '"Cormorant Garamond", Georgia, serif', google: 'Cormorant+Garamond:ital,wght@0,400;0,600;1,400' },
  { value: 'libre-baskerville', label: 'Libre Baskerville', family: '"Libre Baskerville", Georgia, serif', google: 'Libre+Baskerville:ital,wght@0,400;0,700;1,400' },
  { value: 'abril-fatface', label: 'Abril Fatface', family: '"Abril Fatface", Georgia, serif', google: 'Abril+Fatface' },
  { value: 'bebas-neue', label: 'Bebas Neue', family: '"Bebas Neue", Impact, sans-serif', google: 'Bebas+Neue' },
  { value: 'oswald', label: 'Oswald', family: 'Oswald, "Segoe UI", sans-serif', google: 'Oswald:wght@400;600' },
  { value: 'archivo-black', label: 'Archivo Black', family: '"Archivo Black", "Segoe UI", sans-serif', google: 'Archivo+Black' },
  { value: 'space-grotesk', label: 'Space Grotesk', family: '"Space Grotesk", "Segoe UI", sans-serif', google: 'Space+Grotesk:wght@400;600' },
  { value: 'syne', label: 'Syne', family: 'Syne, "Segoe UI", sans-serif', google: 'Syne:wght@400;600;700' },
]

export const BODY_FONTS = [
  { value: 'manrope', label: 'Manrope (bawaan)', family: 'Manrope, "Plus Jakarta Sans", "Segoe UI", sans-serif', google: 'Manrope:wght@400;500;600;700;800' },
  { value: 'plus-jakarta', label: 'Plus Jakarta Sans', family: '"Plus Jakarta Sans", "Segoe UI", sans-serif', google: 'Plus+Jakarta+Sans:wght@400;500;600;700;800' },
  { value: 'inter', label: 'Inter', family: 'Inter, "Segoe UI", sans-serif', google: 'Inter:wght@400;500;600;700' },
  { value: 'nunito-sans', label: 'Nunito Sans', family: '"Nunito Sans", "Segoe UI", sans-serif', google: 'Nunito+Sans:wght@400;600;700' },
  { value: 'lora', label: 'Lora', family: 'Lora, Georgia, serif', google: 'Lora:ital,wght@0,400;0,600;1,400' },
  { value: 'source-sans-3', label: 'Source Sans 3', family: '"Source Sans 3", "Segoe UI", sans-serif', google: 'Source+Sans+3:ital,wght@0,400;0,600;1,400' },
  { value: 'work-sans', label: 'Work Sans', family: '"Work Sans", "Segoe UI", sans-serif', google: 'Work+Sans:ital,wght@0,400;0,600;1,400' },
  { value: 'karla', label: 'Karla', family: 'Karla, "Segoe UI", sans-serif', google: 'Karla:ital,wght@0,400;0,600;1,400' },
  { value: 'ibm-plex-sans', label: 'IBM Plex Sans', family: '"IBM Plex Sans", "Segoe UI", sans-serif', google: 'IBM+Plex+Sans:ital,wght@0,400;0,600;1,400' },
  { value: 'outfit', label: 'Outfit', family: 'Outfit, "Segoe UI", sans-serif', google: 'Outfit:wght@400;500;600;700' },
]

export const LOGO_ICONS = [
  { value: 'letter', label: 'Huruf monogram' },
  { value: 'sparkles', label: 'Kilau' },
  { value: 'compass', label: 'Kompas' },
  { value: 'star', label: 'Bintang' },
  { value: 'leaf', label: 'Daun' },
  { value: 'crown', label: 'Mahkota' },
  { value: 'book', label: 'Buku' },
  { value: 'flame', label: 'Api' },
]

const FONT_FALLBACKS = {
  display: 'Georgia, serif',
  body: '"Segoe UI", sans-serif',
}

export function fontFormat(url = '') {
  const clean = url.split('?')[0].toLowerCase()
  if (clean.endsWith('.woff2')) return 'woff2'
  if (clean.endsWith('.woff')) return 'woff'
  if (clean.endsWith('.otf')) return 'opentype'
  return 'truetype'
}

/**
 * Menggabungkan font bawaan dengan font unggahan superadmin.
 */
export function mergeFonts(base, fonts = [], kind = 'body') {
  const custom = fonts
    .filter((font) => font.kind === kind || font.kind === 'both')
    .map((font) => ({
      value: font.value || `custom-${font.id}`,
      label: `${font.name} (unggahan)`,
      family: `"${font.family}", ${FONT_FALLBACKS[kind]}`,
      familyName: font.family,
      url: font.url,
      weight: font.weight || '400',
      custom: true,
    }))

  return [...base, ...custom]
}

export function fontFamily(list, key) {
  return list.find((item) => item.value === key)?.family || list[0].family
}

function ensureFontFace(font) {
  if (!font?.custom || !font.url || typeof document === 'undefined') return
  const id = `font-face-${font.value}`
  if (document.getElementById(id)) return

  const style = document.createElement('style')
  style.id = id
  style.textContent = `@font-face{font-family:"${font.familyName}";src:url("${font.url}") format("${fontFormat(font.url)}");font-weight:100 900;font-style:normal;font-display:swap;}`
  document.head.appendChild(style)
}

export function loadFont(list, key) {
  const font = list.find((item) => item.value === key)
  if (!font || typeof document === 'undefined') return

  if (font.custom) {
    ensureFontFace(font)
    return
  }

  if (!font.google) return
  const id = `font-${font.value}`
  if (document.getElementById(id)) return

  const link = document.createElement('link')
  link.id = id
  link.rel = 'stylesheet'
  link.href = `https://fonts.googleapis.com/css2?family=${font.google}&display=swap`
  document.head.appendChild(link)
}

function mix(color, weight, base) {
  return `color-mix(in srgb, ${color} ${weight}%, ${base})`
}

function applyTheme(theme, identity, displayFonts, bodyFonts) {
  if (typeof document === 'undefined') return

  const root = document.documentElement
  const style = root.style
  const displayFamily = fontFamily(displayFonts, theme.display_font)
  const bodyFamily = fontFamily(bodyFonts, theme.body_font)

  const variables = {
    '--forest': theme.forest,
    '--forest-2': mix(theme.forest, 62, 'black'),
    '--forest-soft': mix(theme.forest, 16, theme.paper),
    '--night': theme.night,
    '--night-2': mix(theme.night, 70, theme.forest),
    '--mint': theme.mint,
    '--mint-strong': mix(theme.mint, 78, theme.forest),
    '--mint-soft': mix(theme.mint, 18, theme.paper),
    '--signal': theme.signal,
    '--signal-soft': mix(theme.signal, 20, theme.paper),
    '--signal-ink': mix(theme.signal, 55, theme.ink),
    '--paper': theme.paper,
    '--paper-2': mix(theme.paper, 10, 'white'),
    '--paper-3': mix(theme.paper, 84, theme.ink),
    '--ink': theme.ink,
    '--ink-2': mix(theme.ink, 68, theme.paper),
    '--ink-3': mix(theme.ink, 50, theme.paper),
    '--line': mix(theme.ink, 11, theme.paper),
    '--line-strong': mix(theme.ink, 22, theme.paper),
    '--focus': mix(theme.mint, 78, theme.forest),
    '--texture-line': mix(theme.forest, 6, 'transparent'),
    '--font-display': displayFamily,
    '--font-body': bodyFamily,
  }

  Object.entries(variables).forEach(([name, value]) => style.setProperty(name, value))

  try {
    localStorage.setItem(THEME_VARS_KEY, JSON.stringify(variables))
  } catch {
    /* localStorage bisa diblokir; tema tetap diterapkan untuk sesi ini. */
  }

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', theme.forest)

  if (identity) {
    document.title = `${identity.name} — ${identity.school}`
  }

  applyFavicon(theme)
}

function applyFavicon(theme) {
  let link = document.querySelector('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.appendChild(link)
  }

  const uploaded = mediaUrl(theme.logo_image)
  if (uploaded) {
    link.type = ''
    link.href = uploaded
    return
  }

  const letter = escapeXml((theme.logo_letter || 'A').slice(0, 2))
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="${theme.forest}"/><text x="32" y="45" font-family="Arial,Helvetica,sans-serif" font-weight="800" font-size="34" text-anchor="middle" fill="${theme.paper}">${letter}</text></svg>`
  link.type = 'image/svg+xml'
  link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`
}

function escapeXml(value) {
  return String(value).replace(/[<>&'"]/g, (character) => {
    const entities = { '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }
    return entities[character]
  })
}

export function interpolate(text, identity) {
  if (!text) return ''
  return text
    .replaceAll('{period}', identity.period)
    .replaceAll('{school}', identity.school)
    .replaceAll('{name}', identity.name)
}

function readCachedSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.theme) return null
    return {
      identity: { ...IDENTITY_DEFAULTS, ...parsed.identity },
      theme: { ...THEME_DEFAULTS, ...parsed.theme },
      content: { ...CONTENT_DEFAULTS, ...parsed.content },
      fonts: Array.isArray(parsed.fonts) ? parsed.fonts : [],
    }
  } catch {
    return null
  }
}

function writeCachedSettings(settings) {
  try {
    localStorage.setItem(SETTINGS_CACHE_KEY, JSON.stringify(settings))
  } catch {
    /* abaikan bila penyimpanan diblokir */
  }
}

const SettingsContext = createContext(null)

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(
    () =>
      readCachedSettings() ?? {
        identity: IDENTITY_DEFAULTS,
        theme: THEME_DEFAULTS,
        content: CONTENT_DEFAULTS,
        fonts: [],
      },
  )

  const load = useCallback(async () => {
    try {
      const payload = await api('/settings', { auth: false })
      if (payload?.data) {
        const next = {
          identity: { ...IDENTITY_DEFAULTS, ...payload.data.identity },
          theme: { ...THEME_DEFAULTS, ...payload.data.theme },
          content: { ...CONTENT_DEFAULTS, ...payload.data.content },
          fonts: payload.data.fonts ?? [],
        }
        setSettings(next)
        writeCachedSettings(next)
      }
    } catch {
      /* situs tetap memakai nilai bawaan bila pengaturan belum bisa dimuat */
    }
  }, [])

  const displayFonts = useMemo(
    () => mergeFonts(DISPLAY_FONTS, settings.fonts, 'display'),
    [settings.fonts],
  )
  const bodyFonts = useMemo(() => mergeFonts(BODY_FONTS, settings.fonts, 'body'), [settings.fonts])

  useEffect(() => {
    load()
  }, [load])

  useLayoutEffect(() => {
    displayFonts.forEach(ensureFontFace)
    bodyFonts.forEach(ensureFontFace)
    loadFont(displayFonts, settings.theme.display_font)
    loadFont(bodyFonts, settings.theme.body_font)
    applyTheme(settings.theme, settings.identity, displayFonts, bodyFonts)
  }, [settings, displayFonts, bodyFonts])

  return (
    <SettingsContext.Provider
      value={{ ...settings, displayFonts, bodyFonts, reload: load }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSiteSettings() {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSiteSettings harus dipakai di dalam SiteSettingsProvider')
  }
  return context
}
