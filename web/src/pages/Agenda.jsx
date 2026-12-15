import { Link } from 'react-router-dom'
import { CalendarDays } from 'lucide-react'
import { ErrorNote, Loading, PageHead } from '../components/ui'
import {
  categoryLabels,
  formatDate,
  formatDay,
  formatMonth,
  formatShortMonth,
  timeRange,
} from '../lib/format'
import { useApi } from '../lib/useApi'

function EventRow({ event, past = false }) {
  return (
    <article
      className={`group reveal grid gap-4 rounded-[1.5rem] border border-line bg-paper-2 p-4 shadow-card transition-shadow duration-300 hover:shadow-lift md:grid-cols-[5.5rem_minmax(0,1fr)] md:items-start md:gap-5 md:p-5 ${
        past ? 'opacity-70' : ''
      }`}
    >
      <div
        className={`flex items-center gap-3 rounded-2xl px-3 py-3 md:flex-col md:justify-center md:px-2 md:py-4 ${
          past ? 'bg-paper-3 text-ink-3' : 'bg-forest text-paper'
        }`}
      >
        <span className="num display text-[2.4rem] font-extrabold leading-none">
          {formatDay(event.starts_at)}
        </span>
        <span
          className={`text-[9px] font-extrabold uppercase tracking-[0.12em] md:mt-1 ${
            past ? 'text-ink-3' : 'text-signal'
          }`}
        >
          {formatShortMonth(event.starts_at)} {new Date(event.starts_at).getFullYear()}
        </span>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <h2
            className={`font-extrabold leading-tight ${
              past ? 'text-xl' : 'text-[clamp(1.35rem,2.5vw,1.8rem)]'
            }`}
          >
            {event.title}
          </h2>
          {!past ? (
            <span className="chip">{categoryLabels[event.category] || event.category}</span>
          ) : (
            <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-3">Arsip</span>
          )}
        </div>

        <p className="mt-2 text-[10.5px] uppercase tracking-[0.04em] text-ink-3">
          {formatDate(event.starts_at)} · {timeRange(event.starts_at, event.ends_at)} ·{' '}
          {event.location}
        </p>

        {event.description ? (
          <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-2">
            {event.description}
          </p>
        ) : null}

        {!past ? (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-forest-soft px-3 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.06em] text-forest">
            <CalendarDays size={12} strokeWidth={2.2} />
            Presensi pengurus dibuka lewat dasbor
          </p>
        ) : null}
      </div>
    </article>
  )
}

export default function Agenda() {
  const { data, loading, error, reload } = useApi('/events')
  const upcoming = data?.upcoming ?? []
  const past = data?.past ?? []
  const now = new Date()

  return (
    <div className="wrap">
      <PageHead
        title="Agenda yang dijaga"
        intro="Jadwal rapat, aksi, dan acara sekolah, termasuk yang sudah lewat."
        aside={
          <div>
            <p className="display text-2xl font-extrabold text-ink">{formatMonth(now)}</p>
            <p className="mt-3 text-ink-2">
              Pengurus menandai kehadiran dengan kode presensi yang muncul di dasbor masing-masing.
            </p>
            <Link
              to="/masuk"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.06em] text-forest transition-colors hover:bg-forest hover:text-white"
            >
              Masuk ke dasbor
            </Link>
          </div>
        }
      />

      {error ? (
        <div className="py-8">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="py-8">
          <Loading lines={7} />
        </div>
      ) : (
        <>
          <section className="pb-10 pt-9">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Agenda mendatang</p>
                <h2 className="display mt-4 text-[clamp(1.8rem,3.2vw,2.5rem)]">
                  Jadwal yang dijaga.
                </h2>
              </div>
              <span className="num rounded-full bg-paper-2 px-3.5 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-ink-3 shadow-sm">
                {upcoming.length} catatan
              </span>
            </div>
            <div className="mt-6 space-y-3">
              {upcoming.map((event) => (
                <EventRow key={event.id} event={event} />
              ))}
              {upcoming.length === 0 ? (
                <p className="rounded-[1.4rem] border border-dashed border-line-strong px-5 py-10 text-center text-sm text-ink-3">
                  Belum ada agenda terbuka. Cek lagi setelah rapat koordinasi berikutnya.
                </p>
              ) : null}
            </div>
          </section>

          {past.length > 0 ? (
            <section className="pb-12 pt-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow">Arsip</p>
                  <h2 className="display mt-4 text-[clamp(1.6rem,2.8vw,2.1rem)]">
                    Yang sudah lewat.
                  </h2>
                </div>
                <span className="num rounded-full bg-paper-2 px-3.5 py-1.5 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-ink-3 shadow-sm">
                  {past.length} catatan
                </span>
              </div>
              <div className="mt-6 space-y-3">
                {past.map((event) => (
                  <EventRow key={event.id} event={event} past />
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
    </div>
  )
}
