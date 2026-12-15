import { useMemo, useState } from 'react'
import { Check, Search, UserPlus, X } from 'lucide-react'
import { ErrorNote, Loading, Modal, Status } from '../../components/ui'
import { api } from '../../lib/api'
import { formatDate } from '../../lib/format'
import { useApi } from '../../lib/useApi'

const filters = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'approved', label: 'Disetujui' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'all', label: 'Semua' },
]

const roleOptions = [
  { value: 'anggota', label: 'Anggota' },
  { value: 'pengurus', label: 'Pengurus' },
  { value: 'dosen', label: 'Dosen pembina' },
  { value: 'admin', label: 'Admin sekretariat' },
]

const statusLabels = { pending: 'Menunggu', approved: 'Disetujui', rejected: 'Ditolak' }

export default function SuperAdminRegistrations() {
  const [filter, setFilter] = useState('pending')
  const [query, setQuery] = useState('')
  const registrationsApi = useApi(
    filter === 'all' ? '/superadmin/registrations' : `/superadmin/registrations?status=${filter}`,
    [filter],
  )

  const [approveTarget, setApproveTarget] = useState(null)
  const [role, setRole] = useState('anggota')
  const [rejectTarget, setRejectTarget] = useState(null)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState(null)
  const [notice, setNotice] = useState(null)

  const registrations = registrationsApi.data?.data ?? []

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return registrations
    return registrations.filter((item) =>
      [item.name, item.email, item.class_name, item.division]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term)),
    )
  }, [registrations, query])

  const pendingCount = registrations.filter((item) => item.status === 'pending').length

  const openApprove = (registration) => {
    setApproveTarget(registration)
    setRole('anggota')
    setActionError(null)
  }

  const approve = async () => {
    if (!approveTarget) return
    setBusy(true)
    setActionError(null)

    try {
      const payload = await api(`/superadmin/registrations/${approveTarget.id}/approve`, {
        method: 'POST',
        body: { role },
      })
      setNotice({
        message: payload.message,
        password: payload.data?.temporary_password || null,
        email: payload.data?.user?.email,
      })
      setApproveTarget(null)
      registrationsApi.reload()
    } catch (requestError) {
      setActionError(requestError)
    } finally {
      setBusy(false)
    }
  }

  const openReject = (registration) => {
    setRejectTarget(registration)
    setReason('')
    setActionError(null)
  }

  const reject = async () => {
    if (!rejectTarget) return
    setBusy(true)
    setActionError(null)

    try {
      const payload = await api(`/superadmin/registrations/${rejectTarget.id}/reject`, {
        method: 'POST',
        body: { reason: reason.trim() || null },
      })
      setNotice({ message: payload.message })
      setRejectTarget(null)
      registrationsApi.reload()
    } catch (requestError) {
      setActionError(requestError)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">Pendaftaran</h1>
          <p className="mt-1 max-w-[62ch] text-sm text-ink-2">
            Setujui pendaftar agar akun dibuat otomatis. Akun dan kata sandi dikirim ke surel
            pendaftar.
          </p>
        </div>
        <span className="inline-flex items-center gap-2 border border-line bg-paper-2 px-3 py-2 text-xs text-ink-2">
          <UserPlus size={14} strokeWidth={1.8} />
          {pendingCount} menunggu persetujuan
        </span>
      </header>

      {notice ? (
        <div className="mt-4 border-l-2 border-forest bg-forest-soft/50 px-4 py-3 text-sm">
          <p>{notice.message}</p>
          {notice.password ? (
            <p className="mt-2 text-xs leading-relaxed">
              Surel gagal dikirim. Sampaikan kata sandi sementara ke <b>{notice.email}</b>:{' '}
              <code className="bg-paper-3 px-1.5 py-0.5 font-mono">{notice.password}</code>
            </p>
          ) : null}
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="mt-2 text-[0.7rem] text-ink-3 underline-offset-4 hover:underline"
          >
            Tutup pemberitahuan
          </button>
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
        <div className="flex flex-wrap gap-1">
          {filters.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setFilter(item.value)}
              className={`px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors ${
                filter === item.value
                  ? 'bg-forest text-white'
                  : 'border border-line-strong text-ink-2 hover:border-forest hover:text-forest'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className="relative block w-full max-w-xs">
          <Search
            size={14}
            strokeWidth={1.8}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari nama atau surel"
            className="field pl-9"
          />
        </label>
      </div>

      {registrationsApi.error ? (
        <div className="mt-4">
          <ErrorNote error={registrationsApi.error} onRetry={registrationsApi.reload} />
        </div>
      ) : registrationsApi.loading && !registrations.length ? (
        <Loading lines={5} />
      ) : filtered.length === 0 ? (
        <p className="py-12 text-center text-sm text-ink-3">
          Belum ada pendaftaran pada filter ini.
        </p>
      ) : (
        <div className="mt-2 divide-y divide-line">
          {filtered.map((registration) => (
            <article key={registration.id} className="py-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium">{registration.name}</p>
                  <p className="mt-0.5 text-xs text-ink-3">
                    {registration.email} · {registration.class_name}
                    {registration.division ? ` · ${registration.division}` : ''}
                  </p>
                  <p className="mt-1 text-[0.7rem] text-ink-3">
                    Didaftarkan {formatDate(registration.created_at)}
                  </p>
                </div>
                <Status
                  value={registration.status}
                  label={statusLabels[registration.status] || registration.status}
                />
              </div>

              {registration.message ? (
                <p className="mt-3 max-w-[70ch] border-l-2 border-line pl-3 text-xs leading-relaxed text-ink-2">
                  {registration.message}
                </p>
              ) : null}

              {registration.rejection_reason ? (
                <p className="mt-2 text-xs text-danger">Alasan: {registration.rejection_reason}</p>
              ) : null}

              {registration.status === 'pending' ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openApprove(registration)}
                    className="inline-flex items-center gap-1.5 bg-forest px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-white transition-colors hover:bg-forest-2"
                  >
                    <Check size={13} strokeWidth={2} />
                    Setujui
                  </button>
                  <button
                    type="button"
                    onClick={() => openReject(registration)}
                    className="inline-flex items-center gap-1.5 border border-line-strong px-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em] text-ink-2 transition-colors hover:border-danger hover:text-danger"
                  >
                    <X size={13} strokeWidth={2} />
                    Tolak
                  </button>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(approveTarget)}
        onClose={() => setApproveTarget(null)}
        title="Setujui pendaftaran"
        description={approveTarget ? `${approveTarget.name} · ${approveTarget.email}` : ''}
      >
        <div className="space-y-4">
          {actionError ? <ErrorNote error={actionError} /> : null}
          <label className="block">
            <span className="field-label">Peran akun</span>
            <select
              value={role}
              onChange={(event) => setRole(event.target.value)}
              className="field"
            >
              {roleOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-[0.7rem] text-ink-3">
              Kata sandi dibuat otomatis dan dikirim ke surel pendaftar.
            </span>
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={approve} disabled={busy}>
              {busy ? 'Memproses…' : 'Setujui dan kirim akun'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setApproveTarget(null)}
              disabled={busy}
            >
              Batal
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Tolak pendaftaran"
        description={rejectTarget ? `${rejectTarget.name} · ${rejectTarget.email}` : ''}
      >
        <div className="space-y-4">
          {actionError ? <ErrorNote error={actionError} /> : null}
          <label className="block">
            <span className="field-label">Alasan (opsional)</span>
            <textarea
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              rows={3}
              maxLength={200}
              className="field"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={reject} disabled={busy}>
              {busy ? 'Memproses…' : 'Tolak pendaftaran'}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRejectTarget(null)}
              disabled={busy}
            >
              Batal
            </button>
          </div>
        </div>
      </Modal>
    </section>
  )
}
