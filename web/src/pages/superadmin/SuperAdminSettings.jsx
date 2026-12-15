import { useEffect, useRef, useState } from 'react'
import {
  AlignJustify,
  Check,
  ImageUp,
  Palette,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
  Video,
  Waves,
} from 'lucide-react'
import { ErrorNote, Loading } from '../../components/ui'
import SiteLogo from '../../components/SiteLogo'
import { api, mediaUrl, uploadImage, uploadVideo } from '../../lib/api'
import { useApi } from '../../lib/useApi'
import {
  CONTENT_DEFAULTS,
  IDENTITY_DEFAULTS,
  LOGO_ICONS,
  THEME_DEFAULTS,
  THEME_PRESETS,
  fontFamily,
  interpolate,
  loadFont,
  useSiteSettings,
} from '../../lib/siteSettings'

const tabs = [
  { value: 'tampilan', label: 'Warna, font & ikon', icon: Palette },
  { value: 'navbar', label: 'Navbar & gulir', icon: Waves },
  { value: 'identitas', label: 'Identitas', icon: Sparkles },
  { value: 'konten', label: 'Konten & pengumuman', icon: Type },
  { value: 'video', label: 'Video beranda', icon: Video },
]

const colors = [
  { key: 'forest', label: 'Warna utama', hint: 'Judul, tombol utama, aksen' },
  { key: 'mint', label: 'Warna pendamping', hint: 'Latar lembut dan sorotan halus' },
  { key: 'signal', label: 'Warna aksen', hint: 'Aksen hangat dan status' },
  { key: 'paper', label: 'Latar halaman', hint: 'Warna dasar konten' },
  { key: 'ink', label: 'Teks', hint: 'Warna teks utama' },
  { key: 'night', label: 'Panel gelap', hint: 'Hero, footer, panel gelap' },
]

function TextField({ label, value, onChange, hint, type = 'text', wide = false, required = false }) {
  return (
    <label className={`block ${wide ? 'md:col-span-2' : ''}`}>
      <span className="field-label">
        {label}
        {required ? <span className="text-danger"> *</span> : null}
      </span>
      <input
        type={type}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
        className="field"
        required={required}
      />
      {hint ? <span className="mt-1 block text-[0.7rem] text-ink-3">{hint}</span> : null}
    </label>
  )
}

