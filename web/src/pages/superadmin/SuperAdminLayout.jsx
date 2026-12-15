import { useState } from 'react'
import {
  CalendarDays,
  CalendarRange,
  FolderKanban,
  Images,
  LayoutDashboard,
  MessageSquare,
  Network,
  Newspaper,
  Palette,
  ScanLine,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import SiteLogo from '../../components/SiteLogo'
import { useAuth } from '../../lib/auth'
import { useSiteSettings } from '../../lib/siteSettings'

const groups = [
  {
    title: 'Utama',
    items: [
      { to: '/superadmin', label: 'Ringkasan', icon: LayoutDashboard, end: true },
      { to: '/superadmin/pengaturan', label: 'Pengaturan situs', icon: Palette },
      { to: '/superadmin/kartu', label: 'Kartu sorotan', icon: Images },
    ],
  },
  {
    title: 'Akses & struktur',
    items: [
      { to: '/superadmin/pengguna', label: 'Pengguna', icon: ShieldCheck },
      { to: '/superadmin/pendaftaran', label: 'Pendaftaran', icon: UserPlus },
      { to: '/superadmin/divisi', label: 'Divisi', icon: Network },
      { to: '/superadmin/periode', label: 'Periode', icon: CalendarRange },
    ],
  },
  {
    title: 'Data organisasi',
    items: [
      { to: '/superadmin/anggota', label: 'Anggota', icon: Users },
      { to: '/superadmin/program', label: 'Program', icon: FolderKanban },
      { to: '/superadmin/agenda', label: 'Agenda', icon: CalendarDays },
      { to: '/superadmin/presensi', label: 'Presensi', icon: ScanLine },
      { to: '/superadmin/kabar', label: 'Kabar', icon: Newspaper },
      { to: '/superadmin/aspirasi', label: 'Aspirasi', icon: MessageSquare },
    ],
  },
]

const flatNav = groups.flatMap((group) => group.items)

function Navigation({ compact = false }) {
  return groups.map((group) => (
    <div key={group.title} className={compact ? '' : 'mb-5'}>
      <p className="px-4 text-[9px] font-bold uppercase tracking-[0.2em] text-white/35">
        {group.title}
      </p>
      <div className={compact ? 'flex flex-wrap gap-x-4' : 'mt-1.5 space-y-0.5'}>
        {group.items.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                compact
                  ? `flex shrink-0 items-center gap-1.5 border-b-2 px-1 py-2 text-xs transition-colors ${
                      isActive
                        ? 'border-signal text-signal'
                        : 'border-transparent text-white/55 hover:text-white'
                    }`
                  : `flex items-center gap-3 border-l-2 px-4 py-2 text-sm transition-colors ${
                      isActive
                        ? 'border-signal bg-signal/10 text-signal'
                        : 'border-transparent text-white/60 hover:bg-white/5 hover:text-white'
                    }`
              }
            >
              <Icon size={16} strokeWidth={1.6} aria-hidden="true" />
              {item.label}
            </NavLink>
          )
        })}
      </div>
    </div>
  ))
}

export default function SuperAdminLayout() {
  const { user, logout } = useAuth()
  const { identity } = useSiteSettings()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  const current = [...flatNav].reverse().find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to),
  )

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-72 flex-col bg-night lg:flex">
        <div className="border-b border-white/10 px-5 py-5">
          <Link to="/superadmin" className="flex items-center gap-3">
            <SiteLogo size="md" single className="transition-transform duration-300 ease-out hover:scale-105" />
            <span>
              <span className="block font-serif text-2xl leading-none text-white">
                {identity.short}
              </span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.2em] text-signal">
                Panel superadmin
              </span>
            </span>
          </Link>
        </div>

        <nav aria-label="Menu superadmin" className="flex-1 overflow-y-auto py-5">
          <Navigation />
        </nav>

        <div className="border-t border-white/10 px-5 py-4 text-xs text-white/50">
          <p className="font-medium text-white">{user?.name}</p>
          <p className="mt-0.5">{user?.email}</p>
          <button
            type="button"
            onClick={logout}
            className="mt-3 border border-white/15 px-3 py-1.5 text-white/70 transition-colors hover:border-signal hover:text-signal"
          >
            Keluar
          </button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="border-b border-line bg-paper">
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
            <div className="flex items-center gap-3">
              <SiteLogo size="sm" single className="lg:hidden" />
              <div>
                <p className="text-[0.7rem] text-ink-3">Panel superadmin, periode {identity.period}</p>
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
            <nav
              aria-label="Menu superadmin seluler"
              className="border-t border-line bg-night px-4 pb-3 pt-3 md:px-8"
            >
              <Navigation compact />
            </nav>
          ) : null}
        </header>

        <main className="mx-auto w-full max-w-[1240px] px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
