import { Link } from 'react-router-dom'
import { ArrowUpRight, AtSign, Compass, Mail, Target } from 'lucide-react'
import { ErrorNote, Loading, PageHead } from '../components/ui'
import { useSiteSettings } from '../lib/siteSettings'
import { useApi } from '../lib/useApi'

export default function Profil() {
  const { data, loading, error, reload } = useApi('/overview')
  const { identity } = useSiteSettings()
  const organization = data?.organization
  const core = data?.core_members ?? []
  const stats = data?.stats

  const missions = organization?.missions ?? [
    'Menyusun program kerja dari kebutuhan siswa.',
    'Menjaga agenda berjalan dengan pembagian tugas yang jelas.',
    'Membuka jalur aspirasi dengan status dan tenggat.',
    'Mendokumentasikan kegiatan agar bisa dievaluasi.',
  ]

  return (
    <div className="wrap">
      <PageHead
        title="Profil dan arah kerja"
        intro="Arah, struktur, dan cara Kabinet Aksara mengambil keputusan."
        aside={
          <dl className="space-y-2">
            <div className="flex justify-between gap-6 border-b border-line pb-2">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">Berdiri</dt>
              <dd className="num">{organization?.founded || 1987}</dd>
            </div>
            <div className="flex justify-between gap-6 border-b border-line pb-2">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">Periode</dt>
              <dd>{organization?.period || identity.period}</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">Sekolah</dt>
              <dd className="text-right">{organization?.school || identity.school}</dd>
            </div>
          </dl>
        }
      />

      <section className="grid gap-8 border-b border-line py-12 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-14 md:py-16">
        <h2 className="display text-[clamp(2rem,3.6vw,3rem)]">Aksara, dalam satu paragraf.</h2>
        <div>
          <p className="max-w-[62ch] text-[1.02rem] leading-[1.8] text-ink-2">
            {organization?.about ||
              'Aksara adalah kabinet OSIS yang bekerja di balik layar kegiatan sekolah: menyusun program, menjaga jalannya agenda, dan memastikan aspirasi siswa punya tempat untuk dijawab.'}
          </p>
          <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-3">
            Periode ini kami menaruh perhatian pada tiga hal: program yang selesai, agenda yang
            tercatat, dan aspirasi yang dijawab. Bukan janji besar, tetapi pekerjaan yang bisa
            diperiksa.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="chip">{stats ? `${stats.members} pengurus` : 'Pengurus aktif'}</span>
            <span className="chip">{stats ? `${stats.divisions} seksi bidang` : 'Seksi bidang'}</span>
            <span className="chip">{stats ? `${stats.running_programs} berjalan` : 'Program berjalan'}</span>
          </div>
        </div>
      </section>

      {error ? (
        <div className="py-8">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="py-8">
          <Loading lines={5} />
        </div>
      ) : null}

      <section className="grid gap-5 py-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
        <div className="mesh-violet relative overflow-hidden rounded-[2rem] p-7 text-paper shadow-lift md:p-9">
          <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-40" />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-14 h-44 w-44 rounded-full bg-signal/25 blur-2xl"
          />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-2xl border border-white/20 bg-white/15">
                <Compass size={16} strokeWidth={2} />
              </span>
              <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-signal">
                Visi
              </h2>
            </div>
            <p className="mt-6 max-w-[34ch] text-[clamp(1.4rem,2.5vw,2rem)] font-extrabold leading-[1.28]">
              {organization?.vision ||
                'Menjadi ruang tumbuh yang terbuka bagi seluruh siswa, dengan program yang terukur dan kepengurusan yang bisa dipertanggungjawabkan.'}
            </p>
            <p className="mt-7 border-t border-white/15 pt-4 text-[11px] leading-relaxed text-paper/50">
              Ditetapkan dalam rapat kerja periode {organization?.period || identity.period}.
            </p>
          </div>
        </div>

        <div className="rounded-[2rem] border border-line bg-paper-2 p-6 shadow-card md:p-8">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.2em] text-signal">Misi</h2>
          <ol className="mt-5 space-y-2.5">
            {missions.map((mission, index) => (
              <li
                key={mission}
                className="flex items-start gap-4 rounded-2xl border border-line bg-paper px-4 py-3.5 transition-colors hover:border-line-strong hover:bg-paper-2"
              >
                <span className="num grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest to-forest-2 text-[10px] font-extrabold text-white">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="text-sm leading-relaxed text-ink-2">{mission}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line py-12 md:py-16">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Cara kami bekerja</p>
            <h2 className="mt-3 display text-[clamp(1.9rem,3.4vw,2.8rem)]">Tiga langkah, satu catatan.</h2>
          </div>
          <Target size={22} strokeWidth={1.4} className="hidden text-forest/40 sm:block" />
        </div>
        <div className="mt-9 grid gap-4 md:grid-cols-3">
          {[
            [
              'Usul dari divisi',
              'Setiap divisi mengusulkan program berdasarkan kebutuhan yang terlihat di kelas dan lingkungan sekolah.',
            ],
            [
              'Rapat koordinasi',
              'Usulan dibahas bersama pengurus inti. Yang lolos harus punya penanggung jawab, jadwal, dan anggaran.',
            ],
            [
              'Laporan dan evaluasi',
              'Setiap program mencatat capaian, kendala, dan sisa anggaran. Hasilnya dibuka di halaman program.',
            ],
          ].map(([title, description], index) => (
            <article
              key={title}
              className="group reveal rounded-[1.5rem] border border-line bg-paper-2 p-6 shadow-card hover-lift"
              style={{ '--reveal-delay': `${index * 60}ms` }}
            >
              <span className="num grid h-9 w-9 place-items-center rounded-2xl bg-forest-soft text-[11px] font-extrabold text-forest">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-4 text-xl font-extrabold leading-tight transition-colors group-hover:text-forest">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-2">{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-t border-line py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line-strong pb-4">
          <h2 className="display text-[clamp(1.9rem,3.4vw,2.8rem)]">Struktur singkat</h2>
          <Link to="/pengurus" className="link inline-flex items-center gap-1.5 text-sm font-semibold">
            Lihat seluruh pengurus
            <ArrowUpRight size={14} strokeWidth={2.2} />
          </Link>
        </div>

        <div className="mt-6 divide-y divide-line overflow-hidden rounded-[1.5rem] border border-line bg-paper-2 shadow-card">
          {core.map((member) => (
            <article
              key={member.id}
              className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-forest-soft/30"
            >
              <div>
                <h3 className="text-sm font-extrabold">{member.name}</h3>
                <p className="mt-0.5 text-xs text-ink-3">
                  {member.position}
                  {member.class_name !== 'Guru' ? `, ${member.class_name}` : ''}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-forest-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-forest">
                {member.division?.short_name || 'Inti'}
              </span>
            </article>
          ))}
        </div>
        <p className="mt-4 text-[10px] uppercase tracking-[0.1em] text-ink-3">
          {stats ? `${stats.members} pengurus aktif di ${stats.divisions} seksi bidang.` : ''}
        </p>
      </section>

      <section className="grid gap-4 border-t border-line py-12 md:grid-cols-3">
        <div className="rounded-[1.5rem] border border-line bg-paper-2 p-6 shadow-card">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-signal-ink">
            Sekretariat
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Ruang OSIS, lantai satu. Buka setiap jam istirahat pertama.
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-line bg-paper-2 p-6 shadow-card">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-signal-ink">
            Alamat
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            {organization?.address || identity.address}
          </p>
        </div>

        <div className="rounded-[1.5rem] border border-line bg-paper-2 p-6 shadow-card">
          <h2 className="text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-signal-ink">
            Kontak
          </h2>
          <ul className="mt-3 space-y-1.5 text-sm leading-relaxed">
            <li>
              <a
                href={`mailto:${organization?.email || identity.email}`}
                className="inline-flex items-center gap-1.5 text-ink-2 transition-colors hover:text-forest"
              >
                <Mail size={14} strokeWidth={1.8} />
                {organization?.email || identity.email}
              </a>
            </li>
            <li>
              <a
                href={`https://instagram.com/${(organization?.instagram || identity.instagram).replace('@', '')}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-ink-2 transition-colors hover:text-forest"
              >
                <AtSign size={14} strokeWidth={1.8} />
                {organization?.instagram || identity.instagram}
              </a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  )
}
