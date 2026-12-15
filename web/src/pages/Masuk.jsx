import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { ErrorNote } from '../components/ui'
import SiteLogo from '../components/SiteLogo'
import { useSiteSettings } from '../lib/siteSettings'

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
  const [showPassword, setShowPassword] = useState(false)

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
    <div className="fixed inset-0 grid overflow-hidden bg-paper lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden h-full overflow-hidden bg-night px-10 py-10 text-paper lg:flex lg:flex-col xl:px-14">
        <div className="grid-lines pointer-events-none absolute inset-0 opacity-30" />

        <div className="relative flex h-full flex-col justify-between">
          <div>
            <Link to="/" className="flex items-center gap-3 font-serif text-2xl leading-none">
              <SiteLogo size="md" single className="transition-transform duration-300 ease-out hover:scale-105" />
              {identity.short}
            </Link>
            <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-paper/45">
              Kabinet OSIS {identity.school}
            </p>
          </div>

          <div className="mt-12 max-w-[26ch]">
            <p className="eyebrow eyebrow-light">Akses internal</p>
            <p className="display mt-4 text-[clamp(2.1rem,3.4vw,3.1rem)] leading-[1.02]">
              Catatan kecil yang membuat kerja terlihat.
            </p>
            <p className="mt-5 max-w-[34ch] text-sm leading-relaxed text-paper/60">
              Dasbor ini dipakai pengurus, dosen pembina, dan anggota untuk menandai kehadiran,
              memperbarui program, dan menjawab aspirasi.
            </p>
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-paper/15 pt-4 text-[10px] uppercase tracking-[0.1em] text-paper/45">
            <span>Periode {identity.period}</span>
            <Link to="/" className="inline-flex items-center gap-2 text-paper/80 transition-colors hover:text-paper">
              <ArrowLeft size={13} strokeWidth={1.6} />
              Kembali ke situs
            </Link>
          </div>
        </div>
      </aside>

      <main className="flex h-full min-h-0 items-center justify-center overflow-hidden px-5 py-6 sm:px-8 lg:px-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between gap-4 lg:hidden">
            <Link to="/" className="flex items-center gap-2.5 font-serif text-xl leading-none">
              <SiteLogo size="sm" single />
              {identity.short}
            </Link>
            <Link
              to="/"
              className="inline-flex shrink-0 items-center gap-1.5 text-[9px] font-bold uppercase tracking-[0.1em] text-ink-3"
            >
              <ArrowLeft size={12} strokeWidth={1.8} />
              Kembali
            </Link>
          </div>

          <p className="eyebrow">Masuk akun</p>
          <h1 className="display mt-2 text-[2.15rem] leading-[1.03] sm:text-4xl lg:text-[3rem]">
            Selamat datang kembali.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-2">
            Gunakan surel yang sudah didaftarkan sekretariat. Akun pengurus, dosen, dan anggota
            bisa melihat presensi masing-masing.
          </p>

          <form onSubmit={submit} className="mt-5 space-y-4">
            {error ? <ErrorNote error={error} /> : null}

            <label className="block">
              <span className="field-label">Surel</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="field"
                placeholder="nama@hmpppkn.ac.id"
                autoComplete="email"
                required
              />
            </label>

            <label className="block">
              <span className="field-label">Kata sandi</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="field pr-12"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  aria-pressed={showPassword}
                  title={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-3 transition-colors hover:text-ink"
                >
                  {showPassword ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
                </button>
              </div>
              <span className="mt-1 block text-[0.7rem] leading-relaxed text-ink-3">
                Sandi disembunyikan secara default. Tekan ikon mata hanya bila Anda ingin
                memeriksanya; jangan tampilkan di tempat umum.
              </span>
            </label>

            <button type="submit" className="btn btn-primary w-full" disabled={submitting}>
              {submitting ? 'Memeriksa akun…' : 'Masuk'}
            </button>
          </form>

          <p className="login-footnote mt-5 border-t border-line pt-3 text-[0.7rem] leading-relaxed text-ink-3">
            Belum punya akun?{' '}
            <Link to="/daftar" className="font-bold text-forest underline-offset-4 hover:underline">
              Ajukan pendaftaran
            </Link>
            . Pendaftaran disetujui superadmin, lalu akun dan sandi dikirim ke surel Anda.
          </p>
        </div>
      </main>
    </div>
  )
}
