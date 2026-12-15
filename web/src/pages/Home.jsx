import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Compass,
  Film,
  FolderKanban,
  MapPin,
  Megaphone,
  MessageSquare,
  Network,
  Play,
  Quote,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import { mediaUrl } from '../lib/api'
import { useApi } from '../lib/useApi'
import {
  formatDay,
  formatMonth,
  formatShortMonth,
  formatTime,
  monthGrid,
  statusLabels,
  toDateKey,
} from '../lib/format'
import { CountUp, ErrorNote, Loading, SectionHead } from '../components/ui'
import MemberPortrait from '../components/MemberPortrait'
import { divisionIcon } from '../lib/divisions'
import { interpolate, useSiteSettings } from '../lib/siteSettings'

const quickLinks = [
  {
    to: '/profil',
    label: 'Profil kabinet',
    description: 'Arah, visi, dan cara kerja',
    icon: Compass,
  },
  {
    to: '/program',
    label: 'Program kerja',
    description: 'Yang berjalan dan selesai',
    icon: Target,
  },
  {
    to: '/agenda',
    label: 'Agenda',
    description: 'Jadwal rapat dan kegiatan',
    icon: CalendarDays,
  },
  {
    to: '/aspirasi',
    label: 'Kotak aspirasi',
    description: 'Kirim usulan, dapat jawaban',
    icon: MessageSquare,
  },
]

const marqueeItems = [
  'Bergerak terukur',
  'Program tercatat',
  'Agenda dijaga',
  'Aspirasi dijawab',
  'Kepengurusan terbuka',
]

const statTones = [
  'bg-gradient-to-br from-forest to-forest-2',
  'bg-gradient-to-br from-mint-strong to-forest',
  'bg-gradient-to-br from-signal to-signal-ink',
  'bg-gradient-to-br from-forest-2 to-night',
]

const programTones = [
  'from-forest via-forest-2 to-night',
  'from-forest-2 via-forest to-night',
  'from-mint-strong via-forest to-forest-2',
]

const divisionTones = [
  'from-forest via-forest-2 to-night',
  'from-forest-2 via-forest to-night',
  'from-mint-strong via-forest to-night',
  'from-forest via-night to-night-2',
]

function delay(index, step = 80) {
  return { '--reveal-delay': `${index * step}ms` }
}

