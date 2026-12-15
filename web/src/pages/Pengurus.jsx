import { useMemo, useState } from 'react'
import { Clock, MapPin, Search } from 'lucide-react'
import { PageHead, ErrorNote, Loading } from '../components/ui'
import MemberPortrait from '../components/MemberPortrait'
import { useSiteSettings } from '../lib/siteSettings'
import { useApi } from '../lib/useApi'

function MemberRow({ member, showDivision = false }) {
  return (
    <article className="flex items-start gap-4 border-b border-line px-4 py-4 last:border-b-0">
      <MemberPortrait
        member={member}
        ratio="aspect-square"
        className="w-12 shrink-0 rounded-xl border border-line"
        initialsSize="text-lg"
      />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-extrabold leading-snug">{member.name}</h3>
        <p className="mt-0.5 text-xs text-ink-2">
          {member.position}
          {showDivision && member.division ? `, ${member.division.short_name}` : ''}
        </p>
        <p className="mt-1 text-[0.7rem] text-ink-3">
          Kelas {member.class_name}
          {member.bio ? <span className="block max-w-[52ch] pt-1">{member.bio}</span> : null}
        </p>
      </div>
    </article>
  )
}

export default function Pengurus() {
  const { data, loading, error, reload } = useApi('/members')
  const { identity } = useSiteSettings()
  const [query, setQuery] = useState('')
  const [divisionSlug, setDivisionSlug] = useState('all')

  const members = data?.data ?? []

  const divisions = useMemo(() => {
    const map = new Map()
    members.forEach((member) => {
      if (member.division) map.set(member.division.slug, member.division)
    })
    return [...map.values()]
  }, [members])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    return members.filter((member) => {
      const matchDivision = divisionSlug === 'all' || member.division?.slug === divisionSlug
      const matchTerm =
        !term ||
        member.name.toLowerCase().includes(term) ||
        member.position.toLowerCase().includes(term) ||
        member.class_name.toLowerCase().includes(term)
      return matchDivision && matchTerm
    })
  }, [members, query, divisionSlug])

  const core = members.filter((member) => ['inti', 'pembina'].includes(member.tier))
  const pembina = members.find((member) => member.tier === 'pembina')
  const isFiltering = Boolean(query.trim()) || divisionSlug !== 'all'

  const grouped = useMemo(() => {
    const groups = new Map()
    filtered
      .filter((member) => ['koordinator', 'anggota'].includes(member.tier))
      .forEach((member) => {
        const key = member.division?.slug || 'lainnya'
        if (!groups.has(key)) {
          groups.set(key, {
            division: member.division || { name: 'Lainnya', slug: 'lainnya', short_name: 'Lain' },
            members: [],
          })
        }
        groups.get(key).members.push(member)
      })
    return [...groups.values()]
  }, [filtered])

  return (
    <div className="wrap">
      <PageHead
        title="Kepengurusan"
        intro={`Nama, jabatan, dan seksi bidang untuk periode ${identity.period}.`}
        aside={
          <dl className="space-y-2">
            <div className="flex items-baseline justify-between gap-6 border-b border-line pb-2">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                Pengurus aktif
              </dt>
              <dd className="num display text-2xl font-extrabold leading-none">
                {members.length || '…'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-6 border-b border-line pb-2">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                Seksi bidang
              </dt>
              <dd className="num display text-2xl font-extrabold leading-none">
                {divisions.length || '…'}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-6">
              <dt className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-ink-3">
                Pembina
              </dt>
              <dd className="text-right text-sm font-medium">{pembina?.name || 'Belum ditetapkan'}</dd>
            </div>
          </dl>
        }
      />

      <section
        aria-label="Pencarian pengurus"
        className="my-6 rounded-[1.5rem] border border-line bg-paper-2 p-5 shadow-card"
      >
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem] md:items-end">
          <label className="block w-full max-w-sm">
            <span className="field-label">Cari nama, jabatan, atau kelas</span>
            <span className="relative block">
              <Search
                size={15}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-3"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Contoh: koordinator atau XI MIPA"
                className="field pl-10"
              />
            </span>
          </label>

          <label className="block w-full">
            <span className="field-label">Seksi bidang</span>
            <select
              value={divisionSlug}
              onChange={(event) => setDivisionSlug(event.target.value)}
              className="field"
            >
              <option value="all">Semua seksi bidang</option>
              {divisions.map((division) => (
                <option key={division.slug} value={division.slug}>
                  {division.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {error ? (
        <div className="py-8">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <div className="py-8">
          <Loading lines={6} />
        </div>
      ) : isFiltering ? (
        <section className="py-8">
          <p className="rounded-full bg-forest-soft px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-forest">
            {filtered.length} orang ditemukan
            {divisionSlug !== 'all'
              ? ` di ${divisions.find((division) => division.slug === divisionSlug)?.name}`
              : ''}
            {query.trim() ? ` untuk "${query.trim()}"` : ''}.
          </p>
          <div className="mt-4 overflow-hidden rounded-[1.5rem] border border-line bg-paper-2 shadow-card">
            {filtered.map((member) => (
              <MemberRow key={member.id} member={member} showDivision />
            ))}
          </div>
          {filtered.length === 0 ? (
            <p className="mt-4 rounded-[1.4rem] border border-dashed border-line-strong px-5 py-8 text-sm text-ink-3">
              Tidak ada nama yang cocok. Coba kata kunci lain atau pilih semua seksi bidang.
            </p>
          ) : null}
        </section>
      ) : (
        <>
          <section className="py-10 md:py-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Pengurus inti dan pembina</p>
                <h2 className="display mt-4 text-[clamp(1.9rem,3.4vw,2.7rem)]">
                  Yang menjaga arah.
                </h2>
              </div>
              <p className="max-w-[38ch] text-sm leading-relaxed text-ink-2">
                Pengurus inti dan pembina bekerja lintas divisi agar keputusan tetap tercatat.
              </p>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-4">
              {core.map((member) => (
                <article
                  key={member.id}
                  className="group overflow-hidden rounded-[1.5rem] border border-line bg-paper-2 p-3 shadow-card transition-shadow duration-300 hover:shadow-lift"
                >
                  <MemberPortrait
                    member={member}
                    ratio="aspect-square"
                    className="rounded-[1.15rem] border border-line"
                  />
                  <h3 className="mt-3 px-1 text-sm font-extrabold leading-snug transition-colors group-hover:text-forest">
                    {member.name}
                  </h3>
                  <p className="mt-1 px-1 text-[11px] font-bold leading-snug text-signal-ink">
                    {member.position}
                  </p>
                  <p className="mt-1 px-1 text-[0.7rem] text-ink-3">{member.class_name}</p>
                </article>
              ))}

              <div className="mesh-violet relative flex min-h-[14rem] flex-col justify-between overflow-hidden rounded-[1.5rem] p-5 text-paper shadow-card">
                <div aria-hidden="true" className="grid-lines absolute inset-0 opacity-40" />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full bg-signal/30 blur-2xl"
                />
                <div className="relative flex items-start justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-2xl border border-white/20 bg-white/15">
                    <MapPin size={18} strokeWidth={2} />
                  </span>
                  <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-paper/50">
                    Sekretariat
                  </span>
                </div>
                <div className="relative">
                  <p className="text-[1.05rem] font-extrabold leading-snug">
                    Ruang OSIS, lantai satu.
                  </p>
                  <p className="mt-2 flex items-center gap-1.5 text-[11px] leading-relaxed text-paper/60">
                    <Clock size={12} strokeWidth={2} />
                    Buka setiap jam istirahat pertama.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="pb-12">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">Koordinator dan anggota</p>
                <h2 className="display mt-4 text-[clamp(1.9rem,3.4vw,2.7rem)]">
                  {divisions.length || 'Setiap'} ruang kerja.
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-ink-2">
                Setiap seksi bidang bekerja dengan koordinator masing-masing. Buka halaman divisi
                untuk melihat program dan fokus kerjanya.
              </p>
            </div>

            <div className="mt-7 space-y-5">
              {grouped.map((group) => (
                <div
                  key={group.division.slug}
                  className="overflow-hidden rounded-[1.5rem] border border-line bg-paper-2 shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-forest-soft/50 px-5 py-4">
                    <h2 className="text-[1.05rem] font-extrabold leading-tight">
                      {group.division.name}
                    </h2>
                    <p className="num rounded-full bg-paper px-3 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-ink-3">
                      {group.members.length} orang
                    </p>
                  </div>
                  <div className="grid md:grid-cols-2 md:gap-x-6">
                    {group.members.map((member) => (
                      <MemberRow key={member.id} member={member} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
