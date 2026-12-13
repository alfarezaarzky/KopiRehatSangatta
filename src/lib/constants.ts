export const MENU_CATEGORIES = [
  { key: 'kopi', label: 'Kopi', sortOrder: 1 },
  { key: 'non_kopi', label: 'Non-Kopi', sortOrder: 2 },
  { key: 'makanan', label: 'Makanan', sortOrder: 3 },
] as const

export type MenuCategory = (typeof MENU_CATEGORIES)[number]['key']

export const MENU_CATEGORY_KEYS = MENU_CATEGORIES.map((c) => c.key) as MenuCategory[]

export function menuCategoryLabel(key: string): string {
  return MENU_CATEGORIES.find((c) => c.key === key)?.label ?? key
}

/** Status ketersediaan menu hari ini. */
export const MENU_STATUSES = ['tersedia', 'habis', 'unknown'] as const

export type MenuStatus = (typeof MENU_STATUSES)[number]

export const SELECTABLE_MENU_STATUSES = ['tersedia', 'habis'] as const

export type SelectableMenuStatus = (typeof SELECTABLE_MENU_STATUSES)[number]

export const MENU_STATUS_LABELS: Record<MenuStatus, string> = {
  tersedia: 'Tersedia',
  habis: 'Sedang Habis',
  unknown: 'Belum ada data',
}

/** Status tayang artikel. */
export type PublishStatus = 'draft' | 'published'

/** Status penayangan galeri. */
export type GalleryStatus = 'draft' | 'published'

/** Verifikasi ulasan (Google Places style). */
export type ReviewStatus = 'pending' | 'published'

export const FACILITIES = [
  { key: 'wifi', label: 'Wi-Fi Cepat', detail: '50 Mbps, stabil untuk kerja dan kelas daring' },
  { key: 'stop_kontak', label: 'Stop Kontak Banyak', detail: 'Di tiap meja, cukup untuk sekelas' },
  { key: 'ac', label: 'Ruangan Ber-AC', detail: 'Area indoor sejuk, nyaman seharian' },
  { key: 'outdoor', label: 'Area Outdoor', detail: 'Bangku taman dengan pohon rindang' },
  { key: 'non_smoking', label: 'Area Bebas Rokok', detail: 'Seluruh area indoor bebas rokok' },
  { key: 'parkir', label: 'Parkir Luas', detail: 'Gratis untuk motor dan mobil' },
] as const

export type FacilityKey = (typeof FACILITIES)[number]['key']

export const OPERATING_HOURS = 'Setiap hari 10.00 – 23.00 WITA'

export const WHATSAPP_NUMBER = '6285654904024'
export const WHATSAPP_TEXT =
  'Halo Kopi Rehat Sangatta! Saya ingin bertanya/ reservasi tempat.'
export const INSTAGRAM_URL = 'https://www.instagram.com/biannpmngks'
export const TIKTOK_URL = 'https://www.tiktok.com/@kopirehat'

export const CAFE = {
  name: 'Kopi Rehat Sangatta',
  tagline: 'Rehat sejenak, secangkir kopi.',
  description:
    'Kedai kopi bersuasana tenang di Sangatta Utara — tempat melepas penat, mengerjakan tugas, atau berkumpul bersama teman.',
  address: 'Jl. H. Masdar, Gg. Amir, Sangatta Utara, Kab. Kutai Timur, Kalimantan Timur',
  addressShort: 'Jl. H. Masdar Gg. Amir, Sangatta Utara',
  phone: '0856-5490-4024',
  email: 'hello@kopirehat.id',
  hours: OPERATING_HOURS,
} as const

/** Batas penilaian ulasan (1–5). */
export const MIN_RATING = 1
export const MAX_RATING = 5
export const DEFAULT_RATING = 5

/** Jumlah karakter minimum nama ulasan. */
export const REVIEW_NAME_MIN = 2
export const REVIEW_NAME_MAX = 40
export const REVIEW_BODY_MAX = 300
export const REVIEW_BODY_MIN = 10

/** Panjang teks untuk artikel & galeri. */
export const TITLE_MIN = 3
export const TITLE_MAX = 80
export const SLUG_MAX = 80
export const BODY_MAX = 200
export const EXCERPT_MAX = 160

/** Jumlah maksimum item per rencana kunjungan. */
export const MAX_PLAN = 5

/** PIN demo untuk panel admin & kasir. */
export const PIN_PATTERN = /^[0-9]{4}$/
export const MAX_PIN_ATTEMPTS = 5
export const PIN_LOCK_MS = 15 * 60 * 1000

export const MENU_ITEM_NAME_MIN = 3
export const MENU_ITEM_NAME_MAX = 60
export const MENU_DESC_MAX = 120
export const PRICE_MIN = 0
export const PRICE_MAX = 1_000_000

export const STORAGE_KEYS = {
  mock: 'kopi-rehat:mock-data:v1',
  favorites: 'kopi-rehat:favorites:v1',
  theme: 'kopi-rehat:theme:v1',
  intro: 'kopi-rehat:intro-seen:v1',
  plan: 'kopi-rehat:plan:v1',
} as const

export const MOCK_CHANNEL_NAME = 'kopi-rehat:realtime'
export const MOCK_DEMO_PIN = '1234'

export const LOCALE = 'id-ID'
export const CURRENCY_OPTIONS: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
}

/** Ambang data menu dianggap perlu verifikasi ulang. */
export const STALE_THRESHOLD_MS = 24 * 60 * 60 * 1000

export const QUICK_NOTE_PRESETS = [
  'Bahan sedang dikirim.',
  'Sedang antre ramai, mohon ditunggu.',
  'Menu baru saja ditambahkan.',
  'Diskon member berlaku hari ini.',
  'Bisa dipesan lewat WhatsApp.',
] as const
