const longDate = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const monthOnly = new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' })
const dayOnly = new Intl.DateTimeFormat('id-ID', { day: '2-digit' })
const shortMonth = new Intl.DateTimeFormat('id-ID', { month: 'short' })
const weekday = new Intl.DateTimeFormat('id-ID', { weekday: 'long' })
const timeOnly = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' })

export function formatDate(value) {
  if (!value) return ''
  return longDate.format(new Date(value)).replace('.', '')
}

export function formatMonth(value) {
  if (!value) return ''
  return monthOnly.format(new Date(value))
}

export function formatDay(value) {
  if (!value) return ''
  return dayOnly.format(new Date(value))
}

export function formatShortMonth(value) {
  if (!value) return ''
  return shortMonth.format(new Date(value)).replace('.', '')
}

export function formatWeekday(value) {
  if (!value) return ''
  return weekday.format(new Date(value))
}

export function formatTime(value) {
  if (!value) return ''
  return timeOnly.format(new Date(value)).replace(':', '.')
}

export function timeRange(start, end) {
  if (!start) return ''
  if (!end) return `${formatTime(start)} WIB`
  return `${formatTime(start)} - ${formatTime(end)} WIB`
}

export function formatRupiah(value) {
  if (!value) return 'Tanpa anggaran'
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function readingTime(post) {
  return `${post?.reading_time ?? 1} menit baca`
}

export function toDateKey(value) {
  const date = new Date(value)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`
}

export function monthGrid(baseDate) {
  const year = baseDate.getFullYear()
  const month = baseDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const startOffset = firstDay.getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()

  const cells = []
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null)
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day))
  }
  while (cells.length % 7 !== 0) {
    cells.push(null)
  }
  return cells
}

export const statusLabels = {
  rencana: 'Rencana',
  berjalan: 'Berjalan',
  selesai: 'Selesai',
  baru: 'Baru',
  diproses: 'Diproses',
  hadir: 'Hadir',
  izin: 'Izin',
  alpa: 'Alpa',
}

export const categoryLabels = {
  internal: 'Internal',
  publik: 'Publik',
  rapat: 'Rapat',
  lomba: 'Lomba',
}
