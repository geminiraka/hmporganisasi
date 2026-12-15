import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react'
import { ErrorNote } from '../components/ui'
import SiteLogo from '../components/SiteLogo'
import { api } from '../lib/api'
import { useAuth } from '../lib/auth'
import { useSiteSettings } from '../lib/siteSettings'

const roleLabels = {
  superadmin: 'Superadmin',
  admin: 'Admin sekretariat',
  pengurus: 'Pengurus',
  dosen: 'Dosen pembina',
  anggota: 'Anggota',
}

function panelFor(role) {
  if (role === 'superadmin') return '/superadmin'
  if (role === 'admin') return '/admin'
  return '/app'
}

function formatDate(value) {
  if (!value) return 'Belum pernah diubah'
  return new Date(value).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export default function Akun() {
  const { user, refresh } = useAuth()
  const { identity } = useSiteSettings()
  const navigate = useNavigate()

  const [values, setValues] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  })
  const [visible, setVisible] = useState({
    current_password: false,
    password: false,
    password_confirmation: false,
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [saving, setSaving] = useState(false)

  const update = (key, value) => setValues((previous) => ({ ...previous, [key]: value }))

  const toggle = (key) => setVisible((previous) => ({ ...previous, [key]: !previous[key] }))

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    setFieldErrors({})
    setSuccess(null)

    try {
      const payload = await api('/me/password', {
        method: 'PUT',
        body: values,
      })
      setSuccess(payload.message)
      setValues({ current_password: '', password: '', password_confirmation: '' })
      await refresh()
    } catch (requestError) {
      setError(requestError)
      setFieldErrors(requestError.errors || {})
    } finally {
      setSaving(false)
    }
  }

  const passwordField = (key, label, hint, autoComplete) => (
    <label className="block">
      <span className="field-label">{label}</span>
      <div className="relative">
        <input
          type={visible[key] ? 'text' : 'password'}
          value={values[key]}
          onChange={(event) => update(key, event.target.value)}
          className={`field pr-12 ${fieldErrors[key] ? 'border-danger' : ''}`}
          autoComplete={autoComplete}
          required
        />
        <button
          type="button"
          onClick={() => toggle(key)}
          aria-label={visible[key] ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
          aria-pressed={visible[key]}
          className="absolute right-1.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink-3 transition-colors hover:text-ink"
        >
          {visible[key] ? <EyeOff size={16} strokeWidth={1.8} /> : <Eye size={16} strokeWidth={1.8} />}
        </button>
      </div>
      {fieldErrors[key] ? <span className="field-error">{fieldErrors[key][0]}</span> : null}
      {hint ? <span className="mt-1 block text-[0.7rem] leading-relaxed text-ink-3">{hint}</span> : null}
    </label>
  )

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-paper-2/90 backdrop-blur-xl">
        <div className="wrap flex min-h-[68px] flex-wrap items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <SiteLogo size="sm" single />
            <div>
              <p className="font-serif text-xl leading-none text-ink">{identity.short}</p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-ink-3">
                Akun & keamanan
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link
              to={panelFor(user?.role)}
              className="inline-flex items-center gap-1.5 text-ink-2 transition-colors hover:text-forest"
            >
              <ArrowLeft size={13} strokeWidth={1.8} />
              Kembali ke panel
            </Link>
            <Link to="/" className="text-ink-3 hover:text-forest">
              Lihat situs
            </Link>
          </div>
        </div>
      </header>

      <main className="wrap max-w-2xl py-8 md:py-12">
        <p className="eyebrow">Kata sandi</p>
        <h1 className="display mt-3 text-[2rem] leading-[1.05] sm:text-4xl">Ganti kata sandi Anda.</h1>
        <p className="mt-3 max-w-[58ch] text-sm leading-relaxed text-ink-2">
          Berlaku untuk semua peran, dari sekretariat sampai anggota. Masukkan sandi lama sekali,
          lalu tentukan sandi baru minimal 8 karakter. Sesi lain akan otomatis dikeluarkan.
        </p>

        <div className="mt-6 grid gap-2 border border-line bg-paper-2 p-4 text-xs text-ink-2 sm:grid-cols-2">
          <p>
            <span className="text-ink-3">Nama</span>
            <br />
            <span className="font-medium">{user?.name}</span>
          </p>
          <p>
            <span className="text-ink-3">Surel</span>
            <br />
            <span className="font-medium break-all">{user?.email}</span>
          </p>
          <p>
            <span className="text-ink-3">Peran</span>
            <br />
            <span className="font-medium">{roleLabels[user?.role] || user?.role}</span>
          </p>
          <p>
            <span className="text-ink-3">Sandi terakhir diubah</span>
            <br />
            <span className="font-medium">{formatDate(user?.password_changed_at)}</span>
          </p>
        </div>

        {success ? (
          <p
            role="status"
            className="mt-5 flex items-start gap-2 border-l-2 border-forest bg-forest-soft/50 px-4 py-3 text-sm"
          >
            <ShieldCheck size={16} strokeWidth={1.8} className="mt-0.5 shrink-0 text-forest" />
            {success}
          </p>
        ) : null}

        {error ? (
          <div className="mt-5">
            <ErrorNote error={error} />
          </div>
        ) : null}

        <form onSubmit={submit} className="mt-6 space-y-4 border border-line bg-paper-2 p-5">
          {passwordField(
            'current_password',
            'Kata sandi saat ini',
            'Dipakai untuk memastikan perubahan dilakukan oleh pemilik akun.',
            'current-password',
          )}
          {passwordField(
            'password',
            'Kata sandi baru',
            'Minimal 8 karakter. Gunakan kombinasi huruf dan angka.',
            'new-password',
          )}
          {passwordField(
            'password_confirmation',
            'Ulangi kata sandi baru',
            'Harus sama dengan kolom di atas.',
            'new-password',
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            <KeyRound size={15} strokeWidth={1.8} />
            {saving ? 'Menyimpan…' : 'Simpan kata sandi baru'}
          </button>
        </form>

        <p className="mt-4 text-[0.7rem] leading-relaxed text-ink-3">
          Lupa sandi lama? Superadmin dapat mengatur ulang sandi dari menu Pengguna; sandi baru
          akan dikirim ke surel akun Anda.
        </p>
      </main>
    </div>
  )
}
