import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Newspaper } from 'lucide-react'
import { ErrorNote, Loading, PageHead } from '../components/ui'
import { useSiteSettings } from '../lib/siteSettings'
import { formatDate, formatTime, readingTime } from '../lib/format'
import { useApi } from '../lib/useApi'

export default function Kabar() {
  const { data, loading, error, reload } = useApi('/posts')
  const { identity } = useSiteSettings()
  const posts = data?.data ?? []
  const [category, setCategory] = useState('Semua')

  const categories = useMemo(() => {
    const set = new Set(posts.map((post) => post.category))
    return ['Semua', ...set]
  }, [posts])

  const filtered = category === 'Semua' ? posts : posts.filter((post) => post.category === category)
  const featured = filtered.find((post) => post.is_featured) || filtered[0]
  const rest = filtered.filter((post) => post.id !== featured?.id)

  return (
    <div className="wrap">
      <PageHead
        title="Kabar dari sekolah"
        intro="Catatan kegiatan, keputusan rapat, dan cerita kecil dari program yang sedang berjalan."
        aside={
          <p className="max-w-[30ch]">
            Ditulis oleh tim Humas dan Media. Koreksi bisa dikirim lewat kotak aspirasi dengan
            kategori Lainnya.
          </p>
        }
      />

      <div className="no-scrollbar my-6 flex gap-1.5 overflow-x-auto rounded-full border border-line bg-paper-2 p-1.5 shadow-sm">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`tab shrink-0 ${category === item ? 'is-active' : ''}`}
          >
            {item}
          </button>
        ))}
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
        <div className="pb-12">
          {featured ? (
            <article className="reveal grid overflow-hidden rounded-[2rem] border border-line bg-paper-2 shadow-card md:grid-cols-[minmax(0,1.55fr)_minmax(0,0.45fr)]">
              <div className="relative p-6 md:p-9">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-16 -top-20 h-48 w-48 rounded-full bg-forest-soft/80 blur-3xl"
                />
                <div className="relative flex flex-wrap items-center gap-3">
                  <span className="chip">{featured.category}</span>
                  <span className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-ink-3">
                    {formatDate(featured.published_at)}
                  </span>
                </div>
                <h2 className="relative mt-4 max-w-[22ch] text-[clamp(1.9rem,4vw,3.1rem)] font-extrabold leading-[1.04]">
                  <Link to={`/kabar/${featured.slug}`} className="transition-colors hover:text-forest">
                    {featured.title}
                  </Link>
                </h2>
                <p className="relative mt-4 max-w-[58ch] leading-relaxed text-ink-2">
                  {featured.excerpt}
                </p>
                <Link
                  to={`/kabar/${featured.slug}`}
                  className="relative mt-6 inline-flex items-center gap-1.5 rounded-full bg-forest-soft px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.08em] text-forest transition-colors hover:bg-forest hover:text-white"
                >
                  Baca catatan lengkap
                  <ArrowUpRight size={13} strokeWidth={2.4} />
                </Link>
              </div>

              <div className="flex flex-col border-t border-line bg-paper/70 p-6 md:border-l md:border-t-0 md:p-7">
                <div className="flex items-start justify-between gap-4">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-signal-soft text-signal-ink">
                    <Newspaper size={19} strokeWidth={1.9} />
                  </span>
                  <span className="text-right text-[9px] font-extrabold uppercase leading-snug tracking-[0.14em] text-ink-3">
                    Catatan
                    <br />
                    unggulan
                  </span>
                </div>

                <dl className="mt-7 text-[11px]">
                  <div className="flex items-baseline justify-between gap-3 border-b border-line pb-2.5">
                    <dt className="uppercase tracking-[0.08em] text-ink-3">Tanggal</dt>
                    <dd className="text-right font-bold text-ink-2">
                      {formatDate(featured.published_at)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 border-b border-line py-2.5">
                    <dt className="uppercase tracking-[0.08em] text-ink-3">Waktu</dt>
                    <dd className="text-right font-bold text-ink-2">
                      {formatTime(featured.published_at)}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="uppercase tracking-[0.08em] text-ink-3">Baca</dt>
                    <dd className="text-right font-bold text-ink-2">{readingTime(featured)}</dd>
                  </div>
                </dl>

                <div className="mt-auto pt-6 text-xs text-ink-3">
                  <p className="font-bold text-ink-2">{featured.author}</p>
                  <p className="mt-1.5 leading-relaxed">
                    Tulisan ini bagian dari arsip kabar periode {identity.period}.
                  </p>
                </div>
              </div>
            </article>
          ) : (
            <p className="rounded-[1.5rem] border border-dashed border-line-strong px-5 py-12 text-center text-sm text-ink-3">
              Belum ada kabar yang dipublikasikan.
            </p>
          )}

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {rest.map((post, index) => (
              <article
                key={post.id}
                className="group reveal flex flex-col rounded-[1.5rem] border border-line bg-paper-2 p-5 shadow-card hover-lift md:p-6"
                style={{ '--reveal-delay': `${(index % 4) * 55}ms` }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-forest-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-forest">
                    {post.category}
                  </span>
                  <span className="text-[9.5px] uppercase tracking-[0.08em] text-ink-3">
                    {formatDate(post.published_at)}
                  </span>
                </div>
                <h2 className="mt-4 text-[1.35rem] font-extrabold leading-[1.15]">
                  <Link to={`/kabar/${post.slug}`} className="transition-colors group-hover:text-forest">
                    {post.title}
                  </Link>
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-2">{post.excerpt}</p>
                <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4 text-[9.5px] uppercase tracking-[0.08em] text-ink-3">
                  <span className="flex items-center gap-2">
                    <span>{post.author}</span>
                    <span className="h-1 w-1 rounded-full bg-line-strong" />
                    <span>{readingTime(post)}</span>
                  </span>
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-forest-soft text-forest transition-colors group-hover:bg-forest group-hover:text-white">
                    <ArrowUpRight size={14} strokeWidth={2.4} />
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
