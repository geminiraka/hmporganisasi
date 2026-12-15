import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy } from 'lucide-react'
import { ErrorNote, Loading, Status } from '../components/ui'
import { useAuth } from '../lib/auth'
import { formatDate, formatDay, formatShortMonth, formatTime, formatWeekday, timeRange } from '../lib/format'
import { useApi } from '../lib/useApi'

function CodePanel({ event }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(event.attendance_code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="border border-line bg-paper-2">
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-xs text-ink-3">
        <span>Kode presensi</span>
        <span>{formatWeekday(event.starts_at)}</span>
      </div>
      <div className="px-4 py-5">
        <p className="text-xs text-ink-3">{event.title}</p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <p className="font-serif text-[clamp(2rem,5vw,2.8rem)] leading-none tracking-[0.04em] [font-variant-numeric:tabular-nums]">
            {event.attendance_code}
          </p>
          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-1.5 border border-line-strong px-2.5 py-1.5 text-[0.68rem] text-ink-2 transition-colors hover:border-forest hover:text-forest"
          >
            {copied ? <Check size={13} strokeWidth={1.8} /> : <Copy size={13} strokeWidth={1.6} />}
            {copied ? 'Tersalin' : 'Salin'}
          </button>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-3">
          Tunjukkan kode ini ke petugas di pintu masuk. Satu kode hanya tercatat sekali untuk setiap
          anggota.
        </p>
        <p className="mt-2 text-[0.7rem] text-ink-3">
          {formatDay(event.starts_at)} {formatShortMonth(event.starts_at)}, {formatTime(event.starts_at)}, {event.location}
        </p>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useApi('/me/presensi')

  const member = data?.member
  const summary = data?.summary
  const history = data?.history ?? []
  const upcoming = data?.upcoming ?? []
  const nextEvent = upcoming[0]
  const greetingName =
    user?.role === 'dosen'
      ? user?.name
      : member?.name?.split(' ')[0] || user?.name?.split(' ')[0] || 'pengurus'

  return (
    <>
      <header className="mt-4 flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
        <div>
          <h1 className="display text-[clamp(2.2rem,4.5vw,3.5rem)]">
            Halo, {greetingName}.
          </h1>
          <p className="mt-2 text-sm text-ink-2">
            {member
              ? `${member.position}, ${member.division?.name || 'pengurus inti'}, kelas ${member.class_name}.`
              : 'Akun ini belum terhubung ke data anggota. Hubungi sekretariat untuk melengkapi.'}
          </p>
        </div>
        <Link to="/agenda" className="link text-sm">
          Agenda publik
        </Link>
      </header>

      {error ? (
        <div className="mt-6">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="mt-6">
          <Loading lines={8} />
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21rem]">
          <div>
            <section aria-labelledby="ringkasan-kehadiran" className="grid gap-6 border-b border-line pb-8 sm:grid-cols-3">
              <div>
                <h2 id="ringkasan-kehadiran" className="text-xs text-ink-3">
                  Kehadiran tercatat
                </h2>
                <p className="mt-1 font-serif text-4xl [font-variant-numeric:tabular-nums]">
                  {summary?.hadir ?? 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-3">Agenda sudah lewat</p>
                <p className="mt-1 font-serif text-4xl [font-variant-numeric:tabular-nums]">
                  {summary?.agenda ?? 0}
                </p>
              </div>
              <div>
                <p className="text-xs text-ink-3">Kode anggota</p>
                <p className="mt-1 font-serif text-3xl tracking-[0.02em]">{member?.code || '…'}</p>
              </div>
            </section>

            <section className="mt-8" aria-labelledby="riwayat-kehadiran">
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="riwayat-kehadiran" className="text-sm font-medium text-ink-2">
                  Riwayat kehadiran
                </h2>
                <span className="text-xs text-ink-3">{history.length} catatan</span>
              </div>

              {history.length === 0 ? (
                <p className="mt-4 border-t border-line py-8 text-sm text-ink-3">
                  Belum ada kehadiran yang tercatat. Kode presensi muncul di samping saat agenda
                  berlangsung.
                </p>
              ) : (
                <div className="mt-3">
                  {history.map((record) => (
                    <article
                      key={record.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-t border-line py-4"
                    >
                      <div className="min-w-0">
                        <h3 className="text-sm font-medium leading-snug">{record.event?.title}</h3>
                        <p className="mt-1 text-xs text-ink-3">
                          {record.event ? formatDate(record.event.starts_at) : ''}, {record.event?.location}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Status value={record.status} />
                        <span className="text-[0.7rem] text-ink-3">
                          {record.checked_in_at ? formatTime(record.checked_in_at) : ''}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-10" aria-labelledby="agenda-mendatang">
              <h2 id="agenda-mendatang" className="text-sm font-medium text-ink-2">
                Agenda mendatang
              </h2>
              <div className="mt-3">
                {upcoming.map((event) => (
                  <article
                    key={event.id}
                    className="grid gap-2 border-t border-line py-4 md:grid-cols-[minmax(0,1fr)_12rem] md:items-baseline"
                  >
                    <div>
                      <h3 className="text-sm font-medium">{event.title}</h3>
                      <p className="mt-1 text-xs text-ink-3">
                        {formatDate(event.starts_at)}, {timeRange(event.starts_at, event.ends_at)}
                      </p>
                    </div>
                    <p className="text-xs text-ink-3 md:text-right">{event.location}</p>
                  </article>
                ))}
                {upcoming.length === 0 ? (
                  <p className="border-t border-line py-6 text-sm text-ink-3">
                    Belum ada agenda mendatang.
                  </p>
                ) : null}
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            {nextEvent ? (
              <CodePanel event={nextEvent} />
            ) : (
              <div className="border border-line bg-paper-2 p-4 text-sm text-ink-2">
                Tidak ada agenda mendatang. Kode presensi akan muncul di sini saat panitia membuka
                agenda baru.
              </div>
            )}

            <div className="border border-line p-4">
              <p className="text-xs text-ink-3">Identitas anggota</p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-3 border-b border-line pb-2">
                  <dt className="text-ink-3">Nama</dt>
                  <dd className="text-right font-medium">{member?.name || user?.name}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-line pb-2">
                  <dt className="text-ink-3">Jabatan</dt>
                  <dd className="text-right">{member?.position || 'Belum terhubung'}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-line pb-2">
                  <dt className="text-ink-3">Divisi</dt>
                  <dd className="text-right">{member?.division?.name || 'Pengurus inti'}</dd>
                </div>
                <div className="flex justify-between gap-3 border-b border-line pb-2">
                  <dt className="text-ink-3">Kelas</dt>
                  <dd className="text-right">{member?.class_name || '-'}</dd>
                </div>
                <div>
                  <dt className="text-ink-3">Surel</dt>
                  <dd className="mt-1 break-all text-ink-2">{user?.email}</dd>
                </div>
              </dl>
            </div>

            <div className="border-l-2 border-forest-soft pl-4 text-xs leading-relaxed text-ink-3">
              Kode presensi hanya berlaku untuk agenda yang sedang berjalan. Jika kode ditolak,
              hubungi koordinator divisi atau sekretariat.
            </div>
          </aside>
        </div>
      )}
    </>
  )
}
