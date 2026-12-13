import {
  MAX_RATING,
  MIN_RATING,
  MENU_ITEM_NAME_MAX,
  MENU_ITEM_NAME_MIN,
  PIN_PATTERN,
  PRICE_MAX,
  PRICE_MIN,
  REVIEW_BODY_MAX,
  REVIEW_BODY_MIN,
  REVIEW_NAME_MAX,
  REVIEW_NAME_MIN,
  SLUG_MAX,
  TITLE_MAX,
  TITLE_MIN,
} from './constants'

export function validateMenuName(name: string): string | null {
  const trimmed = name.trim()
  if (trimmed.length < MENU_ITEM_NAME_MIN) return 'Nama menu minimal 3 karakter.'
  if (trimmed.length > MENU_ITEM_NAME_MAX) return 'Nama menu maksimal 60 karakter.'
  return null
}

export function validatePrice(price: number): string | null {
  if (!Number.isFinite(price)) return 'Harga tidak valid.'
  if (price < PRICE_MIN) return 'Harga tidak boleh negatif.'
  if (price > PRICE_MAX) return 'Harga terlalu besar (maks Rp 1.000.000).'
  if (!Number.isInteger(price)) return 'Harga harus bilangan bulat rupiah.'
  return null
}

export function validateReviewName(name: string): string | null {
  const trimmed = name.trim()
  if (trimmed.length < REVIEW_NAME_MIN) return 'Nama minimal 2 karakter.'
  if (trimmed.length > REVIEW_NAME_MAX) return 'Nama maksimal 40 karakter.'
  return null
}

export function validateReviewBody(body: string): string | null {
  const trimmed = body.trim()
  if (trimmed.length < REVIEW_BODY_MIN) return 'Ulasan minimal 10 karakter.'
  if (trimmed.length > REVIEW_BODY_MAX) return 'Ulasan maksimal 300 karakter.'
  return null
}

export function validateRating(rating: number): string | null {
  if (!Number.isInteger(rating)) return 'Rating harus bilangan bulat.'
  if (rating < MIN_RATING || rating > MAX_RATING) return 'Rating antara 1 sampai 5.'
  return null
}

export function validateTitle(title: string): string | null {
  const trimmed = title.trim()
  if (trimmed.length < TITLE_MIN) return 'Judul minimal 3 karakter.'
  if (trimmed.length > TITLE_MAX) return 'Judul maksimal 80 karakter.'
  return null
}

export function validateSlug(slug: string): string | null {
  const trimmed = slug.trim()
  if (!/^[a-z0-9-]+$/.test(trimmed)) {
    return 'Slug hanya boleh huruf kecil, angka, dan tanda minus.'
  }
  if (trimmed.length < 3) return 'Slug minimal 3 karakter.'
  if (trimmed.length > SLUG_MAX) return 'Slug maksimal 80 karakter.'
  return null
}

export function validatePinFormat(pin: string): string | null {
  if (!PIN_PATTERN.test(pin)) return 'PIN harus 4 angka.'
  return null
}

/** Membuat slug dari judul (untuk pratinjau form admin). */
export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, SLUG_MAX)
}
