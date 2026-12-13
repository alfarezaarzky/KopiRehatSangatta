import { LOCALE } from './constants'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

/**
 * Format umur data relatif dalam bahasa Indonesia.
 * Mengembalikan "Belum ada data" untuk nilai kosong.
 */
export function relativeTimeId(
  iso: string | null | undefined,
  now: number = Date.now(),
): string {
  if (!iso) return 'Belum ada data'
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return 'Belum ada data'

  const diff = now - then
  if (diff <= 0) return 'baru saja'
  if (diff < MINUTE) return 'baru saja'
  if (diff < HOUR) {
    const minutes = Math.floor(diff / MINUTE)
    return `${minutes} menit lalu`
  }
  if (diff < DAY) {
    const hours = Math.floor(diff / HOUR)
    return `${hours} jam lalu`
  }
  if (diff < 30 * DAY) {
    const days = Math.floor(diff / DAY)
    return `${days} hari lalu`
  }
  const months = Math.floor(diff / (30 * DAY))
  return `${months} bulan lalu`
}

export function formatDateTimeId(iso: string | null | undefined): string {
  if (!iso) return '-'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

export function formatDateId(iso: string | null | undefined): string {
  if (!iso) return '-'
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat(LOCALE, {
    dateStyle: 'long',
  }).format(date)
}

export function formatLockedUntil(
  iso: string | null | undefined,
  now: number = Date.now(),
): string {
  if (!iso) return ''
  const target = new Date(iso).getTime()
  if (Number.isNaN(target)) return ''
  const remaining = target - now
  if (remaining <= 0) return ''
  const minutes = Math.ceil(remaining / MINUTE)
  if (minutes <= 1) return 'kurang dari 1 menit'
  return `${minutes} menit`
}
