import { useState } from 'react'
import {
  CalendarDays,
  FolderKanban,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  ScanLine,
  Users,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import SiteLogo from '../../components/SiteLogo'
import { useAuth } from '../../lib/auth'
import { useSiteSettings } from '../../lib/siteSettings'

const nav = [
  { to: '/admin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
  { to: '/admin/anggota', label: 'Anggota', icon: Users },
  { to: '/admin/program', label: 'Program', icon: FolderKanban },
  { to: '/admin/agenda', label: 'Agenda', icon: CalendarDays },
  { to: '/admin/presensi', label: 'Presensi', icon: ScanLine },
  { to: '/admin/kabar', label: 'Kabar', icon: Newspaper },
  { to: '/admin/aspirasi', label: 'Aspirasi', icon: MessageSquare },
]

function Navigation({ compact = false }) {
  return nav.map((item) => {
    const Icon = item.icon
    return (
      <NavLink
        key={item.to}
        to={item.to}
        end={item.end}
        className={({ isActive }) =>
          compact
            ? `flex shrink-0 items-center gap-2 border-b-2 px-1 py-2.5 text-xs transition-colors ${
                isActive
                  ? 'border-forest font-medium text-forest'
                  : 'border-transparent text-ink-3 hover:text-ink'
              }`
            : `flex items-center gap-3 border-l-2 px-4 py-2.5 text-sm transition-colors ${
                isActive
                  ? 'border-signal bg-paper/10 text-paper'
                  : 'border-transparent text-forest-soft hover:bg-paper/5 hover:text-paper'
              }`
        }
      >
        <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
        {item.label}
      </NavLink>
    )
  })
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const { identity } = useSiteSettings()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const current = [...nav].reverse().find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  )

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-forest-2 lg:flex">
        <div className="border-b border-forest px-6 py-5">
          <Link to="/admin" className="group flex items-center gap-3">
            <SiteLogo size="sm" single className="transition-transform duration-300 ease-out group-hover:scale-110" />
            <span className="font-serif text-2xl leading-none text-paper">{identity.short}</span>
          </Link>
          <p className="mt-1 text-[0.7rem] text-forest-soft/80">Panel pengurus</p>
        </div>

        <nav aria-label="Menu panel" className="flex-1 space-y-1 py-5">
          <Navigation />
        </nav>

        <div className="border-t border-forest px-5 py-4 text-xs text-forest-soft/80">
          <p className="font-medium text-paper">{user?.name}</p>
          <p className="mt-0.5">{user?.role === 'admin' ? 'Akses penuh' : 'Pengurus'}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link to="/" className="text-paper/80 hover:text-paper">
              Lihat situs
            </Link>
            <button type="button" onClick={logout} className="text-paper/80 hover:text-paper">
              Keluar
            </button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="border-b border-line bg-paper">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
            <div className="flex items-center gap-3">
              <SiteLogo size="sm" single className="lg:hidden" />
              <div>
                <p className="text-[0.7rem] text-ink-3">Panel pengurus, periode {identity.period}</p>
                <p className="font-serif text-xl leading-tight">{current?.label || 'Panel'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="hidden text-ink-2 sm:block">{user?.name}</span>
              <Link
                to="/akun"
                className="text-ink-3 underline-offset-4 hover:text-forest hover:underline"
              >
                Akun & sandi
              </Link>
              <Link
                to="/"
                className="border border-line-strong px-3 py-1.5 text-ink-2 transition-colors hover:border-ink hover:text-ink"
              >
                Lihat situs
              </Link>
              <button
                type="button"
                onClick={logout}
                className="border border-transparent px-2 py-1.5 text-ink-3 transition-colors hover:text-ink"
              >
                Keluar
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-line px-4 md:px-8 lg:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-expanded={menuOpen}
              className="py-2 text-xs font-medium text-forest"
            >
              {menuOpen ? 'Tutup menu' : 'Buka menu'}
            </button>
            <span className="text-[0.7rem] text-ink-3">{current?.label}</span>
          </div>

          {menuOpen ? (
            <nav aria-label="Menu panel seluler" className="flex flex-wrap gap-x-5 border-t border-line px-4 pb-2 md:px-8">
              <Navigation compact />
            </nav>
          ) : null}
        </header>

        <main className="mx-auto w-full max-w-[1180px] px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
