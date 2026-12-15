import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import MemberPortrait from '../components/MemberPortrait'
import { ErrorNote, Loading, PageHead, SectionHead, Status } from '../components/ui'
import { useApi } from '../lib/useApi'

const tierOrder = { koordinator: 0, inti: 1, pembina: 2, anggota: 3 }

function BackLink() {
  return (
    <Link
      to="/divisi"
      className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-paper-2 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-2 shadow-sm transition-colors hover:border-forest hover:bg-forest-soft hover:text-forest"
    >
      <ArrowLeft size={14} strokeWidth={2} />
      Kembali ke daftar divisi
    </Link>
  )
}

export default function DivisiDetail() {
  const { slug } = useParams()
  const { data, loading, error, reload } = useApi(`/divisions/${slug}`)

  const division = data?.division
  const programs = data?.programs ?? []
  const members = [...(division?.members ?? [])].sort(
    (first, second) =>
      (tierOrder[first.tier] ?? 9) - (tierOrder[second.tier] ?? 9) ||
      first.sort_order - second.sort_order,
  )

  return (
    <div className="wrap">
      <div className="pt-6">
        <BackLink />
      </div>

      {error ? (
        <div className="py-8">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="py-8">
          <Loading lines={8} />
        </div>
      ) : division ? (
        <>
          <PageHead
            eyebrow={`Divisi ${String(division.sort_order).padStart(2, '0')} · ${division.short_name}`}
            title={division.name}
            intro={division.description}
            aside={
              <dl className="space-y-2">
                <div className="flex items-baseline justify-between gap-6 border-b border-line pb-2">
                  <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                    Koordinator
                  </dt>
                  <dd className="text-right text-sm font-medium">
                    {division.coordinator?.name || 'Belum ditetapkan'}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-6 border-b border-line pb-2">
                  <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                    Anggota
                  </dt>
                  <dd className="num font-serif text-2xl leading-none">{division.members_count}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-6 border-b border-line pb-2">
                  <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                    Program
                  </dt>
                  <dd className="num font-serif text-2xl leading-none">{division.programs_count}</dd>
                </div>
                <p className="pt-2 text-xs leading-relaxed text-ink-3">{division.focus}</p>
              </dl>
            }
          />

          <section className="py-10 md:py-12">
            <SectionHead
              eyebrow="Anggota divisi"
              title="Nama di balik ruang kerja ini."
              description={`Setiap anggota ${division.short_name} tercatat dengan nama, jabatan, dan NIM.`}
              action={
                <span className="num text-[10px] uppercase tracking-[0.12em] text-ink-3">
                  {members.length} orang
                </span>
              }
            />

            {members.length > 0 ? (
              <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {members.map((member) => (
                  <article
                    key={member.id}
                    className="group overflow-hidden rounded-[1.5rem] border border-line bg-paper-2 p-3 shadow-card transition-shadow duration-300 hover:shadow-lift"
                  >
                    <MemberPortrait
                      member={member}
                      ratio="aspect-[4/5]"
                      className="rounded-[1.15rem] border border-line"
                    />
                    <h3 className="mt-3 px-1 text-sm font-extrabold leading-snug transition-colors group-hover:text-forest">
                      {member.name}
                    </h3>
                    <p className="mt-1 px-1 text-[11px] leading-snug text-signal-ink">
                      {member.position}
                    </p>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-line px-1 pt-2">
                      <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-ink-3">
                        NIM
                      </span>
                      <span className="num text-[11px] text-ink-2">{member.nis || '—'}</span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-6 rounded-[1.4rem] border border-dashed border-line-strong px-5 py-8 text-sm text-ink-3">
                Belum ada anggota yang tercatat di divisi ini.
              </p>
            )}
          </section>

          <section className="pb-12">
            <SectionHead
              eyebrow="Program divisi"
              title="Yang sedang dikerjakan."
              description={division.focus}
              action={
                <span className="num text-[10px] uppercase tracking-[0.12em] text-ink-3">
                  {programs.length} program
                </span>
              }
            />

            {programs.length > 0 ? (
              <div className="mt-7 space-y-3">
                {programs.map((program) => (
                  <article
                    key={program.id}
                    className="grid gap-4 rounded-[1.4rem] border border-line bg-paper-2 p-5 shadow-card transition-shadow duration-300 hover:shadow-lift md:grid-cols-[minmax(0,1fr)_9rem] md:items-center"
                  >
                    <div>
                      <h3 className="text-sm font-extrabold leading-snug">{program.title}</h3>
                      <p className="mt-1 max-w-[62ch] text-xs leading-relaxed text-ink-3">
                        {program.summary}
                      </p>
                      <span className="mt-3 block h-1.5 w-full max-w-[18rem] overflow-hidden rounded-full bg-paper-3">
                        <span
                          className="block h-full rounded-full bg-gradient-to-r from-forest to-mint-strong"
                          style={{ width: `${program.progress}%` }}
                        />
                      </span>
                    </div>
                    <div className="flex items-center gap-3 md:flex-col md:items-end md:gap-2">
                      <Status value={program.status} />
                      <span className="num text-[11px] font-bold text-ink-3">
                        {program.progress}%
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <p className="mt-6 rounded-[1.4rem] border border-dashed border-line-strong px-5 py-8 text-sm text-ink-3">
                Belum ada program yang dicatat untuk divisi ini.
              </p>
            )}

            <div className="mt-8">
              <Link to="/pengurus" className="btn btn-secondary">
                Lihat seluruh kepengurusan
                <ArrowUpRight size={14} strokeWidth={2} />
              </Link>
            </div>
          </section>
        </>
      ) : (
        <p className="py-8 text-sm text-ink-3">Divisi tidak ditemukan.</p>
      )}
    </div>
  )
}
