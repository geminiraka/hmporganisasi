import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { interpolate, useSiteSettings } from '../lib/siteSettings'
import { useParallax } from '../lib/useParallax'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return null
}

function ScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0)
    }

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[3px] bg-transparent">
      <div
        className="h-full origin-left bg-gradient-to-r from-signal via-mint to-forest transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  )
}

function FloatingAspirasi() {
  const [visible, setVisible] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setVisible(window.scrollY > 620 && window.scrollY < max - 260)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  if (pathname.startsWith('/aspirasi')) return null

  return (
    <Link
      to="/aspirasi"
      aria-label="Tulis aspirasi"
      className={`group fixed bottom-5 right-4 z-40 hidden items-center gap-2 rounded-full border border-white/15 bg-gradient-to-r from-forest to-forest-2 p-3 text-xs font-extrabold text-white shadow-lift transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_28px_60px_-22px_rgba(157,20,36,0.7)] sm:right-5 sm:inline-flex sm:gap-2.5 sm:py-3 sm:pl-4 sm:pr-5 ${
        visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-5 opacity-0'
      }`}
    >
      <span className="relative flex h-2.5 w-2.5">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-signal opacity-70" />
        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-signal" />
      </span>
      <span className="hidden sm:inline">Tulis aspirasi</span>
      <ArrowUpRight
        size={15}
        strokeWidth={2.4}
        className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </Link>
  )
}

function useReveal(pathname) {
  useEffect(() => {
    const root = document.getElementById('konten')
    if (!root) return undefined

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const elements = root.querySelectorAll('.reveal')

    if (prefersReduced) {
      elements.forEach((element) => element.classList.add('is-visible'))
      return undefined
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    const observeAll = () => {
      root.querySelectorAll('.reveal:not(.is-visible)').forEach((element) => observer.observe(element))
    }

    observeAll()
    const mutation = new MutationObserver(observeAll)
    mutation.observe(root, { childList: true, subtree: true })

    return () => {
      observer.disconnect()
      mutation.disconnect()
    }
  }, [pathname])
}

export default function PublicLayout() {
  const { pathname } = useLocation()
  const { content, identity } = useSiteSettings()
  useReveal(pathname)
  useParallax(
    content.parallax_enabled !== false,
    Number(content.parallax_strength) || 18,
  )

  return (
    <div className="min-h-screen">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-full focus:border focus:border-paper/30 focus:bg-forest focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-paper"
      >
        Lompat ke konten
      </a>
      <ScrollToTop />
      <ScrollProgress />
      {content.announcement_enabled && content.announcement_text ? (
        <div className="bg-gradient-to-r from-forest to-forest-2 text-paper">
          <div className="wrap flex items-center justify-center gap-3 px-4 py-2 text-center text-[9.5px] font-extrabold uppercase tracking-[0.14em] md:py-2.5">
            <span>{interpolate(content.announcement_text, identity)}</span>
            {content.announcement_url ? (
              <a href={content.announcement_url} className="text-signal underline underline-offset-4">
                baca selengkapnya
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
      <SiteHeader />
      <main id="konten">
        <Outlet />
      </main>
      <SiteFooter />
      <FloatingAspirasi />
    </div>
  )
}
