import { useMemo, useState } from 'react'
import { KeyRound, Plus, Search, ShieldCheck, UserRound } from 'lucide-react'
import { ErrorNote, Loading, Modal } from '../../components/ui'
import { api } from '../../lib/api'
import { formatDate } from '../../lib/format'
import { useApi } from '../../lib/useApi'

const roleOptions = [
  { value: 'superadmin', label: 'Superadmin' },
  { value: 'admin', label: 'Admin sekretariat' },
  { value: 'pengurus', label: 'Pengurus' },
  { value: 'dosen', label: 'Dosen pembina' },
  { value: 'anggota', label: 'Anggota' },
]

const roleStyles = {
  superadmin: 'bg-signal-soft text-signal-ink',
  admin: 'bg-mint-soft text-forest',
  pengurus: 'bg-[#dcecf7] text-[#1d5b7a]',
  dosen: 'bg-paper-3 text-ink-2',
  anggota: 'bg-paper-3 text-ink-2',
}

const roleLabels = Object.fromEntries(roleOptions.map((role) => [role.value, role.label]))

const emptyForm = { name: '', email: '', role: 'anggota', password: '', member_id: '' }

export default function SuperAdminUsers() {
  const usersApi = useApi('/superadmin/users')
  const membersApi = useApi('/admin/members')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(emptyForm)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [resetTarget, setResetTarget] = useState(null)
  const [resetValue, setResetValue] = useState('')
  const [resetError, setResetError] = useState(null)
  const [resetBusy, setResetBusy] = useState(false)
  const [notice, setNotice] = useState(null)

  const users = usersApi.data?.data ?? []
  const members = membersApi.data?.data ?? []

  const memberOptions = useMemo(() => {
    return members.filter(
      (member) => !member.has_account || member.id === editing?.member?.id,
    )
  }, [members, editing])

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return users
    return users.filter((user) =>
      [user.name, user.email, user.role, user.member?.name]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    )
  }, [users, query])

  const openCreate = () => {
    setEditing({ id: null })
    setValues(emptyForm)
    setFieldErrors({})
    setFormError(null)
  }

  const openEdit = (user) => {
    setEditing(user)
    setValues({
      name: user.name,
      email: user.email,
      role: user.role,
      password: '',
      member_id: user.member?.id ? String(user.member.id) : '',
    })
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

    const payload = {
      name: values.name,
      email: values.email,
      role: values.role,
      password: values.password ? values.password : null,
      member_id: values.member_id ? Number(values.member_id) : null,
    }

    try {
      const isEditing = Boolean(editing?.id)
      const response = await api(
        isEditing ? `/superadmin/users/${editing.id}` : '/superadmin/users',
        { method: isEditing ? 'PUT' : 'POST', body: payload },
      )
      setNotice(response.message)
      closeForm()
      usersApi.reload()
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
      const response = await api(`/superadmin/users/${deleting.id}`, { method: 'DELETE' })
      setNotice(response.message)
      setDeleting(null)
      usersApi.reload()
    } catch (requestError) {
      setNotice(requestError.message)
      setDeleting(null)
    }
  }

  const openReset = (user) => {
    setResetTarget(user)
    setResetValue('')
    setResetError(null)
  }

  const resetPassword = async () => {
    if (!resetTarget) return
    setResetBusy(true)
    setResetError(null)

    try {
      const payload = await api(`/superadmin/users/${resetTarget.id}/password`, {
        method: 'POST',
        body: resetValue.trim() ? { password: resetValue.trim() } : {},
      })
      const temporary = payload.data?.temporary_password
      setNotice(
        `${payload.message}${
          temporary ? ` Sandi sementara untuk ${resetTarget.email}: ${temporary}` : ''
        }`,
      )
      setResetTarget(null)
      setResetValue('')
      usersApi.reload()
    } catch (requestError) {
      setResetError(requestError)
    } finally {
      setResetBusy(false)
    }
  }

  return (
    <section>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">Pengguna</h1>
          <p className="mt-1 max-w-[62ch] text-sm text-ink-2">
            Buat akun, atur peran, dan hubungkan akun ke data anggota. Superadmin punya akses penuh
            ke panel ini.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn btn-primary">
          <Plus size={15} strokeWidth={2.2} />
          Tambah pengguna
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

      {usersApi.error ? (
        <div className="mt-4">
          <ErrorNote error={usersApi.error} onRetry={usersApi.reload} />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <label className="block w-full max-w-xs">
          <span className="sr-only">Cari pengguna</span>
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
              placeholder="Cari nama, email, atau peran"
              className="field pl-9"
            />
          </span>
        </label>
        <p className="text-xs text-ink-3">
          {filtered.length} dari {users.length} akun
        </p>
      </div>

      {usersApi.loading && !usersApi.data ? (
        <Loading lines={6} />
      ) : (
        <div className="mt-4 border-t border-line">
          {filtered.map((user) => (
            <article
              key={user.id}
              className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-line bg-paper-2 p-4"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center bg-mint-soft text-forest">
                {user.role === 'superadmin' ? (
                  <ShieldCheck size={18} strokeWidth={1.9} />
                ) : (
                  <UserRound size={18} strokeWidth={1.9} />
                )}
              </span>

              <div className="min-w-[12rem] flex-1">
                <p className="text-sm font-semibold leading-snug">{user.name}</p>
                <p className="mt-0.5 break-all text-xs text-ink-3">{user.email}</p>
                <p className="mt-1 text-[10px] text-ink-3">
                  Sandi:{' '}
                  {user.password_changed_at
                    ? `diubah ${formatDate(user.password_changed_at)}`
                    : 'belum pernah diubah'}
                </p>
              </div>

              <span
                className={`border border-current/30 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.08em] ${
                  roleStyles[user.role] || 'bg-paper-3 text-ink-2'
                }`}
              >
                {roleLabels[user.role] || user.role}
              </span>

              <div className="hidden min-w-[10rem] text-xs text-ink-2 lg:block">
                {user.member ? (
                  <>
                    <span className="block font-medium">{user.member.name}</span>
                    <span className="text-[10px] text-ink-3">
                      {user.member.code}
                      {user.member.division ? ` · ${user.member.division}` : ''}
                    </span>
                  </>
                ) : (
                  <span className="text-ink-3">Tidak terhubung ke anggota</span>
                )}
              </div>

              <div className="ml-auto flex shrink-0 items-center gap-4 text-xs">
                <button
                  type="button"
                  onClick={() => openReset(user)}
                  className="text-ink-2 underline-offset-4 hover:text-forest hover:underline"
                >
                  Sandi
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(user)}
                  className="text-forest underline-offset-4 hover:underline"
                >
                  Ubah
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(user)}
                  className="text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                >
                  Hapus
                </button>
              </div>
            </article>
          ))}

          {filtered.length === 0 ? (
            <p className="border border-dashed border-line-strong px-5 py-10 text-center text-sm text-ink-3">
              Tidak ada akun yang cocok.
            </p>
          ) : null}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={closeForm}
        title={editing?.id ? 'Ubah pengguna' : 'Tambah pengguna'}
        description="Kata sandi minimal 8 karakter. Kosongkan saat mengubah bila tidak ingin menggantinya."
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
              Nama lengkap <span className="text-danger">*</span>
            </span>
            <input
              type="text"
              value={values.name}
              onChange={(event) => setValues((previous) => ({ ...previous, name: event.target.value }))}
              className={`field ${fieldErrors.name ? 'border-danger' : ''}`}
              required
            />
            {fieldErrors.name ? <span className="field-error">{fieldErrors.name[0]}</span> : null}
          </label>

          <label className="block">
            <span className="field-label">
              Surel <span className="text-danger">*</span>
            </span>
            <input
              type="email"
              value={values.email}
              onChange={(event) => setValues((previous) => ({ ...previous, email: event.target.value }))}
              className={`field ${fieldErrors.email ? 'border-danger' : ''}`}
              required
            />
            {fieldErrors.email ? <span className="field-error">{fieldErrors.email[0]}</span> : null}
          </label>

          <label className="block">
            <span className="field-label">Peran</span>
            <select
              value={values.role}
              onChange={(event) => setValues((previous) => ({ ...previous, role: event.target.value }))}
              className="field"
            >
              {roleOptions.map((role) => (
                <option key={role.value} value={role.value}>
                  {role.label}
                </option>
              ))}
            </select>
            {fieldErrors.role ? <span className="field-error">{fieldErrors.role[0]}</span> : null}
          </label>

          <label className="block">
            <span className="field-label">
              Kata sandi {editing?.id ? '' : <span className="text-danger">*</span>}
            </span>
            <span className="relative block">
              <KeyRound
                size={14}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
              />
              <input
                type="password"
                value={values.password}
                onChange={(event) => setValues((previous) => ({ ...previous, password: event.target.value }))}
                className={`field pl-9 ${fieldErrors.password ? 'border-danger' : ''}`}
                placeholder={editing?.id ? 'Biarkan kosong' : 'Minimal 8 karakter'}
                autoComplete="new-password"
              />
            </span>
            {fieldErrors.password ? <span className="field-error">{fieldErrors.password[0]}</span> : null}
          </label>

          <label className="block md:col-span-2">
            <span className="field-label">Hubungkan ke anggota</span>
            <select
              value={values.member_id}
              onChange={(event) => setValues((previous) => ({ ...previous, member_id: event.target.value }))}
              className="field"
            >
              <option value="">Tidak terhubung</option>
              {memberOptions.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name} — {member.code}
                  {member.division ? ` (${member.division.short_name})` : ''}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-[0.7rem] text-ink-3">
              Akun yang terhubung bisa melihat presensi dan identitas keanggotaannya di dasbor.
            </span>
          </label>

          <div className="sticky bottom-0 z-10 -mx-5 mt-2 flex flex-wrap items-center justify-end gap-3 border-t border-line bg-paper-2 px-5 pb-1 pt-4 md:col-span-2 md:-mx-7 md:px-7">
            <button type="button" onClick={closeForm} className="btn btn-secondary">
              Batal
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Menyimpan…' : 'Simpan pengguna'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title="Atur ulang kata sandi"
        description={resetTarget ? `${resetTarget.name} · ${resetTarget.email}` : ''}
      >
        <div className="space-y-4">
          {resetError ? <ErrorNote error={resetError} /> : null}
          <label className="block">
            <span className="field-label">Kata sandi baru (opsional)</span>
            <span className="relative block">
              <KeyRound
                size={14}
                strokeWidth={1.8}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
              />
              <input
                type="text"
                value={resetValue}
                onChange={(event) => setResetValue(event.target.value)}
                className="field pl-9"
                placeholder="Kosongkan untuk dibuat otomatis"
                autoComplete="off"
              />
            </span>
            <span className="mt-1 block text-[0.7rem] leading-relaxed text-ink-3">
              Kosongkan agar sistem membuat sandi acak 12 karakter. Sandi baru dikirim ke surel
              pengguna; bila email gagal, sandi ditampilkan sekali di panel ini.
            </span>
          </label>
          <p className="text-[0.7rem] leading-relaxed text-ink-3">
            Sandi lama tidak dapat dilihat karena disimpan sebagai hash. Tindakan ini mengganti
            sandi dan mengeluarkan pengguna dari semua sesi.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-primary"
              onClick={resetPassword}
              disabled={resetBusy}
            >
              {resetBusy ? 'Menyimpan…' : 'Atur ulang sandi'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setResetTarget(null)}
              disabled={resetBusy}
            >
              Batal
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        title="Hapus akun pengguna?"
        description="Tindakan ini tidak bisa dibatalkan."
      >
        <p className="text-sm text-ink-2">
          Akun <strong>{deleting?.name}</strong> ({deleting?.email}) akan dihapus. Data anggota yang
          terhubung tidak ikut terhapus.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setDeleting(null)}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={remove}>
            Hapus akun
          </button>
        </div>
      </Modal>
    </section>
  )
}
