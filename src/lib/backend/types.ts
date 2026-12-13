import type {
  FacilityKey,
  GalleryStatus,
  MenuCategory,
  MenuStatus,
  PublishStatus,
  ReviewStatus,
} from '../constants'

export interface MenuItem {
  id: string
  name: string
  category: MenuCategory
  description: string | null
  price: number
  image: string | null
  is_best_seller: boolean
  status: MenuStatus
  updated_at: string | null
}

export interface Article {
  id: string
  slug: string
  title: string
  excerpt: string | null
  body: string | null
  cover: string | null
  published_at: string
  status: PublishStatus
  tag: string | null
}

export interface GalleryPhoto {
  id: string
  caption: string | null
  image: string
  area: FacilityKey | 'indoor' | 'outdoor' | 'bar'
  status: GalleryStatus
  created_at: string
}

export interface Review {
  id: string
  author_name: string
  rating: number
  body: string | null
  created_at: string
  status: ReviewStatus
}

export interface ReservationSlot {
  date: string
  times: string[]
}

/** Konfigurasi kedai yang bisa diubah admin. */
export interface CafeSettings {
  whatsapp_number: string
  instagram_url: string
  tiktok_url: string
  address: string
  hours: string
}

export type UserRole = 'admin' | 'staff'

/** Akun yang masuk lewat login. Petugas terbatas; admin akses penuh. */
export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface LoginInput {
  email: string
  password: string
}

export type PinErrorCode =
  | 'PIN_INVALID'
  | 'PIN_LOCKED'
  | 'ENTITY_NOT_FOUND'
  | 'PIN_FORMAT'

export type PinResult =
  | { ok: true }
  | {
      ok: false
      error: PinErrorCode
      attempts_left?: number
      locked_until?: string | null
    }

export type Unsubscribe = () => void

/** Input editor admin (semua field opsional kecuali id saat mengubah). */
export type PartialMenuItemInput = Partial<MenuItem> & { id?: string }
export type PartialArticleInput = Partial<Article> & { id?: string }
export type PartialGalleryInput = Partial<GalleryPhoto> & { id?: string }

/**
 * Backend tunggal untuk aplikasi. Bila kredensial Supabase tersedia di
 * environment, dipakai Supabase; selain itu mode demo lokal (mock).
 */
export interface Backend {
  /** true bila backend ini memakai data lokal (mode demo). */
  readonly isMock: boolean

  login(input: LoginInput): Promise<AuthUser | null>
  logout(): Promise<void>

  listMenu(): Promise<MenuItem[]>
  getMenuItems(ids: string[]): Promise<MenuItem[]>
  adminSaveMenuItem(item: Partial<MenuItem> & { id?: string }): Promise<MenuItem>
  adminDeleteMenuItem(id: string): Promise<void>

  listArticles(onlyPublished?: boolean): Promise<Article[]>
  getArticleBySlug(slug: string): Promise<Article | null>
  adminSaveArticle(article: Partial<Article> & { id?: string }): Promise<Article>
  adminDeleteArticle(id: string): Promise<void>

  listGallery(onlyPublished?: boolean): Promise<GalleryPhoto[]>
  adminSaveGallery(photo: Partial<GalleryPhoto> & { id?: string }): Promise<GalleryPhoto>
  adminDeleteGallery(id: string): Promise<void>

  listReviews(onlyPublished?: boolean): Promise<Review[]>
  submitReview(input: {
    author_name: string
    rating: number
    body: string
  }): Promise<Review>
  adminSetReviewStatus(id: string, status: ReviewStatus): Promise<void>
  adminDeleteReview(id: string): Promise<void>

  getSettings(): Promise<CafeSettings>
  adminSaveSettings(settings: Partial<CafeSettings>): Promise<void>

  verifyPin(pin: string): Promise<PinResult>
  subscribe(onChange: () => void): Unsubscribe
}
