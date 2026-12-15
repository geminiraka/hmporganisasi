import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { ErrorNote } from '../components/ui'
import SiteLogo from '../components/SiteLogo'
import { useSiteSettings } from '../lib/siteSettings'

const demoAccounts = [
  { label: 'Superadmin', email: 'superadmin@kabinetaksara.sch.id', role: 'Kontrol penuh situs' },
  { label: 'Admin sekretariat', email: 'admin@kabinetaksara.sch.id', role: 'Akses penuh panel' },
  { label: 'Ketua umum', email: 'ketua@kabinetaksara.sch.id', role: 'Dasbor pengurus' },
  { label: 'Anggota', email: 'anggota@kabinetaksara.sch.id', role: 'Dasbor anggota' },
]

function panelFor(role) {
  if (role === 'superadmin') return '/superadmin'
  if (role === 'admin') return '/admin'
  return '/app'
}

export default function Masuk() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()
  const { identity } = useSiteSettings()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      navigate(panelFor(user.role), { replace: true })
    }
  }, [user, loading, navigate])

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const account = await login(email.trim(), password)
      navigate(panelFor(account.role), { replace: true })
    } catch (requestError) {
      setError(requestError)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
      <aside className="relative overflow-hidden bg-night px-7 py-8 text-paper md:px-12 md:py-12">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" />

        <div className="relative flex h-full flex-col justify-between">
          <div>
            <Link to="/" className="flex items-center gap-3 font-serif text-2xl leading-none">
              <SiteLogo size="md" />
              {identity.short}
            </Link>
            <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-paper/45">
              Kabinet OSIS {identity.school}
            </p>
          </div>

          <div className="mt-16 max-w-[26ch]">
            <p className="eyebrow eyebrow-light">Akses internal</p>
            <p className="display mt-4 text-[clamp(2.2rem,3.8vw,3.4rem)] leading-[1.02]">
              Catatan kecil yang membuat kerja terlihat.
            </p>
            <p className="mt-5 max-w-[34ch] text-sm leading-relaxed text-paper/60">
              Dasbor ini dipakai pengurus untuk menandai kehadiran, memperbarui program, dan menjawab
              aspirasi siswa.
            </p>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-4 text-[10px] uppercase tracking-[0.1em] text-paper/45">
            <span>Periode {identity.period}</span>
            <Link to="/" className="inline-flex items-center gap-2 text-paper/80 transition-colors hover:text-paper">
              <ArrowLeft size={13} strokeWidth={1.6} />
              Kembali ke situs
            </Link>
          </div>
        </div>
      </aside>

      <main className="flex items-start justify-center px-6 py-10 md:items-center md:px-12 md:py-16">
        <div className="w-full max-w-md">
          <p className="eyebrow">Masuk akun</p>
          <h1 className="display mt-3 text-4xl leading-[1.02] md:text-5xl">Selamat datang kembali.</h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-2">
            Gunakan surel sekolah yang sudah didaftarkan sekretariat. Akun anggota dan pengurus bisa
            melihat presensi masing-masing.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            {error ? <ErrorNote error={error} /> : null}

            <label className="block">
              <span className="field-label">Surel</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field"
                placeholder="nama@kabinetaksara.sch.id"
                autoComplete="email"
                required
              />
            </label>

            <label className="block">
              <span className="field-label">Kata sandi</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="field"
                autoComplete="current-password"
                required
              />
            </label>

            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? 'Memeriksa akun…' : 'Masuk'}
            </button>
          </form>

          <section className="mt-10 border-t border-line-strong pt-5" aria-labelledby="akun-contoh">
            <h2 id="akun-contoh" className="text-[9.5px] font-bold uppercase tracking-[0.14em] text-ink-3">
              Akun contoh untuk mencoba
            </h2>
            <div className="mt-3 border-t border-line">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => {
                    setEmail(account.email)
                    setPassword('aksara2026')
                    setError(null)
                  }}
                  className="flex w-full items-center justify-between gap-4 border-b border-line py-2.5 text-left text-xs transition-colors hover:bg-paper-2"
                >
                  <span>
                    <span className="block font-semibold text-ink">{account.label}</span>
                    <span className="mt-0.5 block text-ink-3">{account.email}</span>
                  </span>
                  <span className="shrink-0 text-[9px] uppercase tracking-[0.08em] text-ink-3">
                    {account.role}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-3 text-[0.7rem] text-ink-3">
              Kata sandi semua akun contoh: aksara2026. Ganti sebelum dipakai sungguhan.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}