function PreviewCard({ form, displayFonts, bodyFonts }) {
  const { identity, theme, content } = form
  const display = fontFamily(displayFonts, theme.display_font)
  const body = fontFamily(bodyFonts, theme.body_font)

  return (
    <div className="space-y-3">
      <div
        className="overflow-hidden border p-5"
        style={{ background: theme.night, borderColor: `${theme.paper}33`, color: theme.paper }}
      >
        <div className="flex items-center gap-3">
          <SiteLogo theme={theme} size="md" />
          <div className="min-w-0">
            <p className="leading-none" style={{ fontFamily: display, fontSize: '1.5rem' }}>
              {identity.short || 'Aksara'}
            </p>
            <p
              className="mt-1.5 text-[8px] font-bold uppercase tracking-[0.2em]"
              style={{ color: `${theme.paper}73` }}
            >
              Kabinet OSIS · {identity.period}
            </p>
          </div>
        </div>

        <p
          className="mt-6 flex items-center gap-2 text-[8px] font-bold uppercase tracking-[0.16em]"
          style={{ color: theme.signal }}
        >
          <span className="h-1 w-1" style={{ background: theme.signal }} />
          {interpolate(content.hero_eyebrow, identity).slice(0, 46)}
        </p>

        <p
          className="mt-3 max-w-[18ch] leading-[1.02]"
          style={{ fontFamily: display, fontSize: 'clamp(1.6rem, 3vw, 2.2rem)' }}
        >
          {content.hero_title}{' '}
          <span className="italic" style={{ color: theme.signal }}>
            {content.hero_accent}
          </span>
        </p>

        <p
          className="mt-3 line-clamp-3 text-xs leading-relaxed"
          style={{ fontFamily: body, color: `${theme.paper}99` }}
        >
          {interpolate(content.hero_description, identity)}
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span
            className="px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em]"
            style={{ background: theme.paper, color: theme.ink }}
          >
            Jelajahi kabinet
          </span>
          <span
            className="border px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.1em]"
            style={{ borderColor: `${theme.paper}59`, color: theme.paper }}
          >
            Lihat agenda
          </span>
        </div>

        <div className="mt-5 grid grid-cols-3 border-t pt-3" style={{ borderColor: `${theme.paper}26` }}>
          {['Pengurus', 'Divisi', 'Program'].map((label, index) => (
            <div
              key={label}
              className={index > 0 ? 'border-l pl-3' : ''}
              style={{ borderColor: `${theme.paper}26` }}
            >
              <p
                className="text-[7px] font-bold uppercase tracking-[0.14em]"
                style={{ color: `${theme.paper}66` }}
              >
                {label}
              </p>
              <p
                className="mt-1 leading-none"
                style={{ fontFamily: display, fontSize: '1.4rem', color: theme.paper }}
              >
                {['32', '8', '14'][index]}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-6 gap-1.5">
        {colors.map((color) => (
          <div key={color.key} className="text-center">
            <span
              className="block h-8 w-full border border-black/10"
              style={{ background: theme[color.key] }}
            />
            <span className="mt-1 block text-[8px] text-ink-3">{color.label.split(' ')[0]}</span>
          </div>
        ))}
      </div>

      <div className="border border-line bg-paper-2 p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-ink-3">Contoh teks</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-2" style={{ fontFamily: body }}>
          Setiap program dicatat, setiap agenda dijaga, setiap aspirasi dijawab.
        </p>
      </div>
    </div>
  )
}

export default function SuperAdminSettings() {
  const settingsApi = useApi('/superadmin/settings')
  const { reload: reloadTheme, fonts, displayFonts, bodyFonts } = useSiteSettings()
  const [tab, setTab] = useState('tampilan')
  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)
  const [formError, setFormError] = useState(null)
  const [fontBusy, setFontBusy] = useState(false)
  const [fontNotice, setFontNotice] = useState(null)
  const [fontError, setFontError] = useState(null)
  const [fontName, setFontName] = useState('')
  const [fontKind, setFontKind] = useState('display')
  const [logoBusy, setLogoBusy] = useState(false)
  const [logo2Busy, setLogo2Busy] = useState(false)
  const [heroBusy, setHeroBusy] = useState(false)
  const [heroNotice, setHeroNotice] = useState(null)
  const [heroError, setHeroError] = useState(null)
  const [videoBusy, setVideoBusy] = useState(false)
  const [videoNotice, setVideoNotice] = useState(null)
  const [videoError, setVideoError] = useState(null)
  const fontFileRef = useRef(null)
  const videoFileRef = useRef(null)

  useEffect(() => {
    if (settingsApi.data?.data) {
      const payload = settingsApi.data.data
      setForm({
        identity: { ...IDENTITY_DEFAULTS, ...payload.identity },
        theme: { ...THEME_DEFAULTS, ...payload.theme },
        content: { ...CONTENT_DEFAULTS, ...payload.content },
      })
    }
  }, [settingsApi.data])

  const updateIdentity = (key, value) => {
    setForm((previous) => ({
      ...previous,
      identity: { ...previous.identity, [key]: value },
    }))
  }

  const updateTheme = (key, value) => {
    setForm((previous) => ({
      ...previous,
      theme: { ...previous.theme, [key]: value },
    }))
  }

  const updateContent = (key, value) => {
    setForm((previous) => ({
      ...previous,
      content: { ...previous.content, [key]: value },
    }))
  }

  const resetDefaults = () => {
    setForm({
      identity: { ...IDENTITY_DEFAULTS },
      theme: { ...THEME_DEFAULTS },
      content: { ...CONTENT_DEFAULTS },
    })
    setNotice('Nilai bawaan dimuat ke formulir. Klik simpan untuk menerapkan.')
    setFormError(null)
  }

  const applyPreset = (preset) => {
    setForm((previous) => ({
      ...previous,
      theme: { ...previous.theme, ...preset.theme },
    }))
    setNotice(`Preset “${preset.name}” dimuat ke formulir. Klik simpan untuk menerapkan.`)
    setFormError(null)
  }

  const removeMedia = (path) => {
    if (!path) return
    api('/media', { method: 'DELETE', body: { path } }).catch(() => {})
  }

  const save = async (event) => {
    event.preventDefault()
    if (!form) return

    setSaving(true)
    setNotice(null)
    setFormError(null)

    const savedPayload = settingsApi.data?.data

    try {
      const payload = {
        org_name: form.identity.name,
        org_short: form.identity.short,
        school: form.identity.school,
        period: form.identity.period,
        tagline: form.identity.tagline,
        address: form.identity.address,
        email: form.identity.email,
        instagram: form.identity.instagram,
        phone: form.identity.phone,
        founded: Number(form.identity.founded) || 1987,
        theme: form.theme,
        content: {
          ...form.content,
          announcement_enabled: Boolean(form.content.announcement_enabled),
          navbar_autohide: Boolean(form.content.navbar_autohide),
          navbar_show_login: Boolean(form.content.navbar_show_login),
          parallax_enabled: Boolean(form.content.parallax_enabled),
          parallax_strength: Number(form.content.parallax_strength) || 0,
          video_enabled: Boolean(form.content.video_enabled),
          video_youtube_url: form.content.video_youtube_url || '',
          video_path: form.content.video_path || '',
        },
      }

      const response = await api('/superadmin/settings', { method: 'PUT', body: payload })

      const previousVideo = savedPayload?.content?.video_path
      const previousHero = savedPayload?.content?.hero_image
      const previousLogo = savedPayload?.theme?.logo_image
      const previousLogo2 = savedPayload?.theme?.logo_image_2

      if (previousVideo && previousVideo !== payload.content.video_path) {
        removeMedia(previousVideo)
      }

      if (previousHero && previousHero !== payload.content.hero_image) {
        removeMedia(previousHero)
      }

      if (previousLogo && previousLogo !== payload.theme.logo_image) {
        removeMedia(previousLogo)
      }

      if (previousLogo2 && previousLogo2 !== payload.theme.logo_image_2) {
        removeMedia(previousLogo2)
      }

      setNotice(response.message)
      settingsApi.reload()
      reloadTheme()
    } catch (requestError) {
      setFormError(requestError)
    } finally {
      setSaving(false)
    }
  }

  const handleFontFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setFontBusy(true)
    setFontNotice(null)
    setFontError(null)

    const name =
      fontName.trim() ||
      file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim() ||
      'Font baru'

    try {
      const body = new FormData()
      body.append('font', file)
      body.append('name', name)
      body.append('kind', fontKind)
      const response = await api('/superadmin/fonts', { method: 'POST', body })
      setFontNotice(response.message)
      setFontName('')
      reloadTheme()
    } catch (requestError) {
      setFontError(requestError)
    } finally {
      setFontBusy(false)
    }
  }

  const deleteFont = async (font) => {
    if (!window.confirm(`Hapus font "${font.name}"?`)) return

    setFontBusy(true)
    setFontNotice(null)
    setFontError(null)

    try {
      const response = await api(`/superadmin/fonts/${font.id}`, { method: 'DELETE' })
      setFontNotice(response.message)
      setForm((previous) => {
        if (!previous) return previous
        const theme = { ...previous.theme }
        if (theme.display_font === font.value) theme.display_font = 'instrument-serif'
        if (theme.body_font === font.value) theme.body_font = 'plus-jakarta'
        return { ...previous, theme }
      })
      reloadTheme()
    } catch (requestError) {
      setFontError(requestError)
    } finally {
      setFontBusy(false)
    }
  }

  const handleLogoFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setLogoBusy(true)
    setFormError(null)

    try {
      const response = await uploadImage(file, 'logo')
      updateTheme('logo_image', response.data.path)
      setNotice('Logo diunggah ke formulir. Klik simpan untuk menerapkan.')
      if (form.theme.logo_image && form.theme.logo_image !== settingsApi.data?.data?.theme?.logo_image) {
        removeMedia(form.theme.logo_image)
      }
    } catch (requestError) {
      setFormError(requestError)
    } finally {
      setLogoBusy(false)
    }
  }

  const handleLogo2File = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setLogo2Busy(true)
    setFormError(null)

    try {
      const response = await uploadImage(file, 'logo')
      updateTheme('logo_image_2', response.data.path)
      updateTheme('logo_dual', true)
      setNotice('Logo kedua diunggah ke formulir. Klik simpan untuk menerapkan.')
      if (form.theme.logo_image_2 && form.theme.logo_image_2 !== settingsApi.data?.data?.theme?.logo_image_2) {
        removeMedia(form.theme.logo_image_2)
      }
    } catch (requestError) {
      setFormError(requestError)
    } finally {
      setLogo2Busy(false)
    }
  }

  const removeLogo2 = () => {
    setForm((previous) => ({
      ...previous,
      theme: { ...previous.theme, logo_image_2: '', logo_dual: false },
    }))
    setNotice('Logo kedua dihapus dari formulir. Klik simpan untuk menerapkan.')
  }

  const handleHeroFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setHeroBusy(true)
    setHeroNotice(null)
    setHeroError(null)

    try {
      const response = await uploadImage(file, 'hero')
      updateContent('hero_image', response.data.path)
      setHeroNotice('Foto latar diunggah ke formulir. Klik simpan untuk menerapkan.')
      if (form.content.hero_image && form.content.hero_image !== settingsApi.data?.data?.content?.hero_image) {
        removeMedia(form.content.hero_image)
      }
    } catch (requestError) {
      setHeroError(requestError)
    } finally {
      setHeroBusy(false)
    }
  }

  const handleVideoFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setVideoBusy(true)
    setVideoNotice(null)
    setVideoError(null)

    try {
      const response = await uploadVideo(file)
      updateContent('video_path', response.data.path)
      setVideoNotice('Video diunggah. Klik simpan pengaturan untuk menampilkannya.')
    } catch (requestError) {
      setVideoError(requestError)
    } finally {
      setVideoBusy(false)
    }
  }

  if (settingsApi.error) {
    return (
      <div className="py-8">
        <ErrorNote error={settingsApi.error} onRetry={settingsApi.reload} />
      </div>
    )
  }

  if (settingsApi.loading && !form) {
    return <Loading lines={8} />
  }

  if (!form) return null

  return (
    <section>
      <header className="border-b border-line pb-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">
              Pengaturan situs
            </h1>
            <p className="mt-1 max-w-[62ch] text-sm text-ink-2">
              Ubah warna, font, ikon logo, identitas, dan konten beranda. Perubahan diterapkan ke
              seluruh portal setelah disimpan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={resetDefaults} className="btn btn-secondary !px-4 !py-2 text-xs">
              <RotateCcw size={14} strokeWidth={2} />
              Bawaan
            </button>
            <button
              type="submit"
              form="pengaturan-situs"
              className="btn btn-primary !px-4 !py-2 text-xs"
              disabled={saving}
            >
              <Save size={14} strokeWidth={2} />
              {saving ? 'Menyimpan…' : 'Simpan'}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Bagian pengaturan">
          {tabs.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.value}
                type="button"
                role="tab"
                aria-selected={tab === item.value}
                onClick={() => setTab(item.value)}
                className={`inline-flex items-center gap-2 border px-4 py-2 text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                  tab === item.value
                    ? 'border-ink bg-ink text-paper'
                    : 'border-line bg-paper-2 text-ink-2 hover:border-ink hover:text-ink'
                }`}
              >
                <Icon size={14} strokeWidth={1.9} />
                {item.label}
              </button>
            )
          })}
        </div>
      </header>

      {notice ? (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-4 border-l-2 border-forest bg-paper-2 px-4 py-3 text-sm text-ink-2"
        >
          <span className="flex items-start gap-2">
            <Check size={16} strokeWidth={2} className="mt-0.5 shrink-0" />
            {notice}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="text-xs text-ink-3 hover:text-ink">
            Tutup
          </button>
        </div>
      ) : null}

      {formError ? (
        <div className="mt-4">
          <ErrorNote error={formError} />
        </div>
      ) : null}

      <form
        id="pengaturan-situs"
        onSubmit={save}
        className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]"
      >
        <div className="space-y-4">
          {tab === 'tampilan' ? (
            <>
              <section className="border border-line bg-paper-2 p-5">
                <div className="flex items-center gap-2">
                  <Palette size={17} strokeWidth={1.9} className="text-forest" />
                  <h2 className="font-serif text-xl leading-tight">Preset tampilan</h2>
                </div>
                <p className="mt-2 max-w-[58ch] text-xs leading-relaxed text-ink-3">
                  Pilih titik awal, lalu sesuaikan warna, font, dan ikon di bawah. Font dan logo
                  yang sedang dipakai tidak ikut berubah.
                </p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className="border border-line p-3 text-left transition-colors hover:border-ink hover:bg-paper"
                    >
                      <span className="flex h-6 overflow-hidden border border-black/10">
                        {[preset.theme.paper, preset.theme.forest, preset.theme.signal, preset.theme.mint].map(
                          (color) => (
                            <span key={color} className="flex-1" style={{ background: color }} />
                          ),
                        )}
                      </span>
                      <span className="mt-2 block text-xs font-semibold">{preset.name}</span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-ink-3">{preset.note}</span>
                    </button>
                  ))}
                </div>
              </section>

              <section className="border border-line bg-paper-2 p-5">
                <div className="flex items-center gap-2">
                  <Palette size={17} strokeWidth={1.9} className="text-forest" />
                  <h2 className="font-serif text-xl leading-tight">Palet warna</h2>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {colors.map((color) => (
                    <div key={color.key}>
                      <span className="field-label">{color.label}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={form.theme[color.key]}
                          onChange={(event) => updateTheme(color.key, event.target.value)}
                          aria-label={`Pilih ${color.label}`}
                          className="h-10 w-12 shrink-0 cursor-pointer border border-line bg-white p-1"
                        />
                        <input
                          type="text"
                          value={form.theme[color.key]}
                          onChange={(event) => updateTheme(color.key, event.target.value)}
                          maxLength={7}
                          className="field font-mono uppercase"
                          aria-label={`Kode warna ${color.label}`}
                        />
                      </div>
                      <span className="mt-1 block text-[0.68rem] text-ink-3">{color.hint}</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="border border-line bg-paper-2 p-5">
                <div className="flex items-center gap-2">
                  <Type size={17} strokeWidth={1.9} className="text-forest" />
                  <h2 className="font-serif text-xl leading-tight">Font teks</h2>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="field-label">Font judul</span>
                    <select
                      value={form.theme.display_font}
                      onChange={(event) => {
                        updateTheme('display_font', event.target.value)
                        loadFont(displayFonts, event.target.value)
                      }}
                      className="field"
                    >
                      {displayFonts.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </select>
                    <span
                      className="mt-2 block text-lg leading-tight"
                      style={{ fontFamily: fontFamily(displayFonts, form.theme.display_font) }}
                    >
                      Judul yang hidup.
                    </span>
                  </label>

                  <label className="block">
                    <span className="field-label">Font isi</span>
                    <select
                      value={form.theme.body_font}
                      onChange={(event) => {
                        updateTheme('body_font', event.target.value)
                        loadFont(bodyFonts, event.target.value)
                      }}
                      className="field"
                    >
                      {bodyFonts.map((font) => (
                        <option key={font.value} value={font.value}>
                          {font.label}
                        </option>
                      ))}
                    </select>
                    <span
                      className="mt-2 block text-sm leading-relaxed text-ink-2"
                      style={{ fontFamily: fontFamily(bodyFonts, form.theme.body_font) }}
                    >
                      Teks isi yang mudah dibaca di semua halaman.
                    </span>
                  </label>
                </div>
              </section>

              <section className="border border-line bg-paper-2 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Upload size={17} strokeWidth={1.9} className="text-forest" />
                    <h2 className="font-serif text-xl leading-tight">Font unggahan</h2>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-ink-3">
                    {fonts.length} font
                  </span>
                </div>
                <p className="mt-2 max-w-[58ch] text-xs leading-relaxed text-ink-3">
                  Unduh berkas dari dafont.com atau sumber lain, lalu unggah di sini. Format TTF,
                  OTF, WOFF, dan WOFF2 didukung. Font langsung muncul di pilihan judul dan isi.
                </p>

                <div className="mt-4 grid gap-3 border border-line bg-paper p-4 sm:grid-cols-[minmax(0,1fr)_9rem_auto] sm:items-end">
                  <label className="block">
                    <span className="field-label">Nama font (opsional)</span>
                    <input
                      type="text"
                      value={fontName}
                      onChange={(event) => setFontName(event.target.value)}
                      placeholder="Contoh: Bebas Neue"
                      maxLength={60}
                      className="field"
                    />
                  </label>
                  <label className="block">
                    <span className="field-label">Dipakai untuk</span>
                    <select
                      value={fontKind}
                      onChange={(event) => setFontKind(event.target.value)}
                      className="field"
                    >
                      <option value="display">Judul</option>
                      <option value="body">Isi</option>
                      <option value="both">Judul & isi</option>
                    </select>
                  </label>
                  <div>
                    <input
                      ref={fontFileRef}
                      type="file"
                      accept=".ttf,.otf,.woff,.woff2"
                      onChange={handleFontFile}
                      className="sr-only"
                    />
                    <button
                      type="button"
                      onClick={() => fontFileRef.current?.click()}
                      disabled={fontBusy}
                      className="btn btn-primary w-full !px-4 !py-3 text-[10px]"
                    >
                      <Upload size={14} strokeWidth={2} />
                      {fontBusy ? 'Mengunggah…' : 'Unggah font'}
                    </button>
                  </div>
                </div>

                {fontNotice ? (
                  <p className="mt-3 text-xs text-forest">{fontNotice}</p>
                ) : null}
                {fontError ? (
                  <p className="mt-3 text-xs text-danger">{fontError.message}</p>
                ) : null}

                {fonts.length > 0 ? (
                  <ul className="mt-4 border-t border-line">
                    {fonts.map((font) => (
                      <li
                        key={font.id}
                        className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold">{font.name}</p>
                          <p className="mt-0.5 text-[10px] uppercase tracking-[0.1em] text-ink-3">
                            {font.kind === 'both' ? 'Judul & isi' : font.kind === 'display' ? 'Judul' : 'Isi'}
                          </p>
                          <p
                            className="mt-1 text-lg leading-tight text-ink-2"
                            style={{ fontFamily: `"${font.family}", serif` }}
                          >
                            Aksara yang tumbuh.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteFont(font)}
                          disabled={fontBusy}
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3 transition-colors hover:text-danger"
                        >
                          <Trash2 size={13} strokeWidth={1.8} />
                          Hapus
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 border-t border-line pt-3 text-xs text-ink-3">
                    Belum ada font unggahan. Font bawaan tetap tersedia di daftar di atas.
                  </p>
                )}
              </section>

              <section className="border border-line bg-paper-2 p-5">
                <div className="flex items-center gap-2">
                  <Sparkles size={17} strokeWidth={1.9} className="text-forest" />
                  <h2 className="font-serif text-xl leading-tight">Ikon & monogram</h2>
                </div>
                <div className="mt-4 flex flex-wrap items-end gap-5">
                  <label className="block">
                    <span className="field-label">Bentuk logo</span>
                    <select
                      value={form.theme.logo_icon}
                      onChange={(event) => updateTheme('logo_icon', event.target.value)}
                      className="field min-w-[12rem]"
                    >
                      {LOGO_ICONS.map((icon) => (
                        <option key={icon.value} value={icon.value}>
                          {icon.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block">
                    <span className="field-label">Huruf monogram</span>
                    <input
                      type="text"
                      value={form.theme.logo_letter}
                      onChange={(event) => updateTheme('logo_letter', event.target.value)}
                      maxLength={2}
                      className="field w-24 text-center font-serif text-xl"
                    />
                  </label>
                  <div className="flex items-center gap-3 border border-line bg-paper px-4 py-3">
                    <SiteLogo theme={form.theme} size="xl" />
                    <div>
                      <p className="text-sm font-bold">{form.identity.short || 'Aksara'}</p>
                      <p className="text-[10px] text-ink-3">Pratinjau logo</p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-line pt-4">
                  <SiteLogo theme={form.theme} size="lg" />
                  <div className="min-w-0 flex-1">
                    <p className="field-label">Berkas logo atau monogram</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 border border-line-strong bg-paper px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-2 transition-colors hover:border-ink hover:text-ink">
                        <ImageUp size={14} strokeWidth={1.8} />
                        {logoBusy ? 'Mengunggah…' : form.theme.logo_image ? 'Ganti gambar' : 'Unggah gambar'}
                        <input
                          id="logo-primary"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={handleLogoFile}
                          disabled={logoBusy}
                          className="sr-only"
                        />
                      </label>
                      {form.theme.logo_image ? (
                        <button
                          type="button"
                          onClick={() => updateTheme('logo_image', '')}
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3 transition-colors hover:text-danger"
                        >
                          <Trash2 size={13} strokeWidth={1.8} />
                          Hapus gambar
                        </button>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-[0.7rem] leading-relaxed text-ink-3">
                      PNG atau SVG transparan, maksimal 8 MB. Gambar menimpa bentuk ikon dan huruf,
                      serta dipakai sebagai favicon.
                    </p>
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-line pt-4">
                  <SiteLogo
                    theme={{ ...form.theme, logo_dual: Boolean(form.theme.logo_image_2) }}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="field-label">Logo kedua (opsional)</p>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex cursor-pointer items-center gap-2 border border-line-strong bg-paper px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-2 transition-colors hover:border-ink hover:text-ink">
                        <ImageUp size={14} strokeWidth={1.8} />
                        {logo2Busy
                          ? 'Mengunggah…'
                          : form.theme.logo_image_2
                            ? 'Ganti logo kedua'
                            : 'Unggah logo kedua'}
                        <input
                          id="logo-secondary"
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={handleLogo2File}
                          disabled={logo2Busy}
                          className="sr-only"
                        />
                      </label>
                      {form.theme.logo_image_2 ? (
                        <button
                          type="button"
                          onClick={removeLogo2}
                          className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3 transition-colors hover:text-danger"
                        >
                          <Trash2 size={13} strokeWidth={1.8} />
                          Hapus logo kedua
                        </button>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-[0.7rem] leading-relaxed text-ink-3">
                      Unggah logo kedua untuk tampil berdampingan dengan logo utama di header,
                      footer, dan halaman masuk.
                    </p>
                  </div>
                </div>

                <label className="mt-4 flex items-start gap-3 border border-line bg-paper p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.theme.logo_dual)}
                    disabled={!form.theme.logo_image_2}
                    onChange={(event) => updateTheme('logo_dual', event.target.checked)}
                    className="checkbox mt-0.5"
                  />
                  <span>
                    Tampilkan dua logo
                    <span className="mt-0.5 block text-xs text-ink-3">
                      {form.theme.logo_image_2
                        ? 'Matikan untuk kembali memakai satu logo utama saja.'
                        : 'Unggah logo kedua terlebih dahulu untuk mengaktifkan pilihan ini.'}
                    </span>
                  </span>
                </label>

                <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="field-label">Transparansi logo utama</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={Number(form.theme.logo_opacity ?? 100)}
                        onChange={(event) => updateTheme('logo_opacity', Number(event.target.value))}
                        className="w-full accent-forest"
                      />
                      <span className="w-12 text-right text-xs text-ink-3">
                        {Number(form.theme.logo_opacity ?? 100)}%
                      </span>
                    </div>
                    <span className="mt-1 block text-[0.7rem] text-ink-3">
                      Geser ke kiri agar logo lebih tembus pandang.
                    </span>
                  </label>

                  <label className={`block ${form.theme.logo_image_2 ? '' : 'opacity-50'}`}>
                    <span className="field-label">Transparansi logo kedua</span>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={Number(form.theme.logo_opacity_2 ?? 100)}
                        onChange={(event) =>
                          updateTheme('logo_opacity_2', Number(event.target.value))
                        }
                        disabled={!form.theme.logo_image_2}
                        className="w-full accent-forest"
                      />
                      <span className="w-12 text-right text-xs text-ink-3">
                        {Number(form.theme.logo_opacity_2 ?? 100)}%
                      </span>
                    </div>
                    <span className="mt-1 block text-[0.7rem] text-ink-3">
                      Hanya berlaku saat logo kedua dipakai.
                    </span>
                  </label>
                </div>

                <p className="mt-3 text-xs text-ink-3">
                  Tanpa berkas, huruf monogram dipakai untuk favicon browser.
                </p>
              </section>
            </>
          ) : null}

          {tab === 'navbar' ? (
            <>
              <section className="border border-line bg-paper-2 p-5">
                <div className="flex items-center gap-2">
                  <AlignJustify size={17} strokeWidth={1.9} className="text-forest" />
                  <h2 className="font-serif text-xl leading-tight">Perilaku navbar</h2>
                </div>
                <p className="mt-1 max-w-[58ch] text-sm text-ink-2">
                  Atur cara navigasi utama tampil saat halaman digulir. Perubahan langsung terasa
                  setelah disimpan.
                </p>

                <div className="mt-4 space-y-3">
                  <label className="flex items-start gap-3 border border-line bg-paper p-3 text-sm">
                    <input
                      type="checkbox"
                      checked={Boolean(form.content.navbar_autohide)}
                      onChange={(event) => updateContent('navbar_autohide', event.target.checked)}
                      className="checkbox mt-0.5"
                    />
                    <span>
                      Sembunyikan saat digulir ke bawah
                      <span className="mt-0.5 block text-xs text-ink-3">
                        Navbar muncul lagi begitu pengunjung menggulir ke atas. Menu seluler yang
                        terbuka tidak ikut disembunyikan.
                      </span>
                    </span>
                  </label>

                  <label className="flex items-start gap-3 border border-line bg-paper p-3 text-sm">
                    <input
                      type="checkbox"
                      checked={Boolean(form.content.navbar_show_login)}
                      onChange={(event) => updateContent('navbar_show_login', event.target.checked)}
                      className="checkbox mt-0.5"
                    />
                    <span>
                      Tampilkan tautan masuk dan dasbor
                      <span className="mt-0.5 block text-xs text-ink-3">
                        Berganti otomatis menjadi tautan dasbor sesuai peran pengguna.
                      </span>
                    </span>
                  </label>
                </div>

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <TextField
                    label="Label tombol kanan"
                    value={form.content.navbar_cta_label}
                    onChange={(value) => updateContent('navbar_cta_label', value)}
                    hint="Kosongkan untuk menyembunyikan tombol."
                  />
                  <TextField
                    label="Tautan tombol kanan"
                    value={form.content.navbar_cta_url}
                    onChange={(value) => updateContent('navbar_cta_url', value)}
                    hint="Path seperti /aspirasi atau alamat lengkap."
                  />
                </div>
              </section>

              <section className="border border-line bg-paper-2 p-5">
                <div className="flex items-center gap-2">
                  <Waves size={17} strokeWidth={1.9} className="text-forest" />
                  <h2 className="font-serif text-xl leading-tight">Parallax gulir</h2>
                </div>
                <p className="mt-1 max-w-[58ch] text-sm text-ink-2">
                  Lapisan dekoratif bergerak lebih lambat dari halaman sehingga gulir terasa
                  berlapis. Animasi dimatikan otomatis bila pengunjung memilih gerak minimal.
                </p>

                <label className="mt-4 flex items-start gap-3 border border-line bg-paper p-3 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.content.parallax_enabled)}
                    onChange={(event) => updateContent('parallax_enabled', event.target.checked)}
                    className="checkbox mt-0.5"
                  />
                  <span>
                    Aktifkan parallax
                    <span className="mt-0.5 block text-xs text-ink-3">
                      Berlaku pada kisi hero, panel ajakan, dan tulisan besar di footer.
                    </span>
                  </span>
                </label>

                <label className="mt-4 block">
                  <span className="field-label">Kekuatan geser · {form.content.parallax_strength ?? 0}</span>
                  <input
                    type="range"
                    min="0"
                    max="40"
                    step="1"
                    value={Number(form.content.parallax_strength) || 0}
                    onChange={(event) => updateContent('parallax_strength', Number(event.target.value))}
                    disabled={!form.content.parallax_enabled}
                    className="w-full accent-[var(--forest)]"
                  />
                  <span className="mt-1 flex justify-between text-[0.7rem] text-ink-3">
                    <span>Tenang</span>
                    <span>Terasa</span>
                  </span>
                </label>
              </section>
            </>
          ) : null}

          {tab === 'identitas' ? (
            <section className="border border-line bg-paper-2 p-5">
              <h2 className="font-serif text-xl leading-tight">Identitas organisasi</h2>
              <p className="mt-1 text-sm text-ink-2">
                Dipakai di header, footer, halaman profil, dan judul tab browser.
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <TextField label="Nama lengkap" value={form.identity.name} onChange={(value) => updateIdentity('name', value)} required />
                <TextField label="Nama pendek" value={form.identity.short} onChange={(value) => updateIdentity('short', value)} required hint="Tampil di logo header." />
                <TextField label="Sekolah" value={form.identity.school} onChange={(value) => updateIdentity('school', value)} required />
                <TextField label="Periode" value={form.identity.period} onChange={(value) => updateIdentity('period', value)} required />
                <TextField label="Tahun berdiri" type="number" value={form.identity.founded} onChange={(value) => updateIdentity('founded', value)} />
                <TextField label="Telepon" value={form.identity.phone} onChange={(value) => updateIdentity('phone', value)} />
                <TextField label="Surel" type="email" value={form.identity.email} onChange={(value) => updateIdentity('email', value)} required />
                <TextField label="Instagram" value={form.identity.instagram} onChange={(value) => updateIdentity('instagram', value)} />
                <TextField label="Tagline" value={form.identity.tagline} onChange={(value) => updateIdentity('tagline', value)} wide />
                <TextField label="Alamat" value={form.identity.address} onChange={(value) => updateIdentity('address', value)} wide />
              </div>
            </section>
          ) : null}

          {tab === 'konten' ? (
            <>
              <section className="border border-line bg-paper-2 p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl bg-forest-soft text-forest">
                    <ImageUp size={19} strokeWidth={2} />
                  </span>
                  <div>
                    <h2 className="font-serif text-xl leading-tight">Foto latar beranda</h2>
                    <p className="mt-0.5 max-w-[58ch] text-sm text-ink-2">
                      Foto ini tampil penuh sebagai latar bagian pembuka beranda, di belakang judul
                      dan tombol. Tanpa foto, latar gradien bawaan yang dipakai.
                    </p>
                  </div>
                </div>

                {form.content.hero_image ? (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-night">
                    <img
                      src={mediaUrl(form.content.hero_image)}
                      alt="Pratinjau foto latar beranda"
                      className="h-48 w-full object-cover"
                    />
                  </div>
                ) : null}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="home-hero-image"
                    className={`btn btn-secondary cursor-pointer text-xs ${
                      heroBusy ? 'pointer-events-none opacity-60' : ''
                    }`}
                  >
                    <ImageUp size={14} strokeWidth={2} />
                    {heroBusy
                      ? 'Mengunggah…'
                      : form.content.hero_image
                        ? 'Ganti foto'
                        : 'Unggah foto'}
                  </label>
                  <input
                    id="home-hero-image"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleHeroFile}
                    disabled={heroBusy}
                    className="sr-only"
                  />
                  {form.content.hero_image ? (
                    <button
                      type="button"
                      onClick={() => {
                        updateContent('hero_image', '')
                        setHeroNotice(null)
                      }}
                      className="text-xs font-bold text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                    >
                      Hapus foto
                    </button>
                  ) : null}
                </div>
                <p className="mt-2 text-[0.72rem] text-ink-3">
                  {form.content.hero_image
                    ? `Berkas aktif: ${String(form.content.hero_image).split('/').pop()}`
                    : 'Belum ada foto latar diunggah.'}
                </p>
                <p className="mt-1 text-[0.7rem] text-ink-3">
                  JPG, PNG, atau WebP. Maksimal 8 MB. Gunakan foto lanskap beresolusi tinggi agar
                  seluruh layar terisi rapi.
                </p>
                {heroNotice ? (
                  <p className="mt-2 text-xs font-bold text-forest">{heroNotice}</p>
                ) : null}
                {heroError ? <ErrorNote error={heroError} /> : null}
              </section>

              <section className="border border-line bg-paper-2 p-5">
                <h2 className="font-serif text-xl leading-tight">Konten beranda</h2>
                <p className="mt-1 text-sm text-ink-2">
                  Gunakan <code className="bg-paper-3 px-1">{'{period}'}</code>,{' '}
                  <code className="bg-paper-3 px-1">{'{school}'}</code>, atau{' '}
                  <code className="bg-paper-3 px-1">{'{name}'}</code> agar otomatis mengikuti
                  identitas.
                </p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <TextField label="Label kecil di atas judul" value={form.content.hero_eyebrow} onChange={(value) => updateContent('hero_eyebrow', value)} wide />
                  <TextField label="Judul utama" value={form.content.hero_title} onChange={(value) => updateContent('hero_title', value)} required />
                  <TextField label="Kalimat aksen" value={form.content.hero_accent} onChange={(value) => updateContent('hero_accent', value)} required hint="Tampil miring dengan warna aksen." />
                  <label className="block md:col-span-2">
                    <span className="field-label">Deskripsi beranda</span>
                    <textarea
                      value={form.content.hero_description}
                      onChange={(event) => updateContent('hero_description', event.target.value)}
                      rows={3}
                      className="field resize-y"
                    />
                  </label>
                  <label className="block md:col-span-2">
                    <span className="field-label">Catatan footer</span>
                    <textarea
                      value={form.content.footer_note}
                      onChange={(event) => updateContent('footer_note', event.target.value)}
                      rows={2}
                      className="field resize-y"
                    />
                  </label>
                </div>
              </section>

              <section className="border border-line bg-paper-2 p-5">
                <h2 className="font-serif text-xl leading-tight">Pengumuman</h2>
                <p className="mt-1 text-sm text-ink-2">
                  Tampilkan bilah pengumuman tipis di atas header seluruh halaman publik.
                </p>
                <label className="mt-4 flex items-start gap-3 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.content.announcement_enabled)}
                    onChange={(event) => updateContent('announcement_enabled', event.target.checked)}
                    className="checkbox mt-1"
                  />
                  <span>
                    Aktifkan bilah pengumuman
                    <span className="mt-0.5 block text-xs text-ink-3">
                      Cocok untuk info pendaftaran, jadwal ujian, atau kegiatan mendesak.
                    </span>
                  </span>
                </label>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <TextField label="Teks pengumuman" value={form.content.announcement_text} onChange={(value) => updateContent('announcement_text', value)} wide />
                  <TextField label="Tautan (opsional)" value={form.content.announcement_url} onChange={(value) => updateContent('announcement_url', value)} wide hint="Boleh alamat lengkap atau path seperti /agenda." />
                </div>
              </section>
            </>
          ) : null}

          {tab === 'video' ? (
            <section className="border border-line bg-paper-2 p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-forest-soft text-forest">
                  <Video size={19} strokeWidth={2} />
                </span>
                <div>
                  <h2 className="font-serif text-xl leading-tight">Video beranda</h2>
                  <p className="mt-0.5 text-sm text-ink-2">
                    Tayangan yang muncul paling bawah di halaman beranda, tepat di atas footer.
                    Bagian ini hanya tampil bila tautan YouTube valid atau ada berkas video
                    diunggah.
                  </p>
                </div>
              </div>

              <label className="mt-5 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  checked={Boolean(form.content.video_enabled)}
                  onChange={(event) => updateContent('video_enabled', event.target.checked)}
                  className="checkbox mt-1"
                />
                <span>
                  Tampilkan bagian video
                  <span className="mt-0.5 block text-xs text-ink-3">
                    Bisa dimatikan kapan saja tanpa menghapus tautan atau berkas yang sudah
                    diunggah.
                  </span>
                </span>
              </label>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <TextField
                  label="Judul tayangan"
                  value={form.content.video_title}
                  onChange={(value) => updateContent('video_title', value)}
                  wide
                />
                <TextField
                  label="Tautan YouTube"
                  value={form.content.video_youtube_url}
                  onChange={(value) => updateContent('video_youtube_url', value)}
                  wide
                  hint="Contoh: https://youtu.be/xxxxxxxxxxx atau https://www.youtube.com/watch?v=xxxxxxxxxxx. Tautan YouTube diprioritaskan bila diisi."
                />
                <label className="block md:col-span-2">
                  <span className="field-label">Deskripsi tayangan</span>
                  <textarea
                    value={form.content.video_description ?? ''}
                    onChange={(event) => updateContent('video_description', event.target.value)}
                    rows={2}
                    className="field resize-y"
                  />
                </label>
              </div>

              <div className="mt-5 rounded-2xl border border-dashed border-line-strong bg-paper px-4 py-4">
                <input
                  ref={videoFileRef}
                  id="home-video"
                  type="file"
                  accept="video/mp4,video/webm,video/ogg,video/quicktime"
                  onChange={handleVideoFile}
                  className="sr-only"
                />
                <div className="flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="home-video"
                    className={`btn btn-secondary cursor-pointer text-xs ${
                      videoBusy ? 'pointer-events-none opacity-60' : ''
                    }`}
                  >
                    <Upload size={14} strokeWidth={2} />
                    {videoBusy ? 'Mengunggah…' : form.content.video_path ? 'Ganti video' : 'Unggah video'}
                  </label>
                  {form.content.video_path ? (
                    <button
                      type="button"
                      onClick={() => updateContent('video_path', '')}
                      className="text-xs font-bold text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                    >
                      Hapus video
                    </button>
                  ) : null}
                </div>
                <p className="mt-2 text-[0.72rem] text-ink-3">
                  {form.content.video_path
                    ? `Berkas aktif: ${String(form.content.video_path).split('/').pop()}`
                    : 'Belum ada berkas video diunggah.'}
                </p>
                <p className="mt-1 text-[0.7rem] text-ink-3">
                  MP4, WebM, OGG, atau MOV. Maksimal 32 MB. Gunakan YouTube untuk video panjang.
                </p>
                {videoNotice ? (
                  <p className="mt-2 text-xs font-bold text-forest">{videoNotice}</p>
                ) : null}
                {videoError ? <ErrorNote error={videoError} /> : null}
              </div>
            </section>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-3 border border-line bg-paper-2 p-4">
            <button type="button" onClick={resetDefaults} className="btn btn-secondary">
              <RotateCcw size={15} strokeWidth={2} />
              Muat bawaan
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              <Save size={15} strokeWidth={2} />
              {saving ? 'Menyimpan…' : 'Simpan pengaturan'}
            </button>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-3">
            Pratinjau langsung
          </p>
          <PreviewCard form={form} displayFonts={displayFonts} bodyFonts={bodyFonts} />
        </aside>
      </form>
    </section>
  )
}
