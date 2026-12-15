import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react'
import { ErrorNote } from '../components/ui'
import SiteLogo from '../components/SiteLogo'
import { api } from '../lib/api'
import { useApi } from '../lib/useApi'
import { useSiteSettings } from '../lib/siteSettings'

export default function Daftar() {
  const { identity } = useSiteSettings()
  const divisionsApi = useApi('/divisions')
  const divisions = divisionsApi.data?.data ?? []

  const [form, setForm] = useState({
    name: '',
    email: '',
    class_name: '',
    division_id: '',
    message: '',
  })
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }))

  const submit = async (event) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const payload = await api('/registrations', {
        method: 'POST',
        auth: false,
        body: {
          name: form.name.trim(),
          email: form.email.trim(),
          class_name: form.class_name.trim(),
          division_id: form.division_id ? Number(form.division_id) : null,
          message: form.message.trim() || null,
        },
      })
      setSuccess(payload.message)
    } catch (requestError) {
      setError(requestError)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-paper-2/90 backdrop-blur-xl">
        <div className="wrap flex h-[76px] items-center justify-between gap-4">
          <Link to="/" className="group flex items-center gap-3">
            <SiteLogo size="md" single className="transition-transform duration-300 ease-out group-hover:scale-110" />
            <span className="font-serif text-xl leading-none text-ink">{identity.short}</span>
          </Link>
          <Link
            to="/masuk"
            className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink-2 transition-colors hover:text-forest"
          >
            <ArrowLeft size={13} strokeWidth={1.8} />
            Sudah punya akun
          </Link>
        </div>
      </header>

      <main className="wrap max-w-3xl py-10 md:py-14">
        <p className="eyebrow">Pendaftaran anggota</p>
        <h1 className="display mt-3 text-[2.2rem] leading-[1.03] sm:text-4xl">
          Ajukan akun, tunggu persetujuan superadmin.
        </h1>
        <p className="mt-4 max-w-[62ch] text-sm leading-relaxed text-ink-2">
          Pendaftaran diverifikasi superadmin. Setelah disetujui, akun dan kata sandi dikirim ke
          surel yang Anda isi. Gunakan surel aktif dan kelas yang benar.
        </p>

        {success ? (
          <div className="mt-8 border border-forest bg-forest-soft/40 p-6">
            <p className="flex items-center gap-2 font-serif text-2xl">
              <CheckCircle2 size={22} strokeWidth={1.8} className="text-forest" />
              Pendaftaran terkirim.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-2">{success}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link to="/masuk" className="btn btn-primary">
                Ke halaman masuk
              </Link>
              <Link to="/" className="btn btn-secondary">
                Kembali ke beranda
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-8 space-y-4 border border-line bg-paper-2 p-6">
            {error ? <ErrorNote error={error} /> : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Nama lengkap</span>
                <input
                  type="text"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  className="field"
                  required
                />
              </label>
              <label className="block">
                <span className="field-label">Surel</span>
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  className="field"
                  placeholder="nama@email.com"
                  required
                />
              </label>
              <label className="block">
                <span className="field-label">Kelas / angkatan</span>
                <input
                  type="text"
                  value={form.class_name}
                  onChange={(event) => update('class_name', event.target.value)}
                  className="field"
                  required
                />
              </label>
              <label className="block">
                <span className="field-label">Seksi bidang (opsional)</span>
                <select
                  value={form.division_id}
                  onChange={(event) => update('division_id', event.target.value)}
                  className="field"
                >
                  <option value="">Belum menentukan</option>
                  {divisions.map((division) => (
                    <option key={division.id} value={division.id}>
                      {division.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block">
              <span className="field-label">Alasan bergabung (opsional)</span>
              <textarea
                value={form.message}
                onChange={(event) => update('message', event.target.value)}
                className="field"
                rows={4}
                maxLength={500}
                placeholder="Contoh: ingin membantu publikasi dan dokumentasi kegiatan."
              />
            </label>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Send size={15} strokeWidth={1.8} />
              {submitting ? 'Mengirim…' : 'Kirim pendaftaran'}
            </button>
            <p className="text-[0.7rem] leading-relaxed text-ink-3">
              Data hanya dipakai untuk verifikasi keanggotaan. Jangan kirim kata sandi melalui
              formulir ini.
            </p>
          </form>
        )}
      </main>
    </div>
  )
}
