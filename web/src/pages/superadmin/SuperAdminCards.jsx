import { useEffect, useRef, useState } from 'react'
import { ExternalLink, ImageOff, ImagePlus, Images, Plus, Upload } from 'lucide-react'
import { ErrorNote, Loading, Modal } from '../../components/ui'
import { api, mediaUrl, uploadImage } from '../../lib/api'
import { useApi } from '../../lib/useApi'

const emptyForm = {
  title: '',
  subtitle: '',
  description: '',
  image_path: '',
  link_url: '',
  sort_order: '',
}

export default function SuperAdminCards() {
  const { data, loading, error, reload } = useApi('/superadmin/showcase-cards')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(emptyForm)
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [notice, setNotice] = useState(null)
  const previewRef = useRef('')
  const fileInputRef = useRef(null)

  const cards = data?.data ?? []

  useEffect(
    () => () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    },
    [],
  )

  const clearPreview = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = ''
    setPreview('')
    setImageFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const openCreate = () => {
    clearPreview()
    setEditing({ id: null })
    setValues({ ...emptyForm, sort_order: String(cards.length + 1) })
    setFieldErrors({})
    setFormError(null)
  }

  const openEdit = (card) => {
    clearPreview()
    setEditing(card)
    setValues({
      title: card.title,
      subtitle: card.subtitle ?? '',
      description: card.description ?? '',
      image_path: card.image_path ?? '',
      link_url: card.link_url ?? '',
      sort_order: String(card.sort_order ?? ''),
    })
    setFieldErrors({})
    setFormError(null)
  }

  const closeForm = () => {
    clearPreview()
    setEditing(null)
    setSaving(false)
  }

  const update = (key, value) => {
    setValues((previous) => ({ ...previous, [key]: value }))
  }

  const pickImage = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (previewRef.current) URL.revokeObjectURL(previewRef.current)
    previewRef.current = URL.createObjectURL(file)
    setPreview(previewRef.current)
    setImageFile(file)
  }

  const removeImage = () => {
    clearPreview()
    update('image_path', '')
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setFormError(null)
    setFieldErrors({})

    let uploadedPath = null

    try {
      let imagePath = values.image_path || null

      if (imageFile) {
        const upload = await uploadImage(imageFile, 'card')
        uploadedPath = upload?.data?.path ?? null
        imagePath = uploadedPath
      }

      const payload = {
        title: values.title,
        subtitle: values.subtitle || null,
        description: values.description || null,
        image_path: imagePath,
        link_url: values.link_url || null,
        sort_order: values.sort_order === '' ? null : Number(values.sort_order),
      }

      const isEditing = Boolean(editing?.id)
      const response = await api(
        isEditing ? `/superadmin/showcase-cards/${editing.id}` : '/superadmin/showcase-cards',
        { method: isEditing ? 'PUT' : 'POST', body: payload },
      )

      setNotice(response.message)
      closeForm()
      reload()
    } catch (requestError) {
      if (uploadedPath) {
        api('/media', { method: 'DELETE', body: { path: uploadedPath } }).catch(() => {})
      }
      setFormError(requestError)
      setFieldErrors(requestError.errors || {})
    } finally {
      setSaving(false)
    }
  }

  const remove = async () => {
    if (!deleting) return
    try {
      const response = await api(`/superadmin/showcase-cards/${deleting.id}`, { method: 'DELETE' })
      setNotice(response.message)
      setDeleting(null)
      reload()
    } catch (requestError) {
      setNotice(requestError.message)
      setDeleting(null)
    }
  }

  const imageSrc = preview || mediaUrl(values.image_path)

  return (
    <section>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="eyebrow">Beranda</p>
          <h1 className="display mt-3 text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">
            Kartu sorotan
          </h1>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ink-2">
            Kartu foto yang tampil di beranda. Unggah foto, beri nama, lalu simpan. Setiap kartu
            bisa diubah atau dihapus kapan saja.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus size={15} strokeWidth={2.2} />
          Tambah kartu
        </button>
      </header>

      {notice ? (
        <div
          role="status"
          className="mt-4 flex items-start justify-between gap-4 rounded-2xl border border-line bg-paper-2 px-4 py-3 text-sm text-ink-2"
        >
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="text-xs text-ink-3 hover:text-ink"
          >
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
      ) : cards.length === 0 ? (
        <div className="mt-6 rounded-[1.5rem] border border-dashed border-line-strong bg-paper-2 px-6 py-12 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-forest-soft text-forest">
            <Images size={24} strokeWidth={1.8} />
          </span>
          <p className="mt-4 text-lg font-extrabold">Belum ada kartu sorotan.</p>
          <p className="mx-auto mt-1 max-w-[42ch] text-sm text-ink-2">
            Tambahkan foto kegiatan atau momen penting agar beranda punya wajah yang lebih hidup.
          </p>
          <button type="button" onClick={openCreate} className="btn btn-secondary mt-5">
            <ImagePlus size={15} strokeWidth={2} />
            Tambah kartu pertama
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card, index) => (
            <article
              key={card.id}
              className={`group overflow-hidden rounded-[1.5rem] border border-line bg-paper-2 shadow-card ${
                card.is_active ? '' : 'opacity-60'
              }`}
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-forest via-forest-2 to-night">
                {card.image_url ? (
                  <img
                    src={mediaUrl(card.image_url)}
                    alt={card.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-white/45">
                    <ImageOff size={34} strokeWidth={1.5} />
                  </div>
                )}
                <span className="absolute left-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/25 bg-night/45 text-[10px] font-extrabold text-white backdrop-blur-sm">
                  {String(card.sort_order ?? index + 1).padStart(2, '0')}
                </span>
                {!card.is_active ? (
                  <span className="absolute right-3 top-3 rounded-full bg-night/70 px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-[0.08em] text-white backdrop-blur-sm">
                    Nonaktif
                  </span>
                ) : null}
              </div>

              <div className="p-4">
                <h2 className="text-[1.05rem] font-extrabold leading-tight">{card.title}</h2>
                {card.subtitle ? (
                  <p className="mt-1 text-[10px] font-extrabold uppercase tracking-[0.08em] text-signal-ink">
                    {card.subtitle}
                  </p>
                ) : null}
                {card.description ? (
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-2">
                    {card.description}
                  </p>
                ) : null}
                {card.link_url ? (
                  <p className="mt-2 flex items-center gap-1.5 truncate text-[11px] text-ink-3">
                    <ExternalLink size={12} strokeWidth={2} />
                    {card.link_url}
                  </p>
                ) : null}

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => openEdit(card)}
                    className="font-bold text-forest underline-offset-4 hover:underline"
                  >
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(card)}
                    className="text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={closeForm}
        title={editing?.id ? 'Ubah kartu sorotan' : 'Tambah kartu sorotan'}
        description="Foto diunggah saat kamu menekan Simpan."
        wide
      >
        <form onSubmit={submit} className="grid gap-5 md:grid-cols-[0.9fr_1.1fr]" noValidate>
          {formError ? (
            <div className="md:col-span-2">
              <ErrorNote error={formError} />
            </div>
          ) : null}

          <div className="md:row-span-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.35rem] border border-line bg-gradient-to-br from-forest via-forest-2 to-night">
              {imageSrc ? (
                <img src={imageSrc} alt="Pratinjau kartu" className="h-full w-full object-cover" />
              ) : (
                <div className="grid h-full w-full place-items-center px-6 text-center text-white/55">
                  <span>
                    <ImagePlus size={34} strokeWidth={1.5} className="mx-auto" />
                    <span className="mt-3 block text-xs font-bold uppercase tracking-[0.1em]">
                      Belum ada foto
                    </span>
                  </span>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              id="card-image"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={pickImage}
              className="sr-only"
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <label htmlFor="card-image" className="btn btn-secondary cursor-pointer text-xs">
                <Upload size={14} strokeWidth={2} />
                {imageSrc ? 'Ganti foto' : 'Pilih foto'}
              </label>
              {imageSrc ? (
                <button
                  type="button"
                  onClick={removeImage}
                  className="text-xs font-bold text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                >
                  <ImageOff size={14} strokeWidth={2} className="mr-1 inline" />
                  Hapus foto
                </button>
              ) : null}
            </div>
            <p className="mt-2 text-[0.7rem] leading-relaxed text-ink-3">
              JPG, PNG, WebP, atau SVG. Maksimal 8 MB. Foto persegi panjang paling pas.
            </p>
            {fieldErrors.image_path ? (
              <span className="field-error">{fieldErrors.image_path[0]}</span>
            ) : null}
          </div>

          <div className="grid gap-4">
            <label className="block">
              <span className="field-label">
                Nama kartu <span className="text-danger">*</span>
              </span>
              <input
                type="text"
                value={values.title}
                onChange={(event) => update('title', event.target.value)}
                className={`field ${fieldErrors.title ? 'border-danger' : ''}`}
                placeholder="Malam keakraban pengurus"
                required
              />
              {fieldErrors.title ? <span className="field-error">{fieldErrors.title[0]}</span> : null}
            </label>

            <label className="block">
              <span className="field-label">Label kecil</span>
              <input
                type="text"
                value={values.subtitle}
                onChange={(event) => update('subtitle', event.target.value)}
                className="field"
                placeholder="Divisi Kreatif"
              />
            </label>

            <label className="block">
              <span className="field-label">Deskripsi singkat</span>
              <textarea
                value={values.description}
                onChange={(event) => update('description', event.target.value)}
                rows={3}
                className="field resize-y"
                placeholder="Ceritakan momen di balik foto ini."
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Tautan kartu</span>
                <input
                  type="text"
                  value={values.link_url}
                  onChange={(event) => update('link_url', event.target.value)}
                  className={`field ${fieldErrors.link_url ? 'border-danger' : ''}`}
                  placeholder="/kabar atau https://…"
                />
                {fieldErrors.link_url ? (
                  <span className="field-error">{fieldErrors.link_url[0]}</span>
                ) : null}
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
            </div>

            <p className="rounded-2xl bg-paper px-4 py-3 text-[0.72rem] leading-relaxed text-ink-3">
              Kartu tanpa tautan tetap tampil sebagai foto sorotan. Kartu aktif langsung muncul di
              beranda setelah disimpan.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line pt-4 md:col-span-2">
            <button type="button" onClick={closeForm} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan kartu'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus kartu sorotan?"
        description="Foto yang diunggah ikut dihapus dari server."
      >
        <p className="text-sm text-ink-2">
          Kartu <strong>{deleting?.title}</strong> akan dihapus dari beranda dan tidak bisa
          dikembalikan.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setDeleting(null)}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={remove}>
            Hapus kartu
          </button>
        </div>
      </Modal>
    </section>
  )
}
