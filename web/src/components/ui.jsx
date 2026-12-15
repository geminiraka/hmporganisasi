import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { site } from '../content/site'
import { statusLabels } from '../lib/format'

export function PageHead({ title, intro, aside, children, eyebrow }) {
  return (
    <header className="relative mt-6 overflow-hidden rounded-[2rem] border border-line bg-paper-2 shadow-card">
      <div aria-hidden="true" className="mesh-soft pointer-events-none absolute inset-0 opacity-80" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-mint/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 left-1/4 h-56 w-56 rounded-full bg-signal/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="bg-dots pointer-events-none absolute inset-y-0 right-0 w-1/3 opacity-30"
      />

      <div className="relative grid gap-8 px-6 py-10 md:grid-cols-[minmax(0,1.45fr)_minmax(0,0.55fr)] md:items-end md:gap-12 md:px-12 md:py-14">
        <div className="reveal">
          <p className="eyebrow">{eyebrow || `Kabinet Aksara · ${site.period}`}</p>
          <h1 className="display mt-5 max-w-[20ch] text-[clamp(2.3rem,5vw,4.4rem)]">{title}</h1>
          {intro ? (
            <p className="mt-5 max-w-[52ch] text-[0.98rem] leading-relaxed text-ink-2">{intro}</p>
          ) : null}
        </div>
        {aside ? (
          <div className="reveal rounded-[1.4rem] border border-line bg-paper/75 p-5 text-sm leading-relaxed text-ink-2 shadow-sm backdrop-blur-sm">
            {aside}
          </div>
        ) : null}
      </div>
      {children}
    </header>
  )
}

export function SectionHead({
  title,
  description,
  action,
  id,
  eyebrow,
  className = '',
  align = 'left',
}) {
  const centered = align === 'center'

  return (
    <div
      className={`flex flex-wrap gap-6 ${
        centered ? 'flex-col items-center text-center' : 'items-end justify-between'
      } ${className}`}
    >
      <div className={centered ? 'max-w-[62ch]' : 'max-w-[52ch]'}>
        {eyebrow ? <p className="eyebrow mb-4">{eyebrow}</p> : null}
        <h2 id={id} className="display text-[clamp(2rem,3.8vw,3.1rem)]">
          {title}
        </h2>
        {description ? (
          <p
            className={`mt-4 max-w-[56ch] text-sm leading-relaxed text-ink-2 ${
              centered ? 'mx-auto' : ''
            }`}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

const statusStyles = {
  selesai: 'bg-mint-soft text-forest',
  hadir: 'bg-mint-soft text-forest',
  berjalan: 'bg-signal-soft text-signal-ink',
  diproses: 'bg-signal-soft text-signal-ink',
  rencana: 'bg-paper-3 text-ink-2',
  baru: 'bg-paper-3 text-ink-2',
  izin: 'bg-paper-3 text-ink-2',
  alpa: 'bg-danger-soft text-danger',
}

export function Status({ value, label }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.6rem] font-extrabold uppercase leading-none tracking-[0.08em] ${
        statusStyles[value] || 'bg-paper-3 text-ink-2'
      }`}
    >
      {label || statusLabels[value] || value}
    </span>
  )
}

export function Initials({ initials, className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`flex aspect-square w-full items-center justify-center rounded-2xl border border-line bg-paper-3 text-[clamp(1.6rem,3vw,2.6rem)] font-extrabold leading-none text-forest ${className}`}
    >
      {initials}
    </div>
  )
}

export function Loading({ label = 'Memuat data', lines = 3 }) {
  return (
    <div role="status" aria-live="polite" className="animate-pulse space-y-3 py-6">
      <span className="sr-only">{label}</span>
      <div className="h-2.5 w-24 rounded-full bg-paper-3" />
      {Array.from({ length: lines }).map((_, index) => (
        <div
          key={index}
          className="h-3 rounded-full bg-paper-3"
          style={{ width: `${92 - index * 14}%` }}
        />
      ))}
    </div>
  )
}

export function ErrorNote({ error, onRetry }) {
  return (
    <div className="rounded-2xl border border-danger/20 bg-danger-soft/60 px-5 py-4 text-sm text-ink-2">
      <p>{error?.message || 'Terjadi kesalahan saat mengambil data.'}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="mt-2 font-bold text-forest underline">
          Coba lagi
        </button>
      ) : null}
    </div>
  )
}

export function Empty({ children }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-paper/60 px-5 py-10 text-center text-sm text-ink-3">
      {children}
    </div>
  )
}

export function Modal({ open, onClose, title, description, children, wide = false }) {
  useEffect(() => {
    if (!open) return undefined

    const handleKey = (event) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="animate-fade fixed inset-0 z-50 flex items-end justify-center bg-night/65 p-0 backdrop-blur-sm md:items-center md:p-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="dialog-title"
        className={`animate-pop no-scrollbar max-h-[92vh] w-full overflow-y-auto rounded-t-[1.75rem] border border-line bg-paper-2 shadow-lift md:max-h-[88vh] md:rounded-[1.75rem] ${
          wide ? 'md:max-w-4xl' : 'md:max-w-2xl'
        }`}
      >
        <div className="flex items-start justify-between gap-6 border-b border-line px-5 py-4 md:px-7">
          <div>
            <h2 id="dialog-title" className="text-2xl font-extrabold leading-tight">
              {title}
            </h2>
            {description ? <p className="mt-1 text-sm text-ink-3">{description}</p> : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line-strong text-ink-3 transition-colors hover:border-forest hover:bg-forest-soft hover:text-forest"
          >
            <X size={18} strokeWidth={1.8} />
          </button>
        </div>
        <div className="px-5 py-5 md:px-7 md:py-6">{children}</div>
      </div>
    </div>
  )
}

export function DataPoint({ value, label }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="num display text-[clamp(2rem,3.4vw,2.9rem)] leading-none">{value}</span>
      <span className="text-xs leading-snug text-ink-3">{label}</span>
    </div>
  )
}

export function CountUp({ value, duration = 1500, className = '' }) {
  const target = Number(value)
  const animate = Number.isFinite(target)
  const [display, setDisplay] = useState(animate ? 0 : value)
  const ref = useRef(null)

  useEffect(() => {
    const node = ref.current

    if (!node || !animate) {
      setDisplay(value)
      return undefined
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target)
      return undefined
    }

    let frame = 0
    let started = false

    const run = () => {
      const start = performance.now()
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration)
        const eased = 1 - (1 - progress) ** 3
        setDisplay(Math.round(target * eased))
        if (progress < 1) frame = window.requestAnimationFrame(tick)
      }
      frame = window.requestAnimationFrame(tick)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started) {
          started = true
          run()
          observer.disconnect()
        }
      },
      { threshold: 0.35 },
    )

    observer.observe(node)

    return () => {
      observer.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [animate, duration, target, value])

  return (
    <span ref={ref} className={`num ${className}`}>
      {display}
    </span>
  )
}
