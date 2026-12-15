import MemberPortrait from '../components/MemberPortrait'
import { Status } from '../components/ui'
import { categoryLabels, formatDate, formatTime, statusLabels } from '../lib/format'

export const memberResource = {
  key: 'members',
  endpoint: '/admin/members',
  title: 'Anggota',
  description: 'Data pengurus, koordinator, dan pembina. Kode anggota dipakai untuk presensi.',
  singular: 'anggota',
  searchKeys: ['name', 'position', 'code', 'class_name'],
  columns: [
    {
      render: (item) => (
        <div className="flex min-w-0 items-center gap-3">
          <MemberPortrait
            member={item}
            ratio="aspect-square"
            className="h-10 w-10 shrink-0 border border-line"
            initialsSize="text-sm"
          />
          <div className="min-w-0">
            <p className="text-sm font-medium leading-snug">{item.name}</p>
            <p className="mt-0.5 text-xs text-ink-3">
              {item.position}, {item.class_name}
            </p>
          </div>
        </div>
      ),
    },
    { label: 'Seksi bidang', render: (item) => item.division?.name || 'Pengurus inti' },
    { label: 'Kode', render: (item) => item.code },
    { label: 'Status', render: (item) => (item.is_active ? 'Aktif' : 'Nonaktif') },
  ],
  fields: [
    { name: 'name', label: 'Nama lengkap', type: 'text', required: true },
    { name: 'position', label: 'Jabatan', type: 'text', required: true },
    {
      name: 'tier',
      label: 'Tingkat',
      type: 'select',
      required: true,
      options: [
        { value: 'inti', label: 'Pengurus inti' },
        { value: 'koordinator', label: 'Koordinator divisi' },
        { value: 'anggota', label: 'Anggota' },
        { value: 'pembina', label: 'Pembina' },
      ],
    },
    { name: 'class_name', label: 'Kelas', type: 'text', required: true },
    { name: 'division_id', label: 'Seksi bidang', type: 'division' },
    { name: 'code', label: 'Kode anggota', type: 'text', hint: 'Kosongkan untuk dibuat otomatis.' },
    { name: 'nis', label: 'NIM', type: 'text', hint: 'Nomor induk anggota, tampil di kartu anggota divisi.' },
    { name: 'email', label: 'Surel', type: 'email' },
    { name: 'instagram', label: 'Instagram', type: 'text' },
    {
      name: 'photo_path',
      label: 'Foto potret',
      type: 'image',
      kind: 'member',
      wide: true,
      hint: 'Unggah PNG latar transparan. Foto tampil sebagai lapisan depan di atas warna kartu.',
    },
    {
      name: 'photo_bg',
      label: 'Warna latar kartu foto',
      type: 'color',
      hint: 'Warna di belakang foto transparan. Kosongkan untuk memakai warna tema.',
    },
    { name: 'bio', label: 'Catatan singkat', type: 'textarea', wide: true },
    { name: 'is_active', label: 'Masih aktif di kepengurusan', type: 'checkbox' },
  ],
  defaults: { tier: 'anggota', is_active: true, photo_bg: '#e4ddca' },
}

export const programResource = {
  key: 'programs',
  endpoint: '/admin/programs',
  title: 'Program kerja',
  description: 'Rencana, capaian, dan anggaran tiap program. Perbarui capaian setelah rapat divisi.',
  singular: 'program',
  searchKeys: ['title', 'summary'],
  columns: [
    {
      render: (item) => (
        <div className="min-w-0">
          <p className="text-sm font-medium leading-snug">{item.title}</p>
          <p className="mt-0.5 line-clamp-1 text-xs text-ink-3">{item.division?.name || 'Lintas divisi'}</p>
        </div>
      ),
    },
    { label: 'Status', render: (item) => <Status value={item.status} /> },
    { label: 'Capaian', render: (item) => `${item.progress}%` },
  ],
  fields: [
    { name: 'title', label: 'Nama program', type: 'text', required: true, wide: true },
    { name: 'division_id', label: 'Seksi bidang', type: 'division' },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      required: true,
      options: [
        { value: 'rencana', label: 'Rencana' },
        { value: 'berjalan', label: 'Berjalan' },
        { value: 'selesai', label: 'Selesai' },
      ],
    },
    { name: 'summary', label: 'Ringkasan', type: 'text', required: true, wide: true },
    { name: 'description', label: 'Deskripsi', type: 'textarea', required: true, wide: true },
    { name: 'starts_on', label: 'Mulai', type: 'date' },
    { name: 'ends_on', label: 'Selesai', type: 'date' },
    { name: 'budget', label: 'Anggaran (Rp)', type: 'number' },
    { name: 'progress', label: 'Capaian (%)', type: 'number' },
    { name: 'is_featured', label: 'Tampilkan di beranda', type: 'checkbox' },
  ],
  defaults: { status: 'rencana', progress: 0, budget: 0, is_featured: false },
}

