import { Link } from 'react-router-dom'
import { ErrorNote, Loading, Status } from '../../components/ui'
import { formatDate, formatTime } from '../../lib/format'
import { useApi } from '../../lib/useApi'

export default function AdminOverview() {
  const { data, loading, error, reload } = useApi('/admin/overview')
  const counts = data?.counts
  const nextEvent = data?.next_event
  const aspirations = data?.recent_aspirations ?? []
  const programs = data?.running_programs ?? []

  return (
    <section>
      <header className="border-b border-line pb-5">
        <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">Ringkasan</h1>
        <p className="mt-1 text-sm text-ink-2">
          Kondisi kepengurusan hari ini. Angka diambil langsung dari data portal.
        </p>
      </header>

      {error ? (
        <div className="mt-4">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <Loading lines={8} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-y-6 border-b border-line py-6 md:grid-cols-4 md:divide-x md:divide-line">
            {[
              { label: 'Pengurus aktif', value: counts?.members },
              { label: 'Program berjalan', value: counts?.programs_running },
              { label: 'Agenda mendatang', value: counts?.events_upcoming },
              { label: 'Aspirasi baru', value: counts?.aspirations_new },
            ].map((item, index) => (
              <div key={item.label} className={index === 0 ? 'md:pr-6' : 'md:px-6'}>
                <p className="font-serif text-4xl leading-none [font-variant-numeric:tabular-nums]">
                  {item.value ?? 0}
                </p>
                <p className="mt-2 text-xs text-ink-3">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
            <section aria-labelledby="agenda-berikut">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="agenda-berikut" className="text-sm font-medium text-ink-2">
                  Agenda berikutnya
                </h2>
                <Link to="/admin/agenda" className="text-xs text-forest underline-offset-4 hover:underline">
                  Kelola agenda
                </Link>
              </div>

              {nextEvent ? (
                <div className="mt-3 border border-line bg-paper-2 p-5">
                  <p className="text-xs text-ink-3">
                    {formatDate(nextEvent.starts_at)}, {formatTime(nextEvent.starts_at)}
                  </p>
                  <h3 className="mt-2 font-serif text-2xl leading-tight">{nextEvent.title}</h3>
                  <p className="mt-1 text-xs text-ink-3">{nextEvent.location}</p>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
                    <div>
                      <p className="text-[0.7rem] text-ink-3">Kode presensi</p>
                      <p className="mt-1 font-serif text-2xl tracking-[0.04em]">
                        {nextEvent.attendance_code}
                      </p>
                    </div>
                    <Link
                      to={`/admin/presensi?event=${nextEvent.id}`}
                      className="btn btn-primary"
                    >
                      Buka presensi
                    </Link>
                  </div>
                </div>
              ) : (
                <p className="mt-3 border border-dashed border-line-strong p-5 text-sm text-ink-3">
                  Belum ada agenda mendatang. Tambahkan lewat menu Agenda.
                </p>
              )}
            </section>

            <section aria-labelledby="aspirasi-terbaru">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="aspirasi-terbaru" className="text-sm font-medium text-ink-2">
                  Aspirasi terbaru
                </h2>
                <Link to="/admin/aspirasi" className="text-xs text-forest underline-offset-4 hover:underline">
                  Buka kotak masuk
                </Link>
              </div>

              <div className="mt-3">
                {aspirations.map((aspiration) => (
                  <Link
                    key={aspiration.id}
                    to="/admin/aspirasi"
                    className="block border-t border-line py-3 transition-colors hover:bg-paper-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[0.68rem] text-ink-3">
                        {aspiration.reference}, {aspiration.category}
                      </span>
                      <Status value={aspiration.status} />
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm leading-snug text-ink-2">
                      {aspiration.message}
                    </p>
                    <p className="mt-1 text-[0.68rem] text-ink-3">
                      {aspiration.name}
                      {aspiration.class_name ? `, ${aspiration.class_name}` : ''}
                    </p>
                  </Link>
                ))}
                {aspirations.length === 0 ? (
                  <p className="border-t border-line py-6 text-sm text-ink-3">Belum ada aspirasi masuk.</p>
                ) : null}
              </div>
            </section>
          </div>

          <section className="mt-8" aria-labelledby="program-berjalan">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="program-berjalan" className="text-sm font-medium text-ink-2">
                Program yang perlu dipantau
              </h2>
              <Link to="/admin/program" className="text-xs text-forest underline-offset-4 hover:underline">
                Kelola program
              </Link>
            </div>

            <div className="mt-3 grid gap-x-10 md:grid-cols-2">
              {programs.map((program) => (
                <article key={program.id} className="border-t border-line py-3">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-sm font-medium">{program.title}</h3>
                    <span className="shrink-0 text-xs text-ink-3 [font-variant-numeric:tabular-nums]">
                      {program.progress}%
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-3">{program.division?.name}</p>
                  <div className="mt-2 h-[3px] bg-paper-3">
                    <div className="h-full bg-forest" style={{ width: `${program.progress}%` }} />
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </section>
  )
}
