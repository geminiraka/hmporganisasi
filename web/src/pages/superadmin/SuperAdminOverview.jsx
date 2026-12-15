import {
  ArrowUpRight,
  CalendarRange,
  FolderKanban,
  MessageSquare,
  Network,
  Palette,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorNote, Loading } from '../../components/ui'
import { useApi } from '../../lib/useApi'

const statCards = [
  { key: 'users', label: 'Akun pengguna', icon: ShieldCheck },
  { key: 'members', label: 'Anggota tercatat', icon: Users },
  { key: 'divisions', label: 'Divisi', icon: Network },
  { key: 'periods', label: 'Periode', icon: CalendarRange },
  { key: 'programs', label: 'Program', icon: FolderKanban },
  { key: 'aspirations', label: 'Aspirasi', icon: MessageSquare },
]

const shortcuts = [
  {
    to: '/superadmin/pengaturan',
    title: 'Pengaturan situs',
    body: 'Warna, font, ikon, identitas, dan konten beranda.',
    icon: Palette,
    tone: 'bg-signal-soft text-signal-ink',
  },
  {
    to: '/superadmin/pengguna',
    title: 'Kelola pengguna',
    body: 'Buat akun, atur peran, dan hubungkan ke anggota.',
    icon: ShieldCheck,
    tone: 'bg-mint-soft text-forest',
  },
  {
    to: '/superadmin/divisi',
    title: 'Divisi',
    body: 'Tambah, ubah, atau hapus seksi bidang.',
    icon: Network,
    tone: 'bg-[#dcecf7] text-[#1d5b7a]',
  },
  {
    to: '/superadmin/periode',
    title: 'Periode',
    body: 'Atur kepengurusan aktif dan arsip periode.',
    icon: CalendarRange,
    tone: 'bg-[#f5dfe3] text-[#8a3547]',
  },
]

export default function SuperAdminOverview() {
  const { data, loading, error, reload } = useApi('/superadmin/overview')
  const counts = data?.counts
  const settings = data?.settings
  const period = data?.active_period

  return (
    <section>
      <header className="border border-night bg-night p-6 text-paper md:p-8">
        <p className="eyebrow eyebrow-light">
          <Sparkles size={13} strokeWidth={2} />
          Kontrol penuh
        </p>
        <h1 className="display mt-3 max-w-[20ch] text-[clamp(2.1rem,4vw,3.4rem)] text-paper">
          Semua yang tampil di situs, dari satu tempat.
        </h1>
        <p className="mt-4 max-w-[58ch] text-sm leading-relaxed text-paper/60">
          Atur identitas, warna, font, ikon, pengumuman, pengguna, dan seluruh data organisasi.
          Perubahan langsung tampil di portal publik.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/superadmin/pengaturan" className="btn btn-light">
            Buka pengaturan situs
            <ArrowUpRight size={15} strokeWidth={2.2} />
          </Link>
          <Link to="/" className="btn btn-outline-light">
            Lihat hasil di situs
          </Link>
        </div>
      </header>

      {error ? (
        <div className="mt-5">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="mt-6">
          <Loading lines={5} />
        </div>
      ) : (
        <>
          <div className="mt-5 grid grid-cols-2 border-l border-t border-line md:grid-cols-3 xl:grid-cols-6">
            {statCards.map((card) => {
              const Icon = card.icon
              return (
                <div
                  key={card.key}
                  className="border-b border-r border-line bg-paper-2 p-4"
                >
                  <span className="grid h-9 w-9 place-items-center bg-mint-soft text-forest">
                    <Icon size={17} strokeWidth={1.9} />
                  </span>
                  <p className="num mt-3 font-serif text-[2rem] leading-none">
                    {counts?.[card.key] ?? '—'}
                  </p>
                  <p className="mt-1 text-[11px] leading-snug text-ink-3">{card.label}</p>
                </div>
              )
            })}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
            <div>
              <h2 className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-2">
                Pintasan kontrol
              </h2>
              <div className="mt-3 grid border-l border-t border-line sm:grid-cols-2">
                {shortcuts.map((item) => {
                  const Icon = item.icon
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="group flex items-start gap-4 border-b border-r border-line bg-paper-2 p-4 transition-colors hover:bg-paper"
                    >
                      <span className={`grid h-10 w-10 shrink-0 place-items-center ${item.tone}`}>
                        <Icon size={18} strokeWidth={1.9} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-ink group-hover:text-forest">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-[11px] leading-snug text-ink-3">
                          {item.body}
                        </span>
                      </span>
                      <ArrowUpRight
                        size={15}
                        strokeWidth={2}
                        className="ml-auto shrink-0 text-line-strong transition-colors group-hover:text-forest"
                      />
                    </Link>
                  )
                })}
              </div>

              <h2 className="mt-7 text-[10px] font-bold uppercase tracking-[0.16em] text-ink-2">
                Data organisasi
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  ['/superadmin/anggota', 'Anggota'],
                  ['/superadmin/program', 'Program'],
                  ['/superadmin/agenda', 'Agenda'],
                  ['/superadmin/presensi', 'Presensi'],
                  ['/superadmin/kabar', 'Kabar'],
                  ['/superadmin/aspirasi', 'Aspirasi'],
                ].map(([to, label]) => (
                  <Link
                    key={to}
                    to={to}
                    className="inline-flex items-center gap-1.5 border border-line bg-paper-2 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-2 transition-colors hover:border-ink hover:text-ink"
                  >
                    {label}
                    <ArrowUpRight size={12} strokeWidth={2.2} />
                  </Link>
                ))}
              </div>
            </div>

            <aside className="space-y-4">
              <div className="border border-line bg-paper-2 p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink-3">
                  Situs saat ini
                </p>
                <p className="mt-1.5 font-serif text-2xl leading-tight">{settings?.name || '—'}</p>
                <dl className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-4 border-b border-line pb-2">
                    <dt className="text-ink-3">Periode</dt>
                    <dd>{settings?.period || '—'}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-ink-3">Superadmin</dt>
                    <dd>{counts?.superadmins ?? '—'} akun</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[10px] leading-relaxed text-ink-3">
                  Terakhir diubah{' '}
                  {settings?.updated_at
                    ? new Date(settings.updated_at).toLocaleString('id-ID', {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })
                    : '—'}
                </p>
              </div>

              <div className="border border-line bg-paper-3 p-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-forest">
                  Periode aktif
                </p>
                <p className="mt-1.5 font-serif text-2xl leading-tight">
                  {period?.name || 'Belum ada'}
                </p>
                {period ? (
                  <p className="mt-1 text-xs text-ink-2">
                    {period.starts_on} sampai {period.ends_on}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-ink-2">
                    Aktifkan satu periode agar data baru punya tempat.
                  </p>
                )}
                <Link
                  to="/superadmin/periode"
                  className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em] text-forest"
                >
                  Kelola periode
                  <ArrowUpRight size={12} strokeWidth={2.2} />
                </Link>
              </div>
            </aside>
          </div>
        </>
      )}
    </section>
  )
}