export const eventResource = {
  key: 'events',
  endpoint: '/admin/events',
  title: 'Agenda',
  description: 'Jadwal rapat, acara, dan agenda internal. Kode presensi dibuat otomatis.',
  singular: 'agenda',
  searchKeys: ['title', 'location', 'attendance_code'],
  columns: [
    {
      render: (item) => (
        <div className="min-w-0">
          <p className="text-sm font-medium leading-snug">{item.title}</p>
          <p className="mt-0.5 text-xs text-ink-3">
            {formatDate(item.starts_at)}, {formatTime(item.starts_at)}, {item.location}
          </p>
        </div>
      ),
    },
    {
      label: 'Kategori',
      render: (item) => categoryLabels[item.category] || item.category,
    },
    { label: 'Kode', render: (item) => item.attendance_code },
  ],
  fields: [
    { name: 'title', label: 'Nama agenda', type: 'text', required: true, wide: true },
    { name: 'location', label: 'Lokasi', type: 'text', required: true },
    {
      name: 'category',
      label: 'Kategori',
      type: 'select',
      required: true,
      options: [
        { value: 'internal', label: 'Internal' },
        { value: 'publik', label: 'Publik' },
        { value: 'rapat', label: 'Rapat' },
        { value: 'lomba', label: 'Lomba' },
      ],
    },
    { name: 'starts_at', label: 'Mulai', type: 'datetime', required: true },
    { name: 'ends_at', label: 'Selesai', type: 'datetime' },
    { name: 'description', label: 'Keterangan', type: 'textarea', wide: true },
    { name: 'is_public', label: 'Tampilkan di agenda publik', type: 'checkbox' },
  ],
  defaults: { category: 'internal', is_public: true },
}

export const postResource = {
  key: 'posts',
  endpoint: '/admin/posts',
  title: 'Kabar',
  description: 'Tulisan yang tampil di halaman kabar dan beranda.',
  singular: 'kabar',
  searchKeys: ['title', 'category', 'author'],
  columns: [
    {
      render: (item) => (
        <div className="min-w-0">
          <p className="text-sm font-medium leading-snug">{item.title}</p>
          <p className="mt-0.5 text-xs text-ink-3">
            {item.category}, {formatDate(item.published_at)}
          </p>
        </div>
      ),
    },
    { label: 'Penulis', render: (item) => item.author },
    { label: 'Utama', render: (item) => (item.is_featured ? 'Ya' : 'Tidak') },
  ],
  fields: [
    { name: 'title', label: 'Judul', type: 'text', required: true, wide: true },
    { name: 'category', label: 'Kategori', type: 'text', required: true },
    { name: 'author', label: 'Penulis', type: 'text', required: true },
    { name: 'published_at', label: 'Waktu terbit', type: 'datetime', required: true },
    { name: 'excerpt', label: 'Ringkasan', type: 'textarea', required: true, wide: true },
    { name: 'body', label: 'Isi tulisan', type: 'textarea', required: true, wide: true, rows: 10 },
    { name: 'is_featured', label: 'Jadikan tulisan utama', type: 'checkbox' },
  ],
  defaults: { author: 'Tim Media Aksara', category: 'Kegiatan', is_featured: false },
}

export const resourceStatusLabels = statusLabels
