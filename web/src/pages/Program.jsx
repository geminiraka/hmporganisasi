import { useMemo, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorNote, Loading, PageHead, Status } from '../components/ui'
import { formatDate } from '../lib/format'
import { useApi } from '../lib/useApi'

const filters = [
  { value: 'semua', label: 'Semua' },
  { value: 'berjalan', label: 'Berjalan' },
  { value: 'rencana', label: 'Rencana' },
  { value: 'selesai', label: 'Selesai' },
]

export default function Program() {
  const { data, loading, error, reload } = useApi('/programs')
  const [status, setStatus] = useState('semua')

  const programs = data?.data ?? []
  const filtered = useMemo(
    () => (status === 'semua' ? programs : programs.filter((program) => program.status === status)),
    [programs, status],
  )

  const counts = useMemo(() => {
    return {
      berjalan: programs.filter((program) => program.status === 'berjalan').length,
      rencana: programs.filter((program) => program.status === 'rencana').length,
      selesai: programs.filter((program) => program.status === 'selesai').length,
    }
  }, [programs])

  return (
    <div className="wrap">
      <PageHead
        title="Program kerja"
        intro="Apa yang dikerjakan, sejauh mana, dan siapa penanggung jawabnya."
        aside={
          <ul className="space-y-2">
            <li className="flex justify-between gap-6 border-b border-line pb-2">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                Berjalan
              </span>
              <span className="num font-serif text-xl leading-none">{counts.berjalan}</span>
            </li>
            <li className="flex justify-between gap-6 border-b border-line py-2">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                Rencana
              </span>
              <span className="num font-serif text-xl leading-none">{counts.rencana}</span>
            </li>
            <li className="flex justify-between gap-6 pt-2">
              <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                Selesai
              </span>
              <span className="num font-serif text-xl leading-none">{counts.selesai}</span>
            </li>
          </ul>
        }
      />

      <div
        className="my-6 flex flex-wrap items-center gap-1.5 rounded-full border border-line bg-paper-2 p-1.5 shadow-sm"
        role="group"
        aria-label="Saring program"
      >
        {filters.map((filter) => (
          <button
            key={filter.value}
            type="button"
            onClick={() => setStatus(filter.value)}
            aria-pressed={status === filter.value}
            className={`tab ${status === filter.value ? 'is-active' : ''}`}
          >
            {filter.label}
          </button>
        ))}
        <span className="num ml-auto pr-3 text-[9.5px] font-extrabold uppercase tracking-[0.1em] text-ink-3">
          {filtered.length} catatan
        </span>
      </div>

      {error ? (
        <div className="py-8">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="py-8">
          <Loading lines={7} />
        </div>
      ) : (
        <div className="grid gap-4 pb-12 md:grid-cols-2">
          {filtered.map((program, index) => (
            <article
              key={program.id}
              className="group reveal flex flex-col rounded-[1.6rem] border border-line bg-paper-2 p-6 shadow-card hover-lift"
              style={{ '--reveal-delay': `${(index % 4) * 55}ms` }}
            >
              <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
                <span className="num grid h-10 w-10 place-items-center rounded-2xl bg-forest-soft text-sm font-extrabold text-forest">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <Status value={program.status} />
              </div>

              <p className="mt-4 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-ink-3">
                {program.division?.name || 'Lintas divisi'}
              </p>
              <h2 className="mt-1.5 text-[clamp(1.3rem,2.3vw,1.65rem)] font-extrabold leading-[1.15] transition-colors group-hover:text-forest">
                {program.title}
              </h2>
              <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-2">
                {program.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[10px] uppercase tracking-[0.08em] text-ink-3">
                {program.starts_on ? (
                  <span>
                    {formatDate(program.starts_on)}
                    {program.ends_on && program.ends_on !== program.starts_on
                      ? ` – ${formatDate(program.ends_on)}`
                      : ''}
                  </span>
                ) : (
                  <span>Jadwal belum ditetapkan</span>
                )}
              </div>

              <div className="mt-auto pt-6">
                <div className="flex items-baseline justify-between text-[9px] font-bold uppercase tracking-[0.1em] text-ink-3">
                  <span>Capaian</span>
                  <span className="num text-forest">{program.progress}%</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-3">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-forest to-mint-strong"
                    style={{ width: `${program.progress}%` }}
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4 border-t border-line pt-3">
                  <p className="text-xs leading-relaxed text-ink-3">
                    {program.status === 'selesai'
                      ? 'Sudah dievaluasi bersama koordinator divisi.'
                      : program.status === 'rencana'
                        ? 'Menunggu jadwal dan anggaran disetujui.'
                        : 'Laporan kemajuan diperbarui tiap dua pekan.'}
                  </p>
                  <Link
                    to="/divisi"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-forest-soft px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-forest transition-colors hover:bg-forest hover:text-white"
                  >
                    Divisi
                    <ArrowUpRight size={12} strokeWidth={2.4} />
                  </Link>
                </div>
              </div>
            </article>
          ))}

          {filtered.length === 0 ? (
            <p className="rounded-[1.5rem] border border-dashed border-line-strong px-5 py-12 text-center text-sm text-ink-3 md:col-span-2">
              Belum ada program dengan status ini.
            </p>
          ) : null}
        </div>
      )}
    </div>
  )
}
