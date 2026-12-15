import { Link, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import { useSiteSettings } from '../lib/siteSettings'

export default function MemberLayout() {
  const { user, logout } = useAuth()
  const { identity } = useSiteSettings()
  const location = useLocation()
  const dashboardLabel =
    user?.role === 'dosen'
      ? 'Dasbor dosen pembina'
      : user?.role === 'anggota'
        ? 'Dasbor anggota'
        : 'Dasbor pengurus'

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line">
        <div className="wrap flex min-h-[68px] flex-wrap items-center justify-between gap-4 py-3">
          <div className="flex items-baseline gap-3">
            <Link to="/" className="font-serif text-2xl leading-none">
              {identity.short}
            </Link>
            <span className="hidden text-[9px] font-bold uppercase tracking-[0.16em] text-ink-3 sm:block">
              {dashboardLabel}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link to="/" className="text-ink-3 underline-offset-4 hover:text-forest hover:underline">
              Lihat situs
            </Link>
            {user?.role === 'admin' ? (
              <Link to="/admin" className="text-forest underline underline-offset-4">
                Panel admin
              </Link>
            ) : null}
            <span className="text-ink-2">{user?.name}</span>
            <Link
              to="/akun"
              className="text-ink-3 underline-offset-4 hover:text-forest hover:underline"
            >
              Akun & sandi
            </Link>
            <button
              type="button"
              onClick={logout}
              className="border border-line-strong px-3 py-1.5 text-ink-2 transition-colors hover:border-ink hover:text-ink"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="wrap py-8 md:py-12">
        <p className="text-xs text-ink-3">
          {identity.name}, periode {identity.period}
          {location.pathname === '/app' ? ', ringkasan kehadiran' : ''}
        </p>
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-line py-6 text-xs text-ink-3">
        <div className="wrap flex flex-wrap justify-between gap-3">
          <span>Dasbor internal. Kode presensi jangan dibagikan ke luar kepengurusan.</span>
          <Link to="/masuk" className="hover:text-forest">
            Bantuan akun
          </Link>
        </div>
      </footer>
    </div>
  )
}
