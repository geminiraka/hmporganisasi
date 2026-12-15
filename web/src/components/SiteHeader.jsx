import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, LayoutDashboard, LogIn, Menu, X } from 'lucide-react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { navLinks } from '../content/site'
import { useAuth } from '../lib/auth'
import { useSiteSettings } from '../lib/siteSettings'
import SiteLogo from './SiteLogo'

function dashboardFor(role) {
  if (role === 'superadmin') return { to: '/superadmin', label: 'Panel superadmin' }
  if (role === 'admin') return { to: '/admin', label: 'Panel pengurus' }
  return { to: '/app', label: 'Dasbor saya' }
}

function isExternal(url) {
  return /^https?:\/\//.test(url || '')
}

function CtaLink({ to, className, children }) {
  if (!to) return null
  if (isExternal(to)) {
    return (
      <a href={to} target="_blank" rel="noreferrer" className={className}>
        {children}
      </a>
    )
  }
  return (
    <Link to={to} className={className}>
      {children}
    </Link>
  )
}

export default function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()
  const { user } = useAuth()
  const { identity, content } = useSiteSettings()
  const openRef = useRef(open)

  const autohide = content.navbar_autohide !== false
  const showLogin = content.navbar_show_login !== false
  const ctaLabel = content.navbar_cta_label || ''
  const ctaUrl = content.navbar_cta_url || ''

  useEffect(() => {
    openRef.current = open
    if (open) setHidden(false)
  }, [open])

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    let lastY = window.scrollY
    let ticking = false

    const update = () => {
      const y = Math.max(0, window.scrollY)
      setScrolled(y > 6)

      if (!autohide) {
        setHidden(false)
        lastY = y
        ticking = false
        return
      }

      if (y < 96) {
        setHidden(false)
      } else if (Math.abs(y - lastY) > 6) {
        if (y > lastY && !openRef.current) {
          setHidden(true)
        } else if (y < lastY) {
          setHidden(false)
        }
        lastY = y
      }

      ticking = false
    }

    const onScroll = () => {
      if (!ticking) {
        ticking = true
        window.requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [autohide])

  const dashboard = dashboardFor(user?.role)

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl transition-[transform,background-color,border-color,box-shadow] duration-300 ease-out ${
        hidden && !open ? '-translate-y-full' : 'translate-y-0'
      } ${
        scrolled
          ? 'border-line bg-paper-2/95 shadow-[0_20px_45px_-38px_rgba(28,16,53,0.55)]'
          : 'border-transparent bg-paper-2/85'
      }`}
    >
      <div className="wrap flex h-[76px] items-center justify-between gap-5">
        <Link
          to="/"
          aria-label={`${identity.name}, kembali ke beranda`}
          className="group flex items-center gap-3"
        >
          <SiteLogo
            size="md"
            className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105"
          />
          <span className="min-w-0">
            <span className="block text-[1.42rem] font-extrabold leading-[0.95] tracking-[-0.03em] text-ink">
              {identity.short}
            </span>
            <span className="mt-1.5 block text-[8.5px] font-extrabold uppercase leading-none tracking-[0.22em] text-ink-3">
              Kabinet OSIS · {identity.period}
            </span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 xl:flex">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-[0.07em] transition-colors duration-200 ${
                  isActive
                    ? 'bg-forest text-white shadow-[0_10px_20px_-14px_rgba(67,18,143,0.8)]'
                    : 'text-ink-2 hover:bg-forest-soft hover:text-forest'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          {showLogin ? (
            user ? (
              <Link
                to={dashboard.to}
                className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-ink-2 transition-colors hover:bg-forest-soft hover:text-forest sm:inline-flex"
              >
                <LayoutDashboard size={14} strokeWidth={2} />
                {dashboard.label}
              </Link>
            ) : (
              <Link
                to="/masuk"
                className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-ink-2 transition-colors hover:bg-forest-soft hover:text-forest sm:inline-flex"
              >
                <LogIn size={14} strokeWidth={2} />
                Masuk
              </Link>
            )
          ) : null}

          {ctaLabel ? (
            <CtaLink to={ctaUrl} className="btn btn-primary hidden !px-5 !py-2.5 text-xs sm:inline-flex">
              {ctaLabel}
              <ArrowUpRight size={14} strokeWidth={2.4} />
            </CtaLink>
          ) : null}

          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-line-strong text-ink transition-colors hover:border-forest hover:bg-forest-soft hover:text-forest xl:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="menu-seluler"
            aria-label={open ? 'Tutup menu' : 'Buka menu'}
          >
            {open ? <X size={19} strokeWidth={2} /> : <Menu size={19} strokeWidth={2} />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="menu-seluler"
          aria-label="Navigasi seluler"
          className="no-scrollbar animate-dropdown absolute inset-x-0 top-full max-h-[calc(100vh-76px)] overflow-y-auto border-b border-line bg-paper-2 shadow-lift xl:hidden"
        >
          <div className="wrap py-5">
            <div className="grid grid-cols-2 gap-2">
              {navLinks.map((item, index) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 rounded-2xl border px-3.5 py-3 transition-colors ${
                      isActive
                        ? 'border-forest bg-forest text-white'
                        : 'border-line bg-paper text-ink-2 hover:border-line-strong hover:bg-forest-soft/70 hover:text-forest'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`num grid h-6 w-6 shrink-0 place-items-center rounded-full text-[9px] font-extrabold ${
                          isActive ? 'bg-white/20 text-white' : 'bg-forest-soft text-forest'
                        }`}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-extrabold uppercase tracking-[0.07em]">
                        {item.label}
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              {ctaLabel ? (
                <CtaLink to={ctaUrl} className="btn btn-mint w-full">
                  {ctaLabel}
                  <ArrowUpRight size={15} strokeWidth={2.4} />
                </CtaLink>
              ) : null}
              {showLogin ? (
                <NavLink
                  to={user ? dashboard.to : '/masuk'}
                  className="btn btn-secondary w-full"
                >
                  {user ? dashboard.label : 'Masuk akun'}
                </NavLink>
              ) : null}
            </div>
          </div>
        </nav>
      ) : null}
    </header>
  )
}
