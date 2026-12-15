import { Link, useParams } from 'react-router-dom'
import { ArrowUpLeft } from 'lucide-react'
import { ErrorNote, Loading } from '../components/ui'
import { formatDate, formatTime, readingTime } from '../lib/format'
import { useApi } from '../lib/useApi'

export default function KabarDetail() {
  const { slug } = useParams()
  const { data, loading, error, reload } = useApi(`/posts/${slug}`, [slug])
  const post = data?.data
  const related = data?.related ?? []

  if (loading && !data) {
    return (
      <div className="wrap py-16">
        <Loading lines={8} />
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="wrap py-16">
        <p className="font-serif text-4xl">Catatan tidak ditemukan.</p>
        <p className="mt-3 text-sm text-ink-2">
          Alamat ini mungkin sudah berubah atau tulisannya belum dipublikasikan.
        </p>
        <ErrorNote error={error} onRetry={reload} />
        <Link to="/kabar" className="link mt-6 inline-block text-sm">
          Kembali ke kabar
        </Link>
      </div>
    )
  }

  return (
    <article className="wrap">
      <nav aria-label="Jejak halaman" className="flex items-center gap-2 border-b border-line py-4 text-[9.5px] uppercase tracking-[0.1em] text-ink-3">
        <Link to="/kabar" className="inline-flex items-center gap-1.5 transition-colors hover:text-forest">
          <ArrowUpLeft size={13} strokeWidth={1.7} />
          Kabar
        </Link>
        <span aria-hidden="true">/</span>
        <span>{post.category}</span>
      </nav>

      <header className="relative mt-6 overflow-hidden rounded-[2rem] border border-line bg-paper-2 shadow-card">
        <div aria-hidden="true" className="mesh-soft pointer-events-none absolute inset-0 opacity-80" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-56 w-56 rounded-full bg-mint/50 blur-3xl"
        />
        <div className="relative grid gap-8 px-6 py-9 md:grid-cols-[minmax(0,1.55fr)_minmax(0,0.45fr)] md:items-end md:gap-10 md:px-10 md:py-12">
          <div className="reveal">
            <div className="flex flex-wrap items-center gap-3">
              <span className="chip">{post.category}</span>
              <span className="text-[9.5px] uppercase tracking-[0.1em] text-ink-3">
                {formatDate(post.published_at)}
              </span>
            </div>
            <h1 className="display mt-5 max-w-[24ch] text-[clamp(2.2rem,4.8vw,3.9rem)]">
              {post.title}
            </h1>
            <p className="mt-5 max-w-[58ch] text-[1.02rem] leading-relaxed text-ink-2">
              {post.excerpt}
            </p>
          </div>
          <dl className="reveal rounded-[1.4rem] border border-line bg-paper/75 p-5 text-xs shadow-sm backdrop-blur-sm">
            <div className="flex justify-between gap-4 border-b border-line pb-2">
              <dt className="uppercase tracking-[0.08em] text-ink-3">Penulis</dt>
              <dd className="font-bold">{post.author}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-line py-2">
              <dt className="uppercase tracking-[0.08em] text-ink-3">Waktu</dt>
              <dd>{formatTime(post.published_at)}</dd>
            </div>
            <div className="flex justify-between gap-4 pt-2">
              <dt className="uppercase tracking-[0.08em] text-ink-3">Baca</dt>
              <dd>{readingTime(post)}</dd>
            </div>
          </dl>
        </div>
      </header>

      <div className="grid gap-8 py-8 md:grid-cols-[minmax(0,1fr)_14rem] md:py-12">
        <div className="prose-editorial">
          {post.body.split(/\n{2,}/).map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>
        <aside className="h-fit border-t border-line-strong pt-4 text-xs text-ink-3 md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-2">Arsip kabar</p>
          <p className="mt-3 leading-relaxed">
            Semua catatan disimpan per kategori. Gunakan halaman kabar untuk menyaring tulisan lain.
          </p>
          <Link to="/kabar" className="link mt-3 inline-block font-semibold">
            Lihat semua kabar
          </Link>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="pb-12" aria-label="Bacaan lain">
          <h2 className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-2">
            Bacaan lain
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {related.map((item) => (
              <article
                key={item.id}
                className="group rounded-[1.5rem] border border-line bg-paper-2 p-5 shadow-card transition-shadow duration-300 hover:shadow-lift"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-forest-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-forest">
                    {item.category}
                  </span>
                  <span className="text-[9.5px] uppercase tracking-[0.08em] text-ink-3">
                    {formatDate(item.published_at)}
                  </span>
                </div>
                <h3 className="mt-3 text-xl font-extrabold leading-tight">
                  <Link to={`/kabar/${item.slug}`} className="transition-colors group-hover:text-forest">
                    {item.title}
                  </Link>
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-2">{item.excerpt}</p>
              </article>
            ))}
          </div>
        </section>
      ) : null}
    </article>
  )
}
