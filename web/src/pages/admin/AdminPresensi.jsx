import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Copy, Download, RefreshCw } from 'lucide-react'
import { ErrorNote, Loading, Modal, Status } from '../../components/ui'
import { api, downloadFile } from '../../lib/api'
import { formatDate, formatTime } from '../../lib/format'
import { useApi } from '../../lib/useApi'

export default function AdminPresensi() {
  const eventsApi = useApi('/admin/events')
  const events = eventsApi.data?.data ?? []
  const [params, setParams] = useSearchParams()
  const selectedId = params.get('event')
  const selected = events.find((event) => String(event.id) === selectedId) || null
  const presensiApi = useApi(selectedId ? `/admin/events/${selectedId}/presensi` : null, [selectedId])
  const presensi = presensiApi.data

  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [undoTarget, setUndoTarget] = useState(null)
  const [rotateOpen, setRotateOpen] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!selectedId && events.length > 0) {
      const now = new Date()
      const next =
        [...events]
          .filter((event) => new Date(event.starts_at) >= now)
          .sort((a, b) => new Date(a.starts_at) - new Date(b.starts_at))[0] || events[0]
      setParams({ event: String(next.id) }, { replace: true })
    }
  }, [events, selectedId, setParams])

  useEffect(() => {
    setMessage(null)
    setActionError(null)
    setCode('')
  }, [selectedId])

  const run = async (action, successMessage) => {
    setBusy(true)
    setActionError(null)
    try {
      const payload = await action()
      if (successMessage) setMessage(successMessage(payload))
      return payload
    } catch (requestError) {
      setActionError(requestError)
      return null
    } finally {
      setBusy(false)
    }
  }

  const activate = () =>
    run(
      () => api(`/admin/events/${selectedId}/presensi/activate`, { method: 'POST' }),
      (payload) => `${payload.message} ${payload.data.roster} anggota masuk ke roster.`,
    ).then((payload) => {
      if (payload) presensiApi.reload()
    })

  const checkin = async (event) => {
    event.preventDefault()
    if (!code.trim()) return

    await run(
      () =>
        api(`/admin/events/${selectedId}/presensi/checkin`, {
          method: 'POST',
          body: { member_code: code.trim() },
        }),
      (payload) =>
        `${payload.message} ${payload.data.member?.name || ''} (${
          payload.data.member?.code || ''
        }) tercatat.`,
    ).then((payload) => {
      if (payload) {
        setCode('')
        presensiApi.reload()
      }
    })
  }

  const undo = async () => {
    if (!undoTarget) return
    await run(
      () =>
        api(`/admin/events/${selectedId}/presensi/${undoTarget.member_id}`, {
          method: 'DELETE',
        }),
      (payload) => payload.message,
    ).then((payload) => {
      if (payload) {
        setUndoTarget(null)
        presensiApi.reload()
      }
    })
  }

  const rotate = async () => {
    await run(
      () => api(`/admin/events/${selectedId}/presensi/rotate`, { method: 'POST' }),
      (payload) => `${payload.message} Kode baru: ${payload.data.attendance_code}.`,
    ).then((payload) => {
      if (payload) {
        setRotateOpen(false)
        eventsApi.reload()
      }
    })
  }

  const exportCsv = async () => {
    setActionError(null)
    try {
      await downloadFile(
        `/admin/events/${selectedId}/presensi/export`,
        `presensi-${selected?.attendance_code || 'agenda'}.csv`,
      )
      setMessage('Berkas CSV diunduh.')
    } catch (requestError) {
      setActionError(requestError)
    }
  }

  const copyCode = async () => {
    if (!selected) return
    try {
      await navigator.clipboard.writeText(selected.attendance_code)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      setCopied(false)
    }
  }

  const records = presensi?.records ?? []
  const synced = Boolean(presensi?.synced)

  return (
    <section>
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5">
        <div>
          <h1 className="font-serif text-[clamp(2rem,3.6vw,2.8rem)] leading-tight">Presensi</h1>
          <p className="mt-1 max-w-[62ch] text-sm text-ink-2">
            Sinkronkan roster ke layanan Go, lalu catat kode anggota.
          </p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          disabled={!synced}
          className="btn btn-secondary"
        >
          <Download size={15} strokeWidth={1.6} />
          Unduh CSV
        </button>
      </header>

      {eventsApi.error ? (
        <div className="mt-4">
          <ErrorNote error={eventsApi.error} onRetry={eventsApi.reload} />
        </div>
      ) : null}

      <div className="mt-5 grid gap-4 border-b border-line pb-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <label className="block max-w-xl">
          <span className="field-label">Pilih agenda</span>
          <select
            value={selectedId || ''}
            onChange={(event) => setParams({ event: event.target.value })}
            className="field"
          >
            <option value="">Pilih agenda</option>
            {events.map((event) => (
              <option key={event.id} value={String(event.id)}>
                {event.title}, {formatDate(event.starts_at)}
              </option>
            ))}
          </select>
        </label>

        {selected ? (
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-ink-3">
              {formatDate(selected.starts_at)}, {formatTime(selected.starts_at)}, {selected.location}
            </span>
            <button type="button" onClick={copyCode} className="flex items-center gap-1.5 border border-line-strong px-3 py-2 text-ink-2 transition-colors hover:border-forest hover:text-forest">
              {copied ? <Copy size={13} strokeWidth={1.8} /> : <Copy size={13} strokeWidth={1.6} />}
              {copied ? 'Tersalin' : selected.attendance_code}
            </button>
          </div>
        ) : null}
      </div>

      {message ? (
        <p role="status" className="mt-4 border-l-2 border-forest bg-forest-soft/50 px-4 py-2.5 text-sm">
          {message}
        </p>
      ) : null}

      {actionError ? (
        <div className="mt-4">
          <ErrorNote error={actionError} />
        </div>
      ) : null}

      {!selectedId ? (
        <p className="py-10 text-sm text-ink-3">Pilih agenda untuk membuka presensi.</p>
      ) : presensiApi.error ? (
        <div className="mt-5">
          <ErrorNote error={presensiApi.error} onRetry={presensiApi.reload} />
          <p className="mt-3 text-xs leading-relaxed text-ink-3">
            Jalankan layanan Go dengan perintah <code className="bg-paper-3 px-1">go run .</code> di
            folder <code className="bg-paper-3 px-1">presensi</code>, lalu muat ulang halaman.
          </p>
        </div>
      ) : presensiApi.loading && !presensi ? (
        <Loading lines={6} />
      ) : !synced ? (
        <div className="mt-6 border border-line bg-paper-2 p-6">
          <h2 className="font-serif text-2xl">Presensi belum diaktifkan.</h2>
          <p className="mt-2 max-w-[60ch] text-sm leading-relaxed text-ink-2">
            Kirim roster anggota ke layanan presensi lebih dulu. Setelah aktif, anggota bisa
            menyebutkan kode masing-masing di pintu masuk.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" className="btn btn-primary" onClick={activate} disabled={busy}>
              {busy ? 'Mengirim roster…' : 'Aktifkan presensi'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => setRotateOpen(true)}>
              Ganti kode agenda
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <div>
            <form onSubmit={checkin} className="border border-line bg-paper-2 p-4">
              <label className="block">
                <span className="field-label">Kode anggota</span>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={code}
                    onChange={(event) => setCode(event.target.value.toUpperCase())}
                    placeholder="ARK-001"
                    className="field sm:flex-1"
                    autoComplete="off"
                    autoCapitalize="characters"
                  />
                  <button type="submit" className="btn btn-primary" disabled={busy || !code.trim()}>
                    {busy ? 'Mencatat…' : 'Catat kehadiran'}
                  </button>
                </div>
              </label>
              <p className="mt-2 text-[0.7rem] text-ink-3">
                Kode sudah tercatat sebelumnya akan ditolak sebagai duplikat, bukan dihitung dua kali.
              </p>
            </form>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-medium text-ink-2">Kehadiran tercatat, {records.length}</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={presensiApi.reload}
                  className="flex items-center gap-1.5 text-xs text-ink-3 hover:text-forest"
                >
                  <RefreshCw size={13} strokeWidth={1.6} />
                  Muat ulang
                </button>
                <button
                  type="button"
                  onClick={activate}
                  disabled={busy}
                  className="text-xs text-ink-3 hover:text-forest"
                >
                  Sinkronkan ulang roster
                </button>
              </div>
            </div>

            <div className="mt-2 border-t border-line">
              {records.length === 0 ? (
                <p className="py-8 text-sm text-ink-3">
                  Belum ada yang tercatat. Masukkan kode anggota pertama di atas.
                </p>
              ) : (
                records.map((record) => (
                  <article
                    key={record.code}
                    className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line py-3"
                  >
                    <div className="min-w-[12rem] flex-1">
                      <p className="text-sm font-medium">{record.name}</p>
                      <p className="mt-0.5 text-xs text-ink-3">
                        {record.position}, {record.division}
                      </p>
                    </div>
                    <span className="text-xs text-ink-3">{record.code}</span>
                    <span className="text-xs text-ink-2">{formatTime(record.checked_in_at)}</span>
                    <Status value="hadir" />
                    <button
                      type="button"
                      onClick={() => setUndoTarget(record)}
                      className="text-xs text-ink-3 underline-offset-4 hover:text-danger hover:underline"
                    >
                      Batalkan
                    </button>
                  </article>
                ))
              )}
            </div>
          </div>

          <aside className="space-y-6">
            <div className="border border-line p-4">
              <p className="text-xs text-ink-3">Kehadiran</p>
              <p className="mt-1 font-serif text-5xl leading-none [font-variant-numeric:tabular-nums]">
                {presensi?.percent ?? 0}%
              </p>
              <div className="mt-3 h-[3px] bg-paper-3">
                <div
                  className="h-full bg-forest"
                  style={{ width: `${presensi?.percent ?? 0}%` }}
                />
              </div>
              <dl className="mt-4 space-y-2 text-xs">
                <div className="flex justify-between border-b border-line pb-2">
                  <dt className="text-ink-3">Roster</dt>
                  <dd className="[font-variant-numeric:tabular-nums]">{presensi?.roster ?? 0} orang</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-3">Hadir</dt>
                  <dd className="[font-variant-numeric:tabular-nums]">
                    {presensi?.checked_in ?? 0} orang
                  </dd>
                </div>
              </dl>
              <button
                type="button"
                onClick={() => setRotateOpen(true)}
                className="mt-4 text-xs text-ink-3 underline-offset-4 hover:text-forest hover:underline"
              >
                Ganti kode agenda
              </button>
            </div>

            <div className="border border-line p-4">
              <p className="text-xs text-ink-3">Per divisi</p>
              <div className="mt-2">
                {(presensi?.by_division ?? []).map((division) => (
                  <div
                    key={division.division}
                    className="flex items-center justify-between gap-3 border-t border-line py-2 text-xs"
                  >
                    <span className="min-w-0 truncate">{division.division}</span>
                    <span className="shrink-0 text-ink-3 [font-variant-numeric:tabular-nums]">
                      {division.checked_in}/{division.total}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-ink-3">
              Roster berisi {presensi?.roster ?? 0} anggota aktif. Anggota baru harus disinkronkan
              ulang agar bisa dicatat.
            </p>
          </aside>
        </div>
      )}

      <Modal
        open={Boolean(undoTarget)}
        onClose={() => setUndoTarget(null)}
        title="Batalkan kehadiran?"
        description="Catatan di dasbor anggota ikut dihapus."
      >
        <p className="text-sm text-ink-2">
          Kehadiran <strong>{undoTarget?.name}</strong> pada agenda ini akan dihapus. Anggota bisa
          dicatat ulang dengan kode yang sama.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setUndoTarget(null)}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={undo} disabled={busy}>
            Batalkan kehadiran
          </button>
        </div>
      </Modal>

      <Modal
        open={rotateOpen}
        onClose={() => setRotateOpen(false)}
        title="Ganti kode presensi?"
        description="Kode lama tidak berlaku setelah diganti."
      >
        <p className="text-sm text-ink-2">
          Anggota yang memegang kode lama tidak bisa lagi mencatat kehadiran. Setelah mengganti kode,
          sinkronkan ulang roster agar layanan presensi memakai agenda yang benar.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn btn-secondary" onClick={() => setRotateOpen(false)}>
            Batal
          </button>
          <button type="button" className="btn btn-primary" onClick={rotate} disabled={busy}>
            Ganti kode
          </button>
        </div>
      </Modal>
    </section>
  )
}
