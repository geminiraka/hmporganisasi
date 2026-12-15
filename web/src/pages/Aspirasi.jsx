import { useState } from 'react'
import { ErrorNote, Loading, PageHead, Status } from '../components/ui'
import { api } from '../lib/api'
import { formatDate } from '../lib/format'
import { useApi } from '../lib/useApi'

const categories = ['Fasilitas', 'Kegiatan', 'Akademik', 'Kesejahteraan', 'Lingkungan', 'Lainnya']

const initialForm = {
  name: '',
  class_name: '',
  category: 'Fasilitas',
  message: '',
  is_anonymous: false,
}

export default function Aspirasi() {
  const { data: answeredData, loading: answeredLoading } = useApi('/aspirations/answered')
  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null)

  const answered = answeredData?.data ?? []

  const update = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }))
    setErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setServerError(null)

    if (form.message.trim().length < 15) {
      setErrors({ message: ['Tuliskan aspirasi minimal 15 karakter.'] })
      return
    }

    setSubmitting(true)
    try {
      const payload = await api('/aspirations', {
        method: 'POST',
        auth: false,
        body: {
          name: form.name.trim() || null,
          class_name: form.class_name.trim() || null,
          category: form.category,
          message: form.message.trim(),
          is_anonymous: form.is_anonymous,
        },
      })
      setResult(payload.data)
      setForm(initialForm)
      setErrors({})
    } catch (error) {
      setErrors(error.errors || {})
      setServerError(error.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="wrap">
      <PageHead
        title="Kotak aspirasi"
        intro="Setiap catatan diberi nomor, status, dan jawaban terbuka."
        aside={
          <p className="max-w-[28ch]">
            Dijawab maksimal 10 hari kerja. Identitas bisa disembunyikan saat mengirim.
          </p>
        }
      />

      <div className="grid gap-6 py-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-10">
        <section
          aria-labelledby="form-aspirasi"
          className="reveal rounded-[1.75rem] border border-line bg-paper-2 p-6 shadow-card md:p-8"
        >
          <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
            <h2 id="form-aspirasi" className="text-2xl font-extrabold leading-tight">
              Tulis catatan baru
            </h2>
            <span className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-ink-3">
              Formulir
            </span>
          </div>
          <p className="mt-4 text-sm text-ink-2">
            Tulis situasi, usulan, dan siapa yang terdampak. Pengurus akan menindaklanjuti.
          </p>

          {result ? (
            <div className="mt-6 rounded-[1.3rem] border border-line bg-paper p-6">
              <p className="text-[9.5px] uppercase tracking-[0.12em] text-ink-3">Nomor referensi</p>
              <p className="num display mt-1 text-4xl font-extrabold">{result.reference}</p>
              <p className="mt-4 text-sm leading-relaxed text-ink-2">
                Aspirasi sudah masuk ke daftar pengurus dengan status{' '}
                <Status value={result.status} />. Simpan nomor ini untuk mencocokkan jawaban pada
                rapat evaluasi.
              </p>
              <blockquote className="mt-4 border-l-2 border-forest-soft pl-4 text-sm leading-relaxed text-ink-2">
                {result.message}
              </blockquote>
              <div className="mt-6 flex flex-wrap gap-4">
                <button type="button" className="btn btn-primary" onClick={() => setResult(null)}>
                  Kirim aspirasi lain
                </button>
                <a href="#aspirasi-dijawab" className="link self-center text-sm">
                  Lihat aspirasi yang sudah dijawab
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
              {serverError ? <ErrorNote error={{ message: serverError }} /> : null}

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">Nama (opsional)</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(event) => update('name', event.target.value)}
                    disabled={form.is_anonymous}
                    className="field disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Nama panggilan"
                    maxLength={80}
                  />
                </label>
                <label className="block">
                  <span className="field-label">Kelas (opsional)</span>
                  <input
                    type="text"
                    value={form.class_name}
                    onChange={(event) => update('class_name', event.target.value)}
                    disabled={form.is_anonymous}
                    className="field disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder="Contoh: XI MIPA 2"
                    maxLength={30}
                  />
                </label>
              </div>

              <label className="block">
                <span className="field-label">Kategori</span>
                <select
                  value={form.category}
                  onChange={(event) => update('category', event.target.value)}
                  className="field"
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="field-label">Isi aspirasi</span>
                <textarea
                  value={form.message}
                  onChange={(event) => update('message', event.target.value)}
                  rows={6}
                  maxLength={1200}
                  className={`field resize-y ${errors.message ? 'border-danger' : ''}`}
                  placeholder="Tuliskan situasi, usulan, dan siapa yang terdampak."
                  aria-describedby="bantuan-aspirasi"
                />
                <span id="bantuan-aspirasi" className="mt-1 flex justify-between gap-4 text-[0.7rem] text-ink-3">
                  <span>Minimal 15 karakter. Hindari menyebut nama orang lain.</span>
                  <span className="num">{form.message.length}/1200</span>
                </span>
                {errors.message ? <span className="field-error">{errors.message[0]}</span> : null}
              </label>

              <label className="flex items-start gap-3 text-sm text-ink-2">
                <input
                  type="checkbox"
                  checked={form.is_anonymous}
                  onChange={(event) => update('is_anonymous', event.target.checked)}
                  className="checkbox mt-1"
                />
                <span>
                  Kirim tanpa nama
                  <span className="mt-0.5 block text-xs text-ink-3">
                    Identitas disembunyikan di daftar publik. Pengurus tetap membaca isi catatan.
                  </span>
                </span>
              </label>

              <div className="flex flex-wrap items-center gap-5 border-t border-line pt-5">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Mengirim…' : 'Kirim aspirasi'}
                </button>
                <span className="text-[0.7rem] text-ink-3">Dijawab maksimal 10 hari kerja.</span>
              </div>
            </form>
          )}
        </section>

        <aside className="space-y-5">
          <section
            aria-labelledby="cara-kerja"
            className="reveal rounded-[1.75rem] border border-line bg-paper-2 p-6 shadow-card"
          >
            <h2
              id="cara-kerja"
              className="border-b border-line pb-3 text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-2"
            >
              Apa yang terjadi setelah dikirim
            </h2>
            <ol className="mt-4 space-y-2.5">
              {[
                ['Dicatat', 'Sekretariat memberi nomor dan kategori, lalu meneruskan ke divisi terkait.'],
                ['Diteruskan', 'Divisi memeriksa kondisi di lapangan dan menuliskan tindakan yang mungkin.'],
                ['Dijawab', 'Jawaban dipublikasikan di halaman ini, dengan status selesai.'],
              ].map(([title, description], index) => (
                <li
                  key={title}
                  className="flex items-start gap-3 rounded-2xl border border-line bg-paper px-4 py-3.5"
                >
                  <span className="num grid h-7 w-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest to-forest-2 text-[10px] font-extrabold text-white">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <p className="text-sm font-extrabold">{title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-2">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section
            id="aspirasi-dijawab"
            aria-labelledby="dijawab-heading"
            className="reveal rounded-[1.75rem] border border-line bg-paper-2 p-6 shadow-card"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <h2
                id="dijawab-heading"
                className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-ink-2"
              >
                Sudah dijawab
              </h2>
              <span className="num rounded-full bg-forest-soft px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.1em] text-forest">
                {answered.length} terakhir
              </span>
            </div>

            {answeredLoading ? (
              <Loading lines={3} />
            ) : answered.length === 0 ? (
              <p className="mt-4 text-sm text-ink-3">Belum ada aspirasi yang ditandai selesai.</p>
            ) : (
              <ul>
                {answered.slice(0, 4).map((item) => (
                  <li key={item.reference} className="border-b border-line py-4 last:border-b-0 last:pb-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] uppercase tracking-[0.08em] text-ink-3">
                      <span className="num font-bold text-signal-ink">{item.reference}</span>
                      <span>{item.category}</span>
                      <span>{formatDate(item.updated_at)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink-2">{item.message}</p>
                    <p className="mt-2 rounded-r-xl border-l-2 border-forest-soft bg-forest-soft/30 py-1.5 pl-3 text-sm leading-relaxed text-forest">
                      {item.response}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}