function youtubeEmbedUrl(url) {
  if (!url) return null

  const normalized = /^https?:\/\//i.test(url) ? url : `https://${url}`

  try {
    const parsed = new URL(normalized)
    const host = parsed.hostname.replace(/^www\./i, '').toLowerCase()
    let id = null

    if (host === 'youtu.be') {
      id = parsed.pathname.split('/').filter(Boolean)[0]
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const parts = parsed.pathname.split('/').filter(Boolean)
      if (['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
        id = parts[1]
      } else {
        id = parsed.searchParams.get('v')
      }
    }

    return id && /^[\w-]{6,}$/.test(id)
      ? `https://www.youtube-nocookie.com/embed/${id}`
      : null
  } catch {
    return null
  }
}

function StatValue({ value }) {
  if (typeof value === 'number') {
    return (
      <CountUp
        value={value}
        className="display text-[clamp(1.7rem,3vw,2.35rem)] font-extrabold leading-none text-ink"
      />
    )
  }

  return (
    <span className="num display text-[clamp(1.7rem,3vw,2.35rem)] font-extrabold leading-none text-ink">
      {value ?? '…'}
    </span>
  )
}

function MiniCalendar({ events, tone = 'dark' }) {
  const dark = tone === 'dark'
  const today = new Date()
  const cells = monthGrid(today)
  const eventDays = new Set(events.map((event) => toDateKey(event.starts_at)))
  const todayKey = toDateKey(today)

  return (
    <div
      data-slot="mini-calendar"
      data-tone={tone}
      className={`rounded-2xl border p-4 ${
        dark ? 'border-white/12 bg-white/[0.06]' : 'border-line bg-paper'
      }`}
    >
      <div
        className={`flex items-center justify-between text-[9px] font-extrabold uppercase tracking-[0.16em] ${
          dark ? 'text-paper/50' : 'text-ink-3'
        }`}
      >
        <span>{formatMonth(today)}</span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-signal" />
          agenda
        </span>
      </div>
      <div
        className={`mt-3 grid grid-cols-7 gap-y-1 text-center text-[10px] ${
          dark ? 'text-paper/35' : 'text-ink-3'
        }`}
      >
        {['S', 'S', 'R', 'K', 'J', 'S', 'M'].map((day, index) => (
          <span key={`${day}-${index}`}>{day}</span>
        ))}
        {cells.map((cell, index) => {
          if (!cell) return <span key={`empty-${index}`} />

          const key = toDateKey(cell)
          const hasEvent = eventDays.has(key)
          const isToday = key === todayKey

          return (
            <span
              key={key}
              className={`mx-auto flex h-6 w-6 items-center justify-center rounded-full ${
                hasEvent
                  ? 'bg-signal font-extrabold text-white'
                  : isToday
                    ? dark
                      ? 'border border-white/50 text-paper'
                      : 'border border-forest font-bold text-forest'
                    : dark
                      ? 'text-paper/60'
                      : 'text-ink-2'
              }`}
            >
              {cell.getDate()}
            </span>
          )
        })}
      </div>
    </div>
  )
}

function ProgramCard({ program, index }) {
  const Icon = divisionIcon(program.division?.slug)

  return (
    <Link
      to="/program"
      className="group reveal relative flex flex-col overflow-hidden rounded-[1.75rem] border border-line bg-paper-2 shadow-card hover-lift"
      style={delay(index)}
    >
      <div
        className={`relative h-36 overflow-hidden bg-gradient-to-br ${programTones[index % programTones.length]}`}
      >
        <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-40" />
        <span
          aria-hidden="true"
          className="display pointer-events-none absolute -bottom-9 -right-1 text-[7rem] font-extrabold leading-none text-white/[0.13] transition-transform duration-500 group-hover:translate-y-1 group-hover:-translate-x-1"
        >
          {String(index + 1).padStart(2, '0')}
        </span>

        <div className="relative flex items-start justify-between p-5">
          <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/20 bg-white/15 text-white backdrop-blur-sm">
            <Icon size={20} strokeWidth={1.9} />
          </span>
          <span className="rounded-full border border-white/20 bg-white/15 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
            {statusLabels[program.status] || program.status}
          </span>
        </div>

        <p className="relative px-5 text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-white/65">
          {program.division?.short_name || 'Lintas divisi'}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[1.2rem] font-extrabold leading-tight transition-colors group-hover:text-forest">
          {program.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-2">
          {program.summary || program.description}
        </p>

        <div className="mt-auto pt-5">
          <div className="flex items-baseline justify-between text-[9px] font-extrabold uppercase tracking-[0.1em] text-ink-3">
            <span>Capaian</span>
            <span className="num text-forest">{program.progress}%</span>
          </div>
          <span className="mt-2 block h-2 w-full overflow-hidden rounded-full bg-paper-3">
            <span
              className="block h-full rounded-full bg-gradient-to-r from-forest to-mint-strong"
              style={{ width: `${program.progress}%` }}
            />
          </span>

          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-3">
              Lihat program
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-forest-soft text-forest transition-colors group-hover:bg-forest group-hover:text-white">
              <ArrowUpRight size={14} strokeWidth={2.2} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  )
}

function DivisionCard({ division, index }) {
  const Icon = divisionIcon(division.slug)

  return (
    <Link
      to={`/divisi/${division.slug}`}
      className={`group reveal leaf-card relative flex min-h-[16.5rem] flex-col overflow-hidden bg-gradient-to-br p-6 text-white shadow-card hover-lift ${
        divisionTones[index % divisionTones.length]
      }`}
      style={delay(index)}
    >
      <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-20" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-14 -right-12 h-40 w-40 rounded-full bg-white/10 blur-2xl transition-transform duration-500 group-hover:scale-110"
      />

      <div className="relative flex items-start justify-between">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur-sm">
          <Icon size={20} strokeWidth={1.9} />
        </span>
        <span className="num text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/50">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>

      <h3 className="relative mt-6 text-[1.15rem] font-extrabold leading-tight text-white">
        {division.name}
      </h3>
      <p className="relative mt-1.5 text-[11px] leading-snug text-white/65">
        {division.coordinator?.name || 'Koordinator belum ditetapkan'}
      </p>

      <div className="relative mt-auto flex items-center justify-between gap-2 pt-5">
        <span className="flex flex-wrap gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-white/75">
          <span className="rounded-full bg-white/12 px-2.5 py-1">{division.members_count} orang</span>
          <span className="rounded-full bg-white/12 px-2.5 py-1">{division.programs_count} program</span>
        </span>
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/15 transition-colors group-hover:bg-signal">
          <ArrowUpRight size={14} strokeWidth={2.4} />
        </span>
      </div>
    </Link>
  )
}

function ShowcaseCard({ card, index }) {
  const isExternal = /^https?:\/\//i.test(card.link_url || '')

  const body = (
    <>
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-forest via-forest-2 to-night">
        {card.image_url ? (
          <img
            src={mediaUrl(card.image_url)}
            alt={card.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
          />
        ) : (
          <div className="grid h-full w-full place-items-center">
            <span
              aria-hidden="true"
              className="display select-none text-[6rem] font-extrabold leading-none text-white/15"
            >
              {(card.title || 'A').slice(0, 1)}
            </span>
          </div>
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-night/90 via-night/20 to-transparent"
        />
        <span className="absolute left-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-night/40 text-[10px] font-extrabold text-white backdrop-blur-sm">
          {String(index + 1).padStart(2, '0')}
        </span>
        {card.link_url ? (
          <span className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-sm transition-colors group-hover:bg-signal">
            <ArrowUpRight size={14} strokeWidth={2.4} />
          </span>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 p-4">
          {card.subtitle ? (
            <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-signal">
              {card.subtitle}
            </p>
          ) : null}
          <h3 className="mt-1 text-[1.1rem] font-extrabold leading-tight text-white">
            {card.title}
          </h3>
        </div>
      </div>

      {card.description ? (
        <p className="line-clamp-2 px-4 pb-1 pt-4 text-sm leading-relaxed text-ink-2">
          {card.description}
        </p>
      ) : null}

      {card.link_url ? (
        <span className="mt-auto flex items-center gap-1.5 px-4 pb-4 pt-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-forest">
          Buka sorotan
          <ArrowUpRight size={13} strokeWidth={2.4} />
        </span>
      ) : (
        <span className="mt-auto block px-4 pb-4 pt-3 text-[10px] font-extrabold uppercase tracking-[0.08em] text-ink-3">
          Arsip kabinet
        </span>
      )}
    </>
  )

  const className =
    'group reveal flex flex-col overflow-hidden rounded-[1.6rem] border border-line bg-paper-2 shadow-card hover-lift'

  if (card.link_url && isExternal) {
    return (
      <a
        href={card.link_url}
        target="_blank"
        rel="noreferrer"
        className={className}
        style={delay(index)}
      >
        {body}
      </a>
    )
  }

  if (card.link_url) {
    return (
      <Link to={card.link_url} className={className} style={delay(index)}>
        {body}
      </Link>
    )
  }

  return (
    <article className={className} style={delay(index)}>
      {body}
    </article>
  )
}

function VideoSection({ embedUrl, fileUrl, title, description }) {
  const heading = (title || 'Lihat kabinet dalam gerak.').trim()
  const words = heading.split(/\s+/)
  const accent = words.length > 1 ? words.pop() : ''
  const lead = words.join(' ')

  return (
    <section className="relative overflow-hidden border-t border-line bg-night py-16 text-paper md:py-24">
      <div aria-hidden="true" className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-10 h-64 w-64 rounded-full bg-mint-strong/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full bg-signal/20 blur-3xl"
      />

      <div className="wrap relative grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:items-center lg:gap-14">
        <div className="reveal">
          <p className="eyebrow eyebrow-light">
            <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-signal" />
            Tayangan
          </p>
          <h2 className="display mt-5 max-w-[16ch] text-[clamp(2.1rem,4vw,3.4rem)] text-paper">
            {lead ? `${lead} ` : ''}
            <span className="text-gradient">{accent}</span>
          </h2>
          <p className="mt-4 max-w-[46ch] text-sm leading-relaxed text-paper/65">
            {description ||
              'Rekam jejak kegiatan, rapat kerja, dan momen kebersamaan kabinet dalam satu tayangan.'}
          </p>

          <div className="mt-6 flex flex-wrap gap-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-paper/70">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
              <Film size={12} strokeWidth={2.2} className="text-signal" />
              {embedUrl ? 'YouTube' : 'Berkas video'}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5">
              <Play size={12} strokeWidth={2.2} className="text-signal" />
              Tayang di beranda
            </span>
          </div>
        </div>

        <div className="reveal reveal-right">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-black/50 p-2 shadow-lift md:p-3">
            <div className="relative aspect-video overflow-hidden rounded-[1.5rem] bg-night-2">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={title || 'Video kabinet'}
                  loading="lazy"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <video
                  src={fileUrl}
                  controls
                  preload="metadata"
                  className="h-full w-full object-contain"
                >
                  Browser ini belum mendukung pemutar video.
                </video>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const { data, loading, error, reload } = useApi('/overview')
  const { identity, content } = useSiteSettings()

  const organization = data?.organization
  const stats = data?.stats
  const programs = data?.featured_programs ?? []
  const core = data?.core_members ?? []
  const divisions = data?.divisions ?? []
  const events = data?.events ?? []
  const posts = data?.posts ?? []
  const showcaseCards = data?.showcase_cards ?? []
  const featuredPost = posts[0]

  const videoEmbed = youtubeEmbedUrl(content.video_youtube_url)
  const videoFile = content.video_path ? mediaUrl(content.video_path) : null
  const hasVideo = Boolean(content.video_enabled && (videoEmbed || videoFile))
  const heroImage = content.hero_image ? mediaUrl(content.hero_image) : null

  const coreMembers = core.filter((member) => member.tier !== 'pembina').slice(0, 3)
  const missions = organization?.missions ?? []

  const heroStats = [
    { label: 'Pengurus aktif', value: stats?.members, icon: Users },
    { label: 'Seksi bidang', value: stats?.divisions, icon: Network },
    { label: 'Program berjalan', value: stats?.running_programs, icon: FolderKanban },
    {
      label: 'Aspirasi dijawab',
      value: stats ? `${stats.aspirations_answered}/${stats.aspirations}` : '…',
      icon: MessageSquare,
    },
  ]

  return (
    <>
      <section className="mesh-hero relative overflow-hidden text-paper">
        {heroImage ? (
          <div aria-hidden="true" className="absolute inset-0">
            <img src={heroImage} alt="" className="h-full w-full object-cover object-center" />
            <div className="hero-photo-base absolute inset-0" />
            <div className="hero-photo-sweep absolute inset-0" />
            <div className="hero-photo-fade absolute inset-0" />
          </div>
        ) : null}
        <div
          data-parallax="0.3"
          className={`grid-lines pointer-events-none absolute inset-0 ${
            heroImage ? 'opacity-20' : 'opacity-50'
          }`}
        />
        {heroImage ? null : (
          <>
            <div
              aria-hidden="true"
              className="float pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-mint-strong/35 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="float-delayed pointer-events-none absolute right-[8%] top-10 h-56 w-56 rounded-full bg-signal/20 blur-3xl"
            />
            <span
              aria-hidden="true"
              className="display pointer-events-none absolute -right-4 top-0 select-none text-[clamp(12rem,26vw,24rem)] font-extrabold leading-none text-white/[0.035]"
            >
              A
            </span>
          </>
        )}

        <div className="wrap relative z-10 flex min-h-[30rem] items-center pb-40 pt-12 md:min-h-[34rem] md:pb-48 md:pt-16">
          <div className="reveal max-w-[46rem]">
            <p className="eyebrow eyebrow-light">
              <span className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-signal" />
              {interpolate(content.hero_eyebrow, identity)}
            </p>

            <h1 className="display mt-6 max-w-[16ch] text-[clamp(2.8rem,5.8vw,5.3rem)] text-paper">
              {content.hero_title}
              <span className="text-gradient mt-2 block">{content.hero_accent}</span>
            </h1>

            <p className="mt-6 max-w-[48ch] text-[0.98rem] leading-relaxed text-paper/70">
              {interpolate(content.hero_description, identity)}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/profil" className="btn btn-mint">
                Jelajahi kabinet
                <ArrowRight size={16} strokeWidth={2.4} />
              </Link>
              <Link to="/agenda" className="btn btn-outline-light">
                Lihat agenda
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-bold text-paper/55">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={15} strokeWidth={2} className="text-signal" />
                {stats ? `${stats.members} pengurus aktif` : 'Pengurus aktif'}
              </span>
              <span className="hidden h-3 w-px bg-white/20 sm:block" />
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={15} strokeWidth={2} className="text-signal" />
                {stats ? `${stats.divisions} seksi bidang` : 'Seksi bidang'}
              </span>
              <span className="hidden h-3 w-px bg-white/20 sm:block" />
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 size={15} strokeWidth={2} className="text-signal" />
                Aspirasi dijawab
              </span>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Ringkasan kabinet" className="wrap relative z-20 -mt-24 md:-mt-28">
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {heroStats.map(({ label, value, icon: Icon }, index) => (
            <div
              key={label}
              className="reveal flex items-center gap-4 rounded-[1.5rem] border border-line bg-paper-2 p-5 shadow-card hover-lift"
              style={delay(index, 70)}
            >
              <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white shadow-sm ${statTones[index % statTones.length]}`}>
                <Icon size={21} strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <dd>
                  <StatValue value={value} />
                </dd>
                <dt className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.09em] text-ink-3">
                  {label}
                </dt>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <div className="marquee mt-10 border-y border-forest-2/30 bg-gradient-to-r from-forest via-forest-2 to-night text-paper" aria-hidden="true">
        <div className="marquee-track py-3.5">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {marqueeItems.map((item) => (
                <span
                  key={`${copy}-${item}`}
                  className="flex items-center gap-6 whitespace-nowrap px-6 text-[10px] font-extrabold uppercase tracking-[0.2em] text-paper/75"
                >
                  {item}
                  <span className="text-signal">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section aria-label="Akses cepat" className="wrap py-16 md:py-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="eyebrow">Layanan cepat</p>
            <h2 className="display mt-4 text-[clamp(1.9rem,3.4vw,2.7rem)]">
              Semua yang sering dicari.
            </h2>
          </div>
          <p className="max-w-[38ch] text-sm leading-relaxed text-ink-2">
            Empat pintu masuk untuk melihat arah kabinet, program, agenda, dan menyampaikan
            aspirasi.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickLinks.map((item, index) => {
            const Icon = item.icon
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group reveal relative flex flex-col overflow-hidden rounded-[1.5rem] border border-line bg-paper-2 p-6 shadow-card hover-lift"
                style={delay(index, 70)}
              >
                <span
                  aria-hidden="true"
                  className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-forest-soft/70 transition-transform duration-500 group-hover:scale-125"
                />
                <span className="relative flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-soft text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-white">
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <span className="num text-[10px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </span>
                <span className="relative mt-8 block text-[0.98rem] font-extrabold text-ink transition-colors group-hover:text-forest">
                  {item.label}
                </span>
                <span className="relative mt-1 block text-[11px] leading-snug text-ink-3">
                  {item.description}
                </span>
                <span className="relative mt-5 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-forest">
                  Buka
                  <ArrowUpRight
                    size={13}
                    strokeWidth={2.4}
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="relative overflow-hidden border-y border-line bg-paper-2 py-16 md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-mint/30 blur-3xl"
        />
        <div className="wrap relative grid gap-12 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16">
          <div className="reveal">
            <p className="eyebrow">01 — Tentang kabinet</p>
            <h2 className="display mt-5 max-w-[15ch] text-[clamp(2.2rem,4.2vw,3.5rem)]">
              Struktur yang bekerja,{' '}
              <span className="bg-gradient-to-r from-signal to-forest bg-clip-text text-transparent">
                bukan pajangan.
              </span>
            </h2>
            <p className="mt-5 max-w-[52ch] text-[0.98rem] leading-relaxed text-ink-2">
              {organization?.about ||
                'Aksara bekerja lewat seksi bidang yang menyusun program, menjaga agenda, dan menjawab aspirasi siswa dengan tenggat yang jelas.'}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              <span className="chip">{stats ? `${stats.members} pengurus` : 'Pengurus aktif'}</span>
              <span className="chip">{stats ? `${stats.divisions} seksi bidang` : 'Seksi bidang'}</span>
              <span className="chip">{stats ? `${stats.programs} program tercatat` : 'Program tercatat'}</span>
            </div>

            <Link to="/profil" className="btn btn-secondary mt-7">
              Baca profil dan arah kerja
              <ArrowUpRight size={14} strokeWidth={2.4} />
            </Link>
          </div>

          <div className="reveal reveal-right">
            <div className="relative overflow-hidden rounded-[2.25rem] border border-line bg-paper p-5 md:p-6">
              <div aria-hidden="true" className="bg-dots absolute inset-0 opacity-40" />
              <div className="relative grid grid-cols-2 gap-3">
                {[
                  ['Berdiri', organization?.founded || 1987, CalendarDays],
                  ['Periode', organization?.period || identity.period, Sparkles],
                  ['Sekolah', organization?.school || identity.school, Compass],
                  ['Sekretariat', 'Ruang OSIS, lantai satu', MapPin],
                ].map(([term, value, Icon]) => (
                  <div
                    key={term}
                    className="rounded-2xl border border-line bg-paper-2 p-4 transition-colors hover:border-line-strong"
                  >
                    <span className="grid h-8 w-8 place-items-center rounded-xl bg-forest-soft text-forest">
                      <Icon size={15} strokeWidth={2} />
                    </span>
                    <p className="mt-3 text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink-3">
                      {term}
                    </p>
                    <p className="mt-1 text-sm font-bold leading-snug text-ink">{value}</p>
                  </div>
                ))}
              </div>

              <div className="relative mt-3 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-forest to-forest-2 px-5 py-4 text-paper">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-paper/50">
                    Aspirasi dijawab
                  </p>
                  <p className="num display mt-1 text-3xl leading-none">
                    {stats ? `${stats.aspirations_answered}/${stats.aspirations}` : '…'}
                  </p>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-signal text-white">
                  <MessageSquare size={17} strokeWidth={2.2} />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <div className="reveal mx-auto max-w-[760px] text-center">
          <p className="eyebrow">02 — Arah organisasi</p>
          <h2 className="display mt-5 text-[clamp(2.1rem,4.2vw,3.4rem)]">
            Visi yang jelas,{' '}
            <span className="bg-gradient-to-r from-signal to-forest bg-clip-text text-transparent">
              langkah yang terukur.
            </span>
          </h2>
          <p className="mx-auto mt-4 max-w-[54ch] text-sm leading-relaxed text-ink-2">
            Ditetapkan dalam rapat kerja periode {organization?.period || identity.period}, lalu
            dijabarkan menjadi program dan agenda yang bisa diperiksa bersama.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="reveal relative overflow-hidden rounded-[2rem] mesh-violet p-7 text-paper shadow-lift md:p-9">
            <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-40" />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-signal/25 blur-2xl"
            />
            <div className="relative">
              <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/20 bg-white/15">
                <Quote size={18} strokeWidth={2.2} />
              </span>
              <p className="mt-6 text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-signal">
                Visi
              </p>
              <p className="mt-3 text-[clamp(1.4rem,2.5vw,2rem)] font-extrabold leading-[1.28]">
                {organization?.vision ||
                  'Menjadi ruang tumbuh yang terbuka bagi seluruh siswa, dengan program yang terukur dan kepengurusan yang bisa dipertanggungjawabkan.'}
              </p>
              <p className="mt-7 border-t border-white/15 pt-4 text-[11px] leading-relaxed text-paper/50">
                Ditetapkan dalam rapat kerja periode {organization?.period || identity.period}.
              </p>
            </div>
          </div>

          <div className="reveal reveal-right rounded-[2rem] border border-line bg-paper-2 p-6 shadow-card md:p-8">
            <p className="text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-signal">
              Misi
            </p>
            <ol className="mt-5 space-y-2.5">
              {(missions.length > 0
                ? missions.slice(0, 4)
                : [
                    'Menyusun program dari kebutuhan siswa.',
                    'Menjaga agenda dengan pembagian tugas yang jelas.',
                    'Membuka jalur aspirasi dengan status dan tenggat.',
                    'Mendokumentasikan kegiatan untuk dievaluasi.',
                  ]
              ).map((mission, index) => (
                <li
                  key={mission}
                  className="group flex items-start gap-4 rounded-2xl border border-line bg-paper px-4 py-3.5 transition-colors hover:border-line-strong hover:bg-paper-2"
                >
                  <span className="num grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest to-forest-2 text-[10px] font-extrabold text-white">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="text-sm leading-relaxed text-ink-2">{mission}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-paper-2 py-16 md:py-24">
        <div className="wrap">
          <div className="reveal">
            <SectionHead
              eyebrow="03 — Program"
              title={
                <>
                  Yang sedang{' '}
                  <span className="bg-gradient-to-r from-forest to-mint-strong bg-clip-text text-transparent">
                    dikerjakan.
                  </span>
                </>
              }
              description="Program unggulan tiap seksi bidang, lengkap dengan capaian yang diperbarui berkala."
              action={
                <Link to="/program" className="btn btn-secondary">
                  Semua program
                  <ArrowUpRight size={14} strokeWidth={2.4} />
                </Link>
              }
            />
          </div>

          {error ? (
            <div className="mt-8">
              <ErrorNote error={error} onRetry={reload} />
            </div>
          ) : loading && !data ? (
            <div className="mt-8">
              <Loading lines={4} />
            </div>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {programs.slice(0, 3).map((program, index) => (
                <ProgramCard key={program.id} program={program} index={index} />
              ))}
              {programs.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line-strong px-5 py-8 text-sm text-ink-3 md:col-span-2 lg:col-span-3">
                  Belum ada program yang dicatat.
                </p>
              ) : null}
            </div>
          )}
        </div>
      </section>

      <section className="mesh-hero relative overflow-hidden py-16 text-paper md:py-24">
        <div data-parallax="0.45" className="grid-lines pointer-events-none absolute inset-0 opacity-40" />
        <div
          aria-hidden="true"
          className="float-slow pointer-events-none absolute -left-16 bottom-0 h-72 w-72 rounded-full bg-mint-strong/30 blur-3xl"
        />
        <div className="wrap relative">
          <div className="reveal flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-[52ch]">
              <p className="eyebrow eyebrow-light">04 — Pengurus inti</p>
              <h2 className="display mt-4 text-[clamp(2.1rem,4vw,3.4rem)] text-paper">
                Mereka yang menjaga{' '}
                <span className="text-gradient">arah kabinet.</span>
              </h2>
              <p className="mt-3 max-w-[52ch] text-sm leading-relaxed text-paper/60">
                Menjembatani setiap divisi, menjaga keputusan tetap tercatat, dan memastikan
                pekerjaan selesai.
              </p>
            </div>
            <Link to="/pengurus" className="btn btn-outline-light">
              Semua pengurus
              <ArrowUpRight size={14} strokeWidth={2.4} />
            </Link>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {coreMembers.map((member, index) => (
              <article
                key={member.id}
                className="group reveal flex flex-col overflow-hidden rounded-[1.75rem] border border-white/10 bg-white/[0.06] p-3 backdrop-blur-sm hover-lift"
                style={delay(index, 80)}
              >
                <MemberPortrait
                  member={member}
                  variant="dark"
                  ratio="aspect-[4/5]"
                  className="rounded-[1.3rem] border border-white/10"
                />
                <div className="flex flex-1 flex-col p-2 pt-4">
                  <span className="mb-2 h-1 w-7 rounded-full bg-signal" />
                  <h3 className="text-[0.95rem] font-extrabold leading-snug text-paper">
                    {member.name}
                  </h3>
                  <p className="mt-1 text-[10px] font-extrabold uppercase leading-snug tracking-[0.08em] text-signal">
                    {member.position}
                  </p>
                  <p className="mt-auto pt-2 text-[10px] text-paper/40">{member.class_name}</p>
                </div>
              </article>
            ))}

            <Link
              to="/pengurus"
              className="group reveal relative flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-signal via-signal to-signal-ink p-6 text-white shadow-lift hover-lift"
              style={delay(coreMembers.length, 80)}
            >
              <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-25" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-white/20 blur-2xl"
              />
              <div className="relative flex items-start justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/25 bg-white/15">
                  <Users size={20} strokeWidth={2} />
                </span>
                <ArrowUpRight
                  size={20}
                  strokeWidth={2.2}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </div>
              <div className="relative">
                <p className="text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-white/70">
                  {stats ? `${stats.members} nama · ${stats.divisions} seksi bidang` : 'Seluruh kepengurusan'}
                </p>
                <p className="mt-2 text-[1.55rem] font-extrabold leading-tight">
                  Lihat seluruh
                  <br />
                  kepengurusan
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <div className="reveal">
          <SectionHead
            eyebrow="05 — Seksi bidang"
            title={
              <>
                Delapan{' '}
                <span className="bg-gradient-to-r from-mint-strong to-forest bg-clip-text text-transparent">
                  ruang kerja.
                </span>
              </>
            }
            description="Setiap divisi punya koordinator, anggota, dan programnya sendiri. Pilih satu untuk melihat nama-nama di baliknya."
            action={
              <Link to="/divisi" className="btn btn-secondary">
                Selami tiap divisi
                <ArrowUpRight size={14} strokeWidth={2.4} />
              </Link>
            }
          />
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {divisions.map((division, index) => (
            <DivisionCard key={division.id} division={division} index={index} />
          ))}
        </div>
      </section>

      {showcaseCards.length > 0 ? (
        <section className="border-y border-line bg-paper-2 py-16 md:py-24">
          <div className="wrap">
            <div className="reveal">
              <SectionHead
                eyebrow="Galeri sorotan"
                title={
                  <>
                    Momen yang{' '}
                    <span className="bg-gradient-to-r from-mint-strong to-forest bg-clip-text text-transparent">
                      terekam rapi.
                    </span>
                  </>
                }
                description="Potret kegiatan dan kebersamaan kabinet, dipilih langsung oleh pengelola situs."
              />
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {showcaseCards.map((card, index) => (
                <ShowcaseCard key={card.id} card={card} index={index} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="border-y border-line bg-paper py-16 md:py-24">
        <div className="wrap grid gap-5 lg:grid-cols-2">
          <div className="reveal rounded-[2rem] border border-line bg-paper-2 p-6 shadow-card md:p-7">
            <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-forest-soft text-forest">
                  <CalendarDays size={19} strokeWidth={2} />
                </span>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-3">
                    06 — Agenda
                  </p>
                  <h2 className="text-lg font-extrabold leading-tight">Jadwal yang dijaga.</h2>
                </div>
              </div>
              <Link
                to="/agenda"
                className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-forest transition-colors hover:text-signal-ink"
              >
                Semua agenda
              </Link>
            </div>

            <div className="mt-4">
              <MiniCalendar events={events} tone="light" />
            </div>

            <div className="mt-3">
              {events.slice(0, 4).map((event) => (
                <Link
                  key={event.id}
                  to="/agenda"
                  className="group flex items-center gap-4 rounded-2xl border border-transparent px-2.5 py-3 transition-colors hover:border-line hover:bg-paper"
                >
                  <span className="flex w-12 shrink-0 flex-col items-center rounded-xl bg-forest px-2 py-2 text-center text-paper">
                    <span className="num display text-xl font-extrabold leading-none">
                      {formatDay(event.starts_at)}
                    </span>
                    <span className="mt-1 text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-signal">
                      {formatShortMonth(event.starts_at)}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold transition-colors group-hover:text-forest">
                      {event.title}
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-ink-3">
                      {formatTime(event.starts_at)} · {event.location}
                    </span>
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-paper-3 text-ink-3 transition-colors group-hover:bg-forest group-hover:text-white">
                    <ArrowUpRight size={13} strokeWidth={2.4} />
                  </span>
                </Link>
              ))}
              {events.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line-strong px-4 py-6 text-sm text-ink-3">
                  Belum ada agenda terbuka.
                </p>
              ) : null}
            </div>

            <Link
              to="/masuk"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-paper px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.07em] text-ink-2 transition-colors hover:bg-forest-soft hover:text-forest"
            >
              Presensi pengurus lewat dasbor
              <ArrowRight size={13} strokeWidth={2.4} />
            </Link>
          </div>

          <div className="reveal reveal-right rounded-[2rem] border border-line bg-paper-2 p-6 shadow-card md:p-7">
            <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-2xl bg-signal-soft text-signal-ink">
                  <Megaphone size={19} strokeWidth={2} />
                </span>
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-3">
                    07 — Kabar
                  </p>
                  <h2 className="text-lg font-extrabold leading-tight">Catatan dari sekolah.</h2>
                </div>
              </div>
              <Link
                to="/kabar"
                className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-forest transition-colors hover:text-signal-ink"
              >
                Semua kabar
              </Link>
            </div>

            {featuredPost ? (
              <Link
                to={`/kabar/${featuredPost.slug}`}
                className="group mt-5 block overflow-hidden rounded-[1.5rem] border border-line bg-paper transition-colors hover:border-line-strong"
              >
                <div className="media-zoom relative h-36 overflow-hidden bg-gradient-to-br from-forest via-forest-2 to-night">
                  <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-40" />
                  <span
                    aria-hidden="true"
                    className="display zoom-target absolute -bottom-4 right-2 select-none text-[5.4rem] font-extrabold leading-none text-white/10"
                  >
                    Aksara
                  </span>
                  <div className="relative flex items-start justify-between p-5">
                    <span className="rounded-full border border-white/20 bg-white/15 px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-white backdrop-blur-sm">
                      {featuredPost.category}
                    </span>
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white backdrop-blur-sm transition-colors group-hover:bg-signal">
                      <ArrowUpRight size={15} strokeWidth={2.4} />
                    </span>
                  </div>
                  <p className="relative px-5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-white/60">
                    {featuredPost.author}
                  </p>
                </div>
                <div className="p-5">
                  <h3 className="text-[1.15rem] font-extrabold leading-tight transition-colors group-hover:text-forest">
                    {featuredPost.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-2">
                    {featuredPost.excerpt}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.08em] text-forest">
                    Baca catatan lengkap
                    <ArrowUpRight size={13} strokeWidth={2.4} />
                  </span>
                </div>
              </Link>
            ) : null}

            <div className="mt-2">
              {posts.slice(1, 3).map((post) => (
                <Link
                  key={post.id}
                  to={`/kabar/${post.slug}`}
                  className="group flex items-start gap-3 border-b border-line py-3.5 last:border-b-0"
                >
                  <span className="mt-0.5 rounded-full bg-forest-soft px-2.5 py-1 text-[8.5px] font-extrabold uppercase tracking-[0.06em] text-forest">
                    {post.category}
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-bold leading-snug transition-colors group-hover:text-forest">
                    {post.title}
                  </span>
                  <ArrowUpRight
                    size={14}
                    strokeWidth={2.2}
                    className="ml-auto mt-1 shrink-0 text-line-strong transition-colors group-hover:text-forest"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-16 md:py-24">
        <div className="reveal relative overflow-hidden rounded-[2.5rem] mesh-violet px-6 py-10 text-paper shadow-lift md:px-12 md:py-14">
          <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-40" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-signal/30 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-white/10 blur-3xl"
          />

          <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <p className="eyebrow eyebrow-light">08 — Kotak aspirasi</p>
              <h2 className="display mt-5 max-w-[14ch] text-[clamp(2.3rem,4.6vw,3.8rem)] text-paper">
                Ada yang perlu <span className="text-gradient">dijawab?</span>
              </h2>
              <p className="mt-5 max-w-[54ch] text-sm leading-relaxed text-paper/70">
                Sampaikan usulan, keluhan, atau ide. Setiap catatan diberi nomor dan status, lalu
                dijawab dalam sepuluh hari kerja.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/aspirasi" className="btn btn-mint">
                  Tulis aspirasi
                  <ArrowUpRight size={15} strokeWidth={2.4} />
                </Link>
                <Link to="/agenda" className="btn btn-outline-light">
                  Lihat agenda
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-paper/50">
                  Terjawab
                </p>
                <p className="num display mt-2 text-[2.3rem] font-extrabold leading-none text-paper">
                  {stats ? `${stats.aspirations_answered}/${stats.aspirations}` : '…'}
                </p>
                <p className="mt-1 text-[10px] text-paper/45">aspirasi masuk</p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-paper/50">
                  Tenggat
                </p>
                <p className="num display mt-2 text-[2.3rem] font-extrabold leading-none text-signal">
                  10
                </p>
                <p className="mt-1 text-[10px] text-paper/45">hari kerja</p>
              </div>
              <div className="col-span-2 flex items-center justify-between gap-4 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm">
                <div>
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-paper/50">
                    Program tercatat
                  </p>
                  <p className="num display mt-1 text-2xl font-extrabold leading-none text-paper">
                    {stats?.programs ?? '…'}
                  </p>
                </div>
                <Link
                  to="/program"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.06em] text-paper transition-colors hover:bg-white/25"
                >
                  Buka arsip
                  <ArrowUpRight size={13} strokeWidth={2.4} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {hasVideo ? (
        <VideoSection
          embedUrl={videoEmbed}
          fileUrl={videoFile}
          title={content.video_title}
          description={content.video_description}
        />
      ) : null}
    </>
  )
}
