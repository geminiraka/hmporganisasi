import { useState } from 'react'
import { CalendarRange, Plus } from 'lucide-react'
import { ErrorNote, Loading, Modal } from '../../components/ui'
import { api } from '../../lib/api'
import { useApi } from '../../lib/useApi'

const emptyForm = {
  name: '',
  starts_on: '',
  ends_on: '',
  is_active: false,
}

export default function SuperAdminPeriods() {
  const { data, loading, error, reload } = useApi('/superadmin/periods')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState(null)

  const periods = data?.data ?? []

  const openCreate = () => {
    setEditing({ id: null })
    setValues({ ...emptyForm, starts_on: new Date().toISOString().slice(0, 10) })
    setFieldErrors({})
    setFormError(null)
  }

  const openEdit = (period) => {
    setEditing(period)
    setValues({
      name: period.name,
      starts_on: period.starts_on || '',
      ends_on: period.ends_on || '',
      is_active: Boolean(period.is_active),
    })
    setFieldErrors({})
    setFormError(null)
  }

  const update = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }))
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    setFieldErrors({})

    try {
      const isEditing = Boolean(editing?.id)
      const response = await api(
        isEditing ? `/superadmin/periods/${editing.id}` : '/superadmin/periods',
        { method: isEditing ? 'PUT' : 'POST', body: values },
      )
      setNotice(response.message)
      setEditing(null)
      setSaving(false)
      reload()
    } catch (requestError) {
      setFormError(requestError)
      setFieldErrors(requestError.errors || {})
      setSaving(false)
    }
  }

  const activate = async (period) => {
    try {
      const response = await api(`/superadmin/periods/${period.id}/activate`, { method: 'POST' })
      setNotice(response.message)
      reload()
    } catch (requestError) {
      setNotice(requestError.message)
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      const response = await api(`/superadmin/periods/${deleting.id}`, { method: 'DELETE' })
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
          <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">Periode</h1>
          <p className="mt-1 max-w-[62ch] text-sm text-ink-2">
            Satu periode bisa aktif. Periode aktif otomatis menonaktifkan periode sebelumnya.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus size={15} strokeWidth={2.2} />
          Tambah periode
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
        <div className="mt-5 border-t border-line">
          {periods.map((period) => (
            <article
              key={period.id}
              className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line bg-paper-2 p-4"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center ${
                  period.is_active ? 'bg-forest text-paper' : 'bg-paper-3 text-ink-3'
                }`}
              >
                <CalendarRange size={18} strokeWidth={1.9} />
              </span>

              <div className="min-w-[14rem] flex-1">
                <p className="text-sm font-semibold leading-snug">{period.name}</p>
                <p className="mt-0.5 text-xs text-ink-3">
                  {period.starts_on} sampai {period.ends_on}
                </p>
              </div>

              <div className="hidden text-xs text-ink-2 lg:block">
                <p>{period.members_count} anggota</p>
                <p className={period.is_active ? 'font-medium text-forest' : 'text-ink-3'}>
                  {period.is_active ? 'Aktif' : 'Tidak aktif'}
                </p>
              </div>

              <div className="ml-auto flex shrink-0 items-center gap-4 text-xs">
                {period.is_active ? (
                  <span className="border border-forest/30 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-forest">
                    Aktif
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => activate(period)}
                    className="bg-forest px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-paper transition-colors hover:bg-forest-2"
                  >
                    Aktifkan
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(period)}
                  className="text-forest underline-offset-4 hover:underline"
                >
                  Ubah
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(period)}
                  className="text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}

          {periods.length === 0 ? (
            <p className="border border-dashed border-line-strong px-5 py-10 text-center text-sm text-ink-3">
              Belum ada periode.
            </p>
          ) : null}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing?.id ? 'Ubah periode' : 'Tambah periode'}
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
              Nama periode <span className="text-danger">*</span>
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
            <span className="field-label">Hari mulai</span>
            <input
              type="date"
              value={values.starts_on}
              onChange={(event) => update('starts_on', event.target.value)}
              className="field"
            />
            {fieldErrors.starts_on ? <span className="field-error">{fieldErrors.starts_on[0]}</span> : null}
          </label>

          <label className="block">
            <span className="field-label">Hari akhir</span>
            <input
              type="date"
              value={values.ends_on}
              onChange={(event) => update('ends_on', event.target.value)}
              className="field"
            />
            {fieldErrors.ends_on ? <span className="field-error">{fieldErrors.ends_on[0]}</span> : null}
          </label>

          <label className="flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              checked={values.is_active}
              onChange={(event) => update('is_active', event.target.checked)}
              className="checkbox mt-1"
            />
            <span>
              {values.is_active ? 'Aktif' : 'Tidak aktif'}
              <span className="mt-0.5 block text-xs text-ink-3">
                Hanya satu periode boleh aktif pada satu waktu.
              </span>
            </span>
          </label>

          <div className="mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4 md:col-span-2">
            <button type="button" onClick={() => setEditing(null)} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan periode'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus periode?"
        description="Periode aktif atau yang masih memiliki anggota tidak bisa dihapus."
      >
        <p className="text-sm text-ink-2">
          Periode <strong>{deleting?.name}</strong> akan dihapus.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setDeleting(null)}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={remove}>
            Hapus periode
          </button>
        </div>
      </Modal>
    </section>
  )
}
