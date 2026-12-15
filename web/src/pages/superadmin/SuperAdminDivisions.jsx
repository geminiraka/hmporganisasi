import { useState } from 'react'
import { Plus } from 'lucide-react'
import { ErrorNote, Loading, Modal } from '../../components/ui'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'

const emptyForm = {
  name: '',
  short_name: '',
  description: '',
  focus: '',
  sort_order: '',
}

export default function SuperAdminDivisions() {
  const { data, loading, error, reload } = useApi('/superadmin/divisions')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState(null)

  const divisions = data?.data ?? []

  const openCreate = () => {
    setEditing({ id: null })
    setValues({ ...emptyForm, sort_order: String(divisions.length + 1) })
    setFieldErrors({})
    setFormError(null)
  }

  const openEdit = (division) => {
    setEditing(division)
    setValues({
      name: division.name,
      short_name: division.short_name,
      description: division.description,
      focus: division.focus,
      sort_order: String(division.sort_order ?? ''),
    })
    setFieldErrors({})
    setFormError(null)
  }

  const closeForm = () => {
    setEditing(null)
    setSaving(false)
  }

  const update = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    setFieldErrors({})

    const payload = {
      ...values,
      sort_order: values.sort_order === '' ? null : Number(values.sort_order),
    }

    try {
      const isEditing = Boolean(editing?.id)
      const response = await api(
        isEditing ? `/superadmin/divisions/${editing.id}` : '/superadmin/divisions',
        { method: isEditing ? 'PUT' : 'POST', body: payload },
      )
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
      const response = await api(`/superadmin/divisions/${deleting.id}`, { method: 'DELETE' })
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
          <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">Divisi</h1>
          <p className="mt-1 max-w-[62ch] text-sm text-ink-2">
            Seksi bidang yang menaungi anggota dan program. Menghapus divisi tidak menghapus
            anggotanya, hanya melepas keterkaitannya.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus size={15} strokeWidth={2.2} />
          Tambah divisi
        </button>
      </header>

      {notice ? (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-4 border-l-2 border-forest bg-paper-2 px-4 py-3 text-sm text-ink-2"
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

      {loading && !data ? (
        <Loading lines={6} />
      ) : (
        <div className="mt-5 grid border-l border-t border-line md:grid-cols-2">
          {divisions.map((division, index) => (
            <article
              key={division.id}
              className="border-b border-r border-line bg-paper-2 p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="grid h-10 w-10 place-items-center bg-mint-soft font-serif text-sm text-forest [font-variant-numeric:tabular-nums]">
                  {String(division.sort_order ?? index + 1).padStart(2, '0')}
                </span>
                <span className="chip">{division.short_name}</span>
              </div>
              <h2 className="mt-4 font-serif text-2xl leading-tight">{division.name}</h2>
              <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-2">
                {division.description}
              </p>
              <p className="mt-2 text-xs text-ink-3">{division.focus}</p>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[10px] text-ink-3">
                <span>
                  {division.members_count} anggota · {division.programs_count} program
                </span>
                <span className="flex items-center gap-4 text-xs">
                  <button
                    type="button"
                    onClick={() => openEdit(division)}
                    className="text-forest underline-offset-4 hover:underline"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(division)}
                    className="text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                  >
                    Hapus
                  </button>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={closeForm}
        title={editing?.id ? 'Ubah divisi' : 'Tambah divisi'}
        wide
      >
        <form onSubmit={submit} className="grid gap-4 md:grid-cols-2" noValidate>
          {formError ? (
            <div className="md:col-span-2">
              <ErrorNote error={formError} />
            </div>
          ) : null}

          <label className="block">
            <span className="field-label">
              Nama divisi <span className="text-danger">*</span>
            </span>
            <input
              type="text"
              value={values.name}
              onChange={(event) => update('name', event.target.value)}
              className={`field ${fieldErrors.name ? 'border-danger' : ''}`}
              required
            />
            {fieldErrors.name ? <span className="field-error">{fieldErrors.name[0]}</span> : null}
          </label>

          <label className="block">
            <span className="field-label">
              Nama pendek <span className="text-danger">*</span>
            </span>
            <input
              type="text"
              value={values.short_name}
              onChange={(event) => update('short_name', event.target.value)}
              className={`field ${fieldErrors.short_name ? 'border-danger' : ''}`}
              required
            />
            {fieldErrors.short_name ? <span className="field-error">{fieldErrors.short_name[0]}</span> : null}
          </label>

          <label className="block">
            <span className="field-label">Urutan tampil</span>
            <input
              type="number"
              min="0"
              value={values.sort_order}
              onChange={(event) => update('sort_order', event.target.value)}
              className="field"
            />
          </label>

          <label className="block">
            <span className="field-label">
              Fokus <span className="text-danger">*</span>
            </span>
            <input
              type="text"
              value={values.focus}
              onChange={(event) => update('focus', event.target.value)}
              className={`field ${fieldErrors.focus ? 'border-danger' : ''}`}
              required
            />
            {fieldErrors.focus ? <span className="field-error">{fieldErrors.focus[0]}</span> : null}
          </label>

          <label className="block md:col-span-2">
            <span className="field-label">
              Deskripsi <span className="text-danger">*</span>
            </span>
            <textarea
              value={values.description}
              onChange={(event) => update('description', event.target.value)}
              rows={4}
              className={`field resize-y ${fieldErrors.description ? 'border-danger' : ''}`}
              required
            />
            {fieldErrors.description ? (
              <span className="field-error">{fieldErrors.description[0]}</span>
            ) : null}
          </label>

          <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4 md:col-span-2">
            <button type="button" onClick={closeForm} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan divisi'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus divisi?"
        description="Anggota dan program di dalamnya tidak ikut terhapus."
      >
        <p className="text-sm text-ink-2">
          Divisi <strong>{deleting?.name}</strong> akan dihapus. Anggota dan program terkait menjadi
          tanpa divisi.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setDeleting(null)}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={remove}>
            Hapus divisi
          </button>
        </div>
      </Modal>
    </section>
  )
}
