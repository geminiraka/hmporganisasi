import { useEffect, useMemo, useState } from 'react'
import { Search, Upload } from 'lucide-react'
import { ErrorNote, Loading, Modal } from '../components/ui'
import { api, mediaUrl, uploadImage } from '../lib/api'
import { useApi } from '../lib/useApi'

function toLocalInput(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = (number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`
}

function buildValues(resource, item) {
  const values = { ...resource.defaults }
  resource.fields.forEach((field) => {
    let value = item ? item[field.name] : values[field.name]
    if (field.type === 'datetime') {
      value = item ? toLocalInput(item[field.name]) : ''
    }
    if (field.type === 'checkbox') value = Boolean(value)
    if (value === null || value === undefined) value = ''
    values[field.name] = field.type === 'number' && value === '' ? '' : value
  })
  return values
}

function ImageField({ field, value, onChange, error }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const preview = mediaUrl(value)

  const upload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setBusy(true)
    setMessage(null)

    try {
      const response = await uploadImage(file, field.kind || 'general')
      onChange(response.data.path)
    } catch (requestError) {
      setMessage(requestError.message)
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  return (
    <div className={`block ${field.wide ? 'md:col-span-2' : ''}`}>
      <span className="field-label">{field.label}</span>
      <div className="flex items-center gap-4">
        <span className="grid h-24 w-20 shrink-0 place-items-center overflow-hidden border border-line bg-paper-3">
          {preview ? (
            <img src={preview} alt="" className="h-full w-full object-contain" />
          ) : (
            <span className="px-1 text-center text-[9px] uppercase tracking-[0.08em] text-ink-3">
              Belum ada
            </span>
          )}
        </span>
        <div className="min-w-0 flex-1">
          <label className="flex cursor-pointer items-center gap-2 border border-line-strong bg-paper-2 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-2 transition-colors hover:border-ink hover:text-ink">
            <Upload size={14} strokeWidth={1.8} />
            {busy ? 'Mengunggah…' : preview ? 'Ganti berkas' : 'Pilih berkas'}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={upload}
              disabled={busy}
              className="sr-only"
            />
          </label>
          <span className="mt-1.5 block text-[0.7rem] leading-relaxed text-ink-3">
            {field.hint || 'PNG, JPG, WEBP, atau SVG. Maksimal 8 MB.'}
          </span>
          {preview ? (
            <button
              type="button"
              onClick={() => onChange('')}
              className="mt-1 text-[0.7rem] text-ink-3 underline-offset-4 hover:text-danger hover:underline"
            >
              Hapus berkas
            </button>
          ) : null}
          {message ? <span className="field-error block">{message}</span> : null}
        </div>
      </div>
      {error ? <span className="field-error">{error}</span> : null}
    </div>
  )
}

function Field({ field, value, onChange, error, divisions }) {
  const options =
    field.type === 'division'
      ? [{ value: '', label: 'Tanpa divisi (pengurus inti)' }, ...divisions]
      : field.options || []

  if (field.type === 'image') {
    return <ImageField field={field} value={value} onChange={onChange} error={error} />
  }

  if (field.type === 'checkbox') {
    return (
      <label className={`flex items-start gap-3 text-sm ${field.wide ? 'md:col-span-2' : ''}`}>
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="checkbox mt-1"
        />
        <span>
          {field.label}
          {field.hint ? <span className="mt-0.5 block text-xs text-ink-3">{field.hint}</span> : null}
        </span>
      </label>
    )
  }

  return (
    <label className={`block ${field.wide ? 'md:col-span-2' : ''}`}>
      <span className="field-label">
        {field.label}
        {field.required ? <span className="text-danger"> *</span> : null}
      </span>

      {field.type === 'textarea' ? (
        <textarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          rows={field.rows || 4}
          required={field.required}
          className={`field resize-y ${error ? 'border-danger' : ''}`}
        />
      ) : field.type === 'select' || field.type === 'division' ? (
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={field.required}
          className={`field ${error ? 'border-danger' : ''}`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === 'color' ? (
        <span className="flex items-center gap-2">
          <input
            type="color"
            value={value || '#e4ddca'}
            onChange={(event) => onChange(event.target.value)}
            aria-label={field.label}
            className="h-10 w-12 shrink-0 cursor-pointer border border-line bg-white p-1"
          />
          <input
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            maxLength={7}
            placeholder="#e4ddca"
            className="field font-mono uppercase"
          />
        </span>
      ) : (
        <input
          type={
            field.type === 'datetime'
              ? 'datetime-local'
              : field.type === 'date'
                ? 'date'
                : field.type === 'number'
                  ? 'number'
                  : field.type === 'email'
                    ? 'email'
                    : 'text'
          }
          value={value}
          onChange={(event) => onChange(event.target.value)}
          required={field.required}
          className={`field ${error ? 'border-danger' : ''}`}
        />
      )}

      {field.hint && field.type !== 'checkbox' ? (
        <span className="mt-1 block text-[0.7rem] text-ink-3">{field.hint}</span>
      ) : null}
      {error ? <span className="field-error">{error}</span> : null}
    </label>
  )
}

export default function ResourcePage({ resource }) {
  const { data, loading, error, reload } = useApi(resource.endpoint)
  const { data: divisionData } = useApi('/divisions')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState({})
  const [formError, setFormError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState(null)

  const items = data?.data ?? []
  const divisionOptions = useMemo(
    () =>
      (divisionData?.data ?? []).map((division) => ({
        value: String(division.id),
        label: division.name,
      })),
    [divisionData],
  )

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return items
    return items.filter((item) =>
      resource.searchKeys.some((key) => String(item[key] || '').toLowerCase().includes(term)),
    )
  }, [items, query, resource.searchKeys])

  useEffect(() => {
    if (notice) {
      const timer = window.setTimeout(() => setNotice(null), 5000)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [notice])

  const openCreate = () => {
    setEditing({ id: null })
    setValues(buildValues(resource, null))
    setFieldErrors({})
    setFormError(null)
  }

  const openEdit = (item) => {
    setEditing(item)
    setValues(buildValues(resource, item))
    setFieldErrors({})
    setFormError(null)
  }

  const closeForm = () => {
    setEditing(null)
    setSaving(false)
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    setFieldErrors({})

    const payload = {}
    resource.fields.forEach((field) => {
      let value = values[field.name]
      if (field.type === 'checkbox') value = Boolean(value)
      if (field.type === 'number') value = value === '' ? null : Number(value)
      if (field.type === 'division') value = value === '' ? null : Number(value)
      if (['text', 'textarea', 'email', 'select', 'date', 'datetime', 'color', 'image'].includes(field.type)) {
        value = value === '' ? null : value
      }
      payload[field.name] = value
    })

    try {
      const isEditing = Boolean(editing?.id)
      const response = await api(isEditing ? `${resource.endpoint}/${editing.id}` : resource.endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        body: payload,
      })
      setNotice(response.message)
      closeForm()
      reload()
    } catch (requestError) {
      setFormError(requestError)
      setFieldErrors(requestError.errors || {})
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      const response = await api(`${resource.endpoint}/${deleting.id}`, { method: 'DELETE' })
      setNotice(response.message)
      setDeleting(null)
      reload()
    } catch (requestError) {
      setNotice(requestError.message)
      setDeleting(null)
    }
  }

  return (
    <section>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">{resource.title}</h1>
          <p className="mt-1 max-w-[62ch] text-sm text-ink-2">{resource.description}</p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary">
          Tambah {resource.singular}
        </button>
      </header>

      {notice ? (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-4 border-l-2 border-forest bg-forest-soft/50 px-4 py-2.5 text-sm text-ink-2"
        >
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="text-xs text-ink-3 hover:text-ink">
            Tutup
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <ErrorNote error={error} onRetry={reload} />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <label className="block w-full max-w-xs">
          <span className="sr-only">Cari data</span>
          <span className="relative block">
            <Search
              size={15}
              strokeWidth={1.6}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={`Cari ${resource.singular}`}
              className="field pl-9"
            />
          </span>
        </label>
        <p className="text-xs text-ink-3">
          {filtered.length} dari {items.length} data
        </p>
      </div>

      {loading && !data ? (
        <Loading lines={6} />
      ) : (
        <div className="mt-4 border-t border-line">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-line py-3.5"
            >
              <div className="min-w-[13rem] flex-1">{resource.columns[0].render(item)}</div>
              {resource.columns.slice(1).map((column) => (
                <div key={column.label} className="hidden text-xs text-ink-2 lg:block lg:w-32">
                  <span className="block text-[0.65rem] text-ink-3 lg:hidden">{column.label}</span>
                  {column.render(item)}
                </div>
              ))}
              <div className="ml-auto flex shrink-0 items-center gap-4 text-xs">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="text-forest underline-offset-4 hover:underline"
                >
                  Ubah
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(item)}
                  className="text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}

          {filtered.length === 0 ? (
            <p className="py-10 text-sm text-ink-3">
              {query ? 'Tidak ada data yang cocok.' : `Belum ada ${resource.singular} yang dicatat.`}
            </p>
          ) : null}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={closeForm}
        title={editing?.id ? `Ubah ${resource.singular}` : `Tambah ${resource.singular}`}
        description={editing?.id ? 'Perubahan langsung tampil di situs setelah disimpan.' : undefined}
        wide
      >
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2" noValidate>
          {formError ? (
            <div className="md:col-span-2">
              <ErrorNote error={formError} />
            </div>
          ) : null}

          {resource.fields.map((field) => (
            <Field
              key={field.name}
              field={field}
              value={values[field.name] ?? ''}
              error={fieldErrors?.[field.name]?.[0]}
              divisions={divisionOptions}
              onChange={(value) =>
                setValues((previous) => ({ ...previous, [field.name]: value }))
              }
            />
          ))}

          <div className="sticky bottom-0 z-10 -mx-5 mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line bg-paper-2 px-5 pb-1 pt-4 md:col-span-2 md:-mx-7 md:px-7">
            <button type="button" onClick={closeForm} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan perubahan'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title={`Hapus ${resource.singular}?`}
        description="Tindakan ini tidak bisa dibatalkan."
      >
        <p className="text-sm text-ink-2">
          Data <strong>{deleting?.title || deleting?.name}</strong> akan dihapus dari sistem. Pastikan
          tidak ada laporan yang masih membutuhkannya.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setDeleting(null)}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={remove}>
            Hapus permanen
          </button>
        </div>
      </Modal>
    </section>
  )
}
