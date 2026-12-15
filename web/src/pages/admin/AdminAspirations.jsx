import { useMemo, useState } from 'react'
import { ErrorNote, Loading, Status } from '../../components/ui'
import { api } from '../../lib/api'
import { formatDate } from '../../lib/format'
import { useApi } from '../../lib/useApi'

const filters = [
  { value: 'semua', label: 'Semua' },
  { value: 'baru', label: 'Baru' },
  { value: 'diproses', label: 'Diproses' },
  { value: 'selesai', label: 'Selesai' },
]

export default function AdminAspirations() {
  const [filter, setFilter] = useState('semua')
  const path = filter === 'semua' ? '/admin/aspirations' : `/admin/aspirations?status=${filter}`
  const { data, loading, error, reload } = useApi(path, [filter])
  const [openId, setOpenId] = useState(null)
  const [status, setStatus] = useState('diproses')
  const [response, setResponse] = useState('')
  const [saving, setSaving] = useState(false)
  const [notice, setNotice] = useState(null)
  const [fieldError, setFieldError] = useState(null)

  const items = data?.data ?? []
  const counts = data?.counts ?? {}

  const active = useMemo(() => items.find((item) => item.id === openId), [items, openId])

  const open = (item) => {
    setOpenId(item.id)
    setStatus(item.status === 'baru' ? 'diproses' : item.status)
    setResponse(item.response || '')
    setFieldError(null)
    setNotice(null)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!active) return
    setSaving(true)
    setFieldError(null)
    try {
      const payload = await api(`/admin/aspirations/${active.id}`, {
        method: 'PATCH',
        body: { status, response: response.trim() || null },
      })
      setNotice(payload.message)
      setOpenId(null)
      reload()
    } catch (requestError) {
      setFieldError(requestError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <header className="border-b border-line pb-5">
        <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">Kotak aspirasi</h1>
        <p className="mt-1 max-w-[62ch] text-sm text-ink-2">
          Setiap aspirasi butuh status dan jawaban yang bisa dibaca pemohon.
        </p>
      </header>

      {notice ? (
        <p role="status" className="mt-4 border-l-2 border-forest bg-forest-soft/50 px-4 py-2.5 text-sm">
          {notice}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-x-6 gap-y-1 border-b border-line py-4" role="group" aria-label="Saring aspirasi">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              setFilter(item.value)
              setOpenId(null)
            }}
            aria-pressed={filter === item.value}
            className={`border-b-2 pb-1 text-xs transition-colors ${
              filter === item.value
                ? 'border-forest font-medium text-forest'
                : 'border-transparent text-ink-3 hover:text-ink'
            }`}
          >
            {item.label}
            {item.value !== 'semua' ? ` (${counts[item.value] ?? 0})` : ''}
          </button>
        ))}
      </div>

      {error ? (
        <div className="mt-4">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : loading && !data ? (
        <Loading lines={8} />
      ) : (
        <div className="mt-2">
          {items.map((item) => (
            <article key={item.id} className="border-b border-line py-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.68rem] text-ink-3">
                    <span className="[font-variant-numeric:tabular-nums]">{item.reference}</span>
                    <span>{item.category}</span>
                    <span>{formatDate(item.created_at)}</span>
                    {item.is_anonymous ? <span>Dikirim anonim</span> : null}
                  </div>
                  <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-ink-2">{item.message}</p>
                  <p className="mt-2 text-[0.68rem] text-ink-3">
                    {item.real_name || 'Tanpa nama'}
                    {item.real_class ? `, ${item.real_class}` : ''}
                  </p>

                  {item.response ? (
                    <p className="mt-2 border-l-2 border-forest-soft pl-3 text-sm leading-relaxed text-forest">
                      {item.response}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <Status value={item.status} />
                  <button
                    type="button"
                    onClick={() => (openId === item.id ? setOpenId(null) : open(item))}
                    className="text-xs text-forest underline-offset-4 hover:underline"
                    aria-expanded={openId === item.id}
                  >
                    {openId === item.id ? 'Tutup' : 'Tindak lanjut'}
                  </button>
                </div>
              </div>

              {openId === item.id ? (
                <form onSubmit={submit} className="mt-4 grid gap-4 border border-line bg-paper-2 p-4 md:grid-cols-[12rem_minmax(0,1fr)]">
                  <label className="block">
                    <span className="field-label">Status</span>
                    <select
                      value={status}
                      onChange={(event) => setStatus(event.target.value)}
                      className="field"
                    >
                      <option value="baru">Baru</option>
                      <option value="diproses">Diproses</option>
                      <option value="selesai">Selesai</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="field-label">Jawaban untuk pemohon</span>
                    <textarea
                      value={response}
                      onChange={(event) => setResponse(event.target.value)}
                      rows={4}
                      className="field resize-y"
                      placeholder="Tuliskan tindakan yang sudah atau akan dilakukan, beserta tenggatnya."
                    />
                    {fieldError?.errors?.response ? (
                      <span className="field-error">{fieldError.errors.response[0]}</span>
                    ) : null}
                  </label>

                  {fieldError && !fieldError.errors ? (
                    <p className="text-xs text-danger md:col-span-2">{fieldError.message}</p>
                  ) : null}

                  <div className="flex items-center justify-end gap-3 md:col-span-2">
                    <button type="button" className="btn btn-secondary" onClick={() => setOpenId(null)}>
                      Batal
                    </button>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Menyimpan…' : 'Simpan tindak lanjut'}
                    </button>
                  </div>
                </form>
              ) : null}
            </article>
          ))}

          {items.length === 0 ? (
            <p className="py-10 text-sm text-ink-3">Belum ada aspirasi pada filter ini.</p>
          ) : null}
        </div>
      )}
    </section>
  )
}
