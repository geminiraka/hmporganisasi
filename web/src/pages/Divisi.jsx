import { ArrowUpRight, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorNote, Loading, PageHead } from '../components/ui'
import { divisionIcon } from '../lib/divisions'
import { useApi } from '../lib/useApi'

export default function Divisi() {
  const { data, loading, error, reload } = useApi('/divisions')
  const divisions = data?.data ?? []

  return (
    <div className="wrap">
      <PageHead
        title={divisions.length ? `${divisions.length} ruang kerja` : 'Ruang kerja'}
        intro="Koordinator, anggota, dan program tiap seksi bidang."
        aside={
          <p className="max-w-[30ch]">
            Divisi boleh mengusulkan program sendiri, asalkan masuk anggaran dan tidak menabrak
            agenda sekolah.
          </p>
        }
      />

      {error ? (
        <div className="py-8">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="py-8">
          <Loading lines={8} />
        </div>
      ) : (
        <div className="grid gap-4 py-10 sm:grid-cols-2">
          {divisions.map((division, index) => {
            const Icon = divisionIcon(division.slug)

            return (
              <Link
                key={division.id}
                to={`/divisi/${division.slug}`}
                className="group reveal relative flex flex-col overflow-hidden rounded-[1.6rem] border border-line bg-paper-2 p-6 shadow-card hover-lift"
                style={{ '--reveal-delay': `${index * 55}ms` }}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-forest-soft/80 transition-transform duration-500 group-hover:scale-125"
                />

                <div className="relative flex items-start justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-soft text-forest transition-colors duration-300 group-hover:bg-forest group-hover:text-white">
                    <Icon size={20} strokeWidth={1.9} />
                  </span>
                  <span className="num text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-3">
                    {String(division.sort_order ?? index + 1).padStart(2, '0')}
                  </span>
                </div>

                <h2 className="relative mt-6 text-[1.35rem] font-extrabold leading-tight transition-colors group-hover:text-forest">
                  {division.name}
                </h2>
                <p className="relative mt-2 text-sm leading-relaxed text-ink-2">
                  {division.focus}
                </p>
                {division.coordinator?.name ? (
                  <p className="relative mt-3 flex items-center gap-1.5 text-[11px] font-bold text-ink-3">
                    <span className="h-1 w-1 rounded-full bg-signal" />
                    {division.coordinator.name}
                  </p>
                ) : null}

                <div className="relative mt-auto flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="flex flex-wrap gap-1.5 text-[9px] font-extrabold uppercase tracking-[0.06em] text-ink-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-paper px-2.5 py-1">
                      <Users size={11} strokeWidth={2.2} />
                      {division.members_count} orang
                    </span>
                    <span className="rounded-full bg-paper px-2.5 py-1">
                      {division.programs_count} program
                    </span>
                  </span>
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-forest-soft text-forest transition-colors group-hover:bg-forest group-hover:text-white">
                    <ArrowUpRight size={14} strokeWidth={2.4} />
                  </span>
                </div>
              </Link>
            )
          })}

          {divisions.length === 0 ? (
            <p className="rounded-[1.5rem] border border-dashed border-line-strong px-5 py-10 text-center text-sm text-ink-3 sm:col-span-2">
              Belum ada divisi yang ditambahkan.
            </p>
          ) : null}
        </div>
      )}
    </div>
  )
}
