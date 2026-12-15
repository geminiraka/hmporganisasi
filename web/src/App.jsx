import { Link, Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/PublicLayout'
import { memberResource, postResource, programResource, eventResource } from './admin/resources'
import ResourcePage from './admin/ResourcePage'
import { useAuth } from './lib/auth'
import Agenda from './pages/Agenda'
import Akun from './pages/Akun'
import Aspirasi from './pages/Aspirasi'
import Daftar from './pages/Daftar'
import Dashboard from './pages/Dashboard'
import Divisi from './pages/Divisi'
import DivisiDetail from './pages/DivisiDetail'
import Home from './pages/Home'
import Kabar from './pages/Kabar'
import KabarDetail from './pages/KabarDetail'
import Masuk from './pages/Masuk'
import MemberLayout from './pages/MemberLayout'
import Pengurus from './pages/Pengurus'
import Profil from './pages/Profil'
import Program from './pages/Program'
import AdminAspirations from './pages/admin/AdminAspirations'
import AdminLayout from './pages/admin/AdminLayout'
import AdminOverview from './pages/admin/AdminOverview'
import AdminPresensi from './pages/admin/AdminPresensi'
import SuperAdminDivisions from './pages/superadmin/SuperAdminDivisions'
import SuperAdminCards from './pages/superadmin/SuperAdminCards'
import SuperAdminLayout from './pages/superadmin/SuperAdminLayout'
import SuperAdminOverview from './pages/superadmin/SuperAdminOverview'
import SuperAdminPeriods from './pages/superadmin/SuperAdminPeriods'
import SuperAdminRegistrations from './pages/superadmin/SuperAdminRegistrations'
import SuperAdminSettings from './pages/superadmin/SuperAdminSettings'
import SuperAdminUsers from './pages/superadmin/SuperAdminUsers'

function panelFor(role) {
  if (role === 'superadmin') return '/superadmin'
  if (role === 'admin') return '/admin'
  return '/app'
}

function RequireAuth({ role, children }) {
  const { user, loading } = useAuth()
  const allowed = role ? (Array.isArray(role) ? role : [role]) : null

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <p className="text-sm text-ink-3">Memeriksa sesi…</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/masuk" replace />
  }

  if (allowed && !allowed.includes(user.role)) {
    return <Navigate to={panelFor(user.role)} replace />
  }

  return children
}

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <p className="font-serif text-6xl">404</p>
      <h1 className="mt-2 font-serif text-3xl">Halaman tidak ditemukan.</h1>
      <p className="mt-3 max-w-md text-sm text-ink-2">
        Alamat yang dibuka mungkin sudah berubah. Kembali ke beranda atau lihat agenda terbaru.
      </p>
      <div className="mt-6 flex gap-4">
        <Link to="/" className="btn btn-primary">
          Kembali ke beranda
        </Link>
        <Link to="/agenda" className="link self-center text-sm">
          Buka agenda
        </Link>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="profil" element={<Profil />} />
        <Route path="pengurus" element={<Pengurus />} />
        <Route path="divisi" element={<Divisi />} />
        <Route path="divisi/:slug" element={<DivisiDetail />} />
        <Route path="program" element={<Program />} />
        <Route path="agenda" element={<Agenda />} />
        <Route path="kabar" element={<Kabar />} />
        <Route path="kabar/:slug" element={<KabarDetail />} />
        <Route path="aspirasi" element={<Aspirasi />} />
      </Route>

      <Route path="/masuk" element={<Masuk />} />
      <Route path="/daftar" element={<Daftar />} />

      <Route
        path="/akun"
        element={
          <RequireAuth>
            <Akun />
          </RequireAuth>
        }
      />

      <Route
        path="/app"
        element={
          <RequireAuth>
            <MemberLayout />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
      </Route>

      <Route
        path="/admin"
        element={
          <RequireAuth role={['admin', 'superadmin']}>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="anggota" element={<ResourcePage resource={memberResource} />} />
        <Route path="program" element={<ResourcePage resource={programResource} />} />
        <Route path="agenda" element={<ResourcePage resource={eventResource} />} />
        <Route path="presensi" element={<AdminPresensi />} />
        <Route path="kabar" element={<ResourcePage resource={postResource} />} />
        <Route path="aspirasi" element={<AdminAspirations />} />
      </Route>

      <Route
        path="/superadmin"
        element={
          <RequireAuth role="superadmin">
            <SuperAdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<SuperAdminOverview />} />
        <Route path="pengaturan" element={<SuperAdminSettings />} />
        <Route path="pengguna" element={<SuperAdminUsers />} />
        <Route path="pendaftaran" element={<SuperAdminRegistrations />} />
        <Route path="divisi" element={<SuperAdminDivisions />} />
        <Route path="kartu" element={<SuperAdminCards />} />
        <Route path="periode" element={<SuperAdminPeriods />} />
        <Route path="anggota" element={<ResourcePage resource={memberResource} />} />
        <Route path="program" element={<ResourcePage resource={programResource} />} />
        <Route path="agenda" element={<ResourcePage resource={eventResource} />} />
        <Route path="presensi" element={<AdminPresensi />} />
        <Route path="kabar" element={<ResourcePage resource={postResource} />} />
        <Route path="aspirasi" element={<AdminAspirations />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
