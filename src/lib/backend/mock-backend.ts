import {
  MENU_CATEGORIES,
  CAFE,
  MOCK_CHANNEL_NAME,
  MOCK_DEMO_PIN,
  OPERATING_HOURS,
  PIN_LOCK_MS,
  MAX_PIN_ATTEMPTS,
  REVIEW_BODY_MAX,
  REVIEW_BODY_MIN,
  REVIEW_NAME_MAX,
  REVIEW_NAME_MIN,
  STORAGE_KEYS,
  WHATSAPP_NUMBER,
  type MenuStatus,
} from '../constants'
import type {
  Article,
  AuthUser,
  Backend,
  CafeSettings,
  GalleryPhoto,
  LoginInput,
  MenuItem,
  PinResult,
  Review,
  Unsubscribe,
} from './types'

const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface MockBackendOptions {
  storage?: StorageLike
  latencyMs?: number
  broadcast?: boolean
  seed?: MockState
}

interface MockUser {
  id: string
  name: string
  email: string
  password: string
  role: AuthUser['role']
}

/** Akun demo mode lokal. */
const DEMO_USERS: MockUser[] = [
  {
    id: 'u-admin-demo',
    name: 'Admin Kopi Rehat Sangatta',
    email: 'admin@kopirehat.id',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 'u-staff-demo',
    name: 'Barista Rehat',
    email: 'barista@kopirehat.id',
    password: 'barista123',
    role: 'staff',
  },
]

export interface MockState {
  version: 1
  menu: MenuItem[]
  articles: Article[]
  gallery: GalleryPhoto[]
  reviews: Review[]
  settings: CafeSettings
  pin: { pin: string; failed_attempts: number; locked_until: string | null }
}

function createId(): string {
  const cryptoObj = globalThis.crypto as Crypto | undefined
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID()
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const rand = (Math.random() * 16) | 0
    const value = char === 'x' ? rand : (rand & 0x3) | 0x8
    return value.toString(16)
  })
}

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
    removeItem: (key) => {
      map.delete(key)
    },
  }
}

function menu(
  id: string,
  name: string,
  category: MenuItem['category'],
  price: number,
  description: string,
  image: string | null,
  is_best_seller: boolean,
  status: MenuStatus,
  updatedOffsetMs: number | null,
): MenuItem {
  return {
    id,
    name,
    category,
    description,
    price,
    image,
    is_best_seller,
    status,
    updated_at: updatedOffsetMs === null ? null : new Date(Date.now() - updatedOffsetMs).toISOString(),
  }
}

function article(
  id: string,
  slug: string,
  title: string,
  excerpt: string,
  body: string,
  cover: string,
  publishedOffsetMs: number,
  tag: string,
): Article {
  return {
    id,
    slug,
    title,
    excerpt,
    body,
    cover,
    published_at: new Date(Date.now() - publishedOffsetMs).toISOString(),
    status: 'published',
    tag,
  }
}

/**
 * Data contoh Kopi Rehat: 20 menu, 4 artikel, 8 galeri, 4 ulasan.
 * PIN demo untuk panel kasir/admin: 1234.
 */
export function buildSeedState(now: number = Date.now()): MockState {
  const iso = (offsetMs: number) => new Date(now - offsetMs).toISOString()

  const menuItems: MenuItem[] = [
    // Kopi (8)
    menu('m-kopi-01', 'Es Kopi Susu Rehat', 'kopi', 22000, 'Signature: espresso, susu segar, gula aren lokal.', '/img/iced-coffee-1000.webp', true, 'tersedia', 20 * MINUTE),
    menu('m-kopi-02', 'Kopi Susu Gula Aren Panas', 'kopi', 20000, 'Espresso dan susu steamed dengan sirup gula aren.', '/img/cappuccino-1000.webp', true, 'tersedia', 20 * MINUTE),
    menu('m-kopi-03', 'Americano Dingin', 'kopi', 18000, 'Double shot espresso, air soda, es batu.', '/img/iced-coffee-2-1000.webp', false, 'tersedia', 40 * MINUTE),
    menu('m-kopi-04', 'Cappucino Sangatta', 'kopi', 24000, 'Rasio klasik 1:1:1 dengan latte art dari barista.', '/img/cappuccino-2-1000.webp', true, 'tersedia', 40 * MINUTE),
    menu('m-kopi-05', 'Cafe Latte', 'kopi', 24000, 'Espresso lembut dengan susu bertekstur sutra.', '/img/cappuccino-3-1000.webp', false, 'tersedia', 40 * MINUTE),
    menu('m-kopi-06', 'V60 Single Origin', 'kopi', 28000, 'Manual brew, biji Arabika Gayo, catatan rasa cokelat-citrus.', '/img/barista-1000.webp', false, 'tersedia', 2 * HOUR),
    menu('m-kopi-07', 'Espresso Macchiato', 'kopi', 19000, 'Dua shot espresso dengan satu sendok foam.', '/img/cappuccino-2-1000.webp', false, 'tersedia', 2 * HOUR),
    menu('m-kopi-08', 'Kopi Tubruk Rehat', 'kopi', 12000, 'Cara tradisional: bubuk halus, air panas, cangkir tanah.', '/img/iced-coffee-3-1000.webp', false, 'tersedia', 5 * HOUR),
    // Non-kopi (6)
    menu('m-nk-01', 'Matcha Latte', 'non_kopi', 26000, 'Matcha ceremonial grade dan susu segar.', '/img/matcha-1000.webp', true, 'tersedia', 35 * MINUTE),
    menu('m-nk-02', 'Cokelat Panas Rehat', 'non_kopi', 24000, 'Dark chocolate 64% dengan marshmallow.', '/img/matcha-2-1000.webp', false, 'tersedia', 35 * MINUTE),
    menu('m-nk-03', 'Red Velvet Latte', 'non_kopi', 26000, 'Manis lembut, warna cantik, cocok untuk konten.', '/img/iced-coffee-2-1000.webp', false, 'tersedia', 35 * MINUTE),
    menu('m-nk-04', 'Teh Melati Panas/Dingin', 'non_kopi', 12000, 'Teh melati seduhan teh celup premium.', '/img/matcha-3-1000.webp', false, 'tersedia', 3 * HOUR),
    menu('m-nk-05', 'Lemon Tea Sparkling', 'non_kopi', 20000, 'Teh lemon dengan soda, segar untuk siang hari.', '/img/matcha-3-1000.webp', false, 'tersedia', 3 * HOUR),
    menu('m-nk-06', 'Susu Cokelat Anak', 'non_kopi', 15000, 'Cokelat susu untuk adik-adik yang belajar.', '/img/matcha-2-1000.webp', false, 'habis', 26 * HOUR),
    // Makanan (6)
    menu('m-mk-01', 'Roti Bakar Cokelat Keju', 'makanan', 20000, 'Roti bakar mentega, cokelat, keju parut.', '/img/toast-1000.webp', true, 'tersedia', 50 * MINUTE),
    menu('m-mk-02', 'Croissant Butter', 'makanan', 18000, 'Butter croissant 27 lapis, dipanggang tiap pagi.', '/img/toast-2-1000.webp', false, 'tersedia', 50 * MINUTE),
    menu('m-mk-03', 'Kentang Goreng Rehat', 'makanan', 16000, 'Potong tebal, taburan bubuk barbeque.', '/img/snack-1000.webp', false, 'tersedia', 50 * MINUTE),
    menu('m-mk-04', 'Pisang Goreng Madu', 'makanan', 18000, 'Pisang manis digoreng crispy, disiram madu.', '/img/snack-2-1000.webp', false, 'tersedia', 4 * HOUR),
    menu('m-mk-05', 'Nasi Goreng Rehat', 'makanan', 28000, 'Nasi goreng rumahan dengan telur mata sapi.', '/img/snack-3-1000.webp', true, 'tersedia', 4 * HOUR),
    menu('m-mk-06', 'Mie Goreng Spesial', 'makanan', 26000, 'Mie goreng kecap dengan sayuran dan sosis.', '/img/snack-3-1000.webp', false, 'habis', 30 * HOUR),
  ]

  const articles: Article[] = [
    article(
      'a-01',
      'kenalan-dulu-sama-kopi-rehat',
      'Kenalan Dulu, Sama Kopi Rehat Sangatta',
      'Dari kursi kayu panjang sampai kopi tubruk — cerita di balik kedai kopi di Sangatta Utara.',
      'Kopi Rehat Sangatta dibuka dengan satu ide sederhana: kota ini butuh tempat duduk yang tidak mengusir. Mahasiswa butuh meja untuk mengerjakan tugas sampai malam, pekerja kantoran butuh sudut tenang sebelum rapat, dan penikmat kopi butuh secangkir yang jujur.\n\nKami mulai dari kursi kayu panjang dan mesin espresso bekas. Namanya “Rehat” kami pilih karena itu yang paling sering hilang sehari-hari: rehat. Sekarang, tiga tahun kemudian, kursi panjang itu masih di tempatnya — hanya sekarang ada Wi-Fi, stop kontak di tiap meja, dan 24 varian menu.\n\nKalau kamu lewat Jl. H. Masdar, Gg. Amir, di Sangatta Utara, mampirlah. Tidak harus pesan kopi; duduk saja dulu, itu juga rehat.',
      '/img/hero-cafe-1000.webp',
      2 * DAY,
      'Cerita Kami',
    ),
    article(
      'a-02',
      'panduan-wfc-work-from-cafe',
      'Panduan WFC: Work From Cafe Ala Rehat',
      'Wi-Fi, stop kontak, dan kursi nyaman — cara memaksimalkan hari kerja dari kedai.',
      'Bekerja dari kedai (work from cafe) bukan sekadar gaya; ada ilmunya. Pertama, datang sebelum jam 10 pagi — kursi dekat stop kontak adalah yang pertama habis. Kedua, pesan satu menu “jangka panjang” seperti Americano atau teh, lalu tambah makanan ringan tiap tiga jam.\n\nKami menyiapkan Wi-Fi 50 Mbps, stop kontak di hampir semua meja indoor, dan area non-smoking penuh. Untuk kelas daring, pojok belakang paling sepi; untuk Zoom, gunakan headset — musik latar kami kadang naik volume sore hari.\n\nDan kalau kamu tipe orang yang lupa makan saat kerja: layanan pesan-antar meja kami aktif sampai 22.30. Angkat tangan, barista akan datang.',
      '/img/interior-1000.webp',
      5 * DAY,
      'Tips',
    ),
    article(
      'a-03',
      'menu-musim-dingin-malang',
      'Menu Hangat Kopi Rehat Sangatta',
      'Minuman hangat untuk menemani hari: daftar latte, cokelat, dan kopi tubruk.',
      'Kopi hangat cocok dinikmati kapan saja. Untuk musim ini kami merilis tiga menu hangat: Cappucino Sangatta dengan latte art, Cokelat Panas 64% dengan marshmallow, dan Kopi Tubruk yang paling jujur di antara semuanya.\n\nUntuk yang tidak minum kopi, Teh Melati atau Susu Cokelat hangat cocok menemani waktu santai. Semua menu panas bisa dibuat “less sugar” atau tanpa gula sama sekali — cukup bilang ke barista.\n\nMenu musim ini berlaku sampai akhir bulan; setelah itu kami roling varian baru mengikuti hasil survei pelanggan (bagian ulasan di bawah halaman).',
      '/img/cappuccino-3-1000.webp',
      9 * DAY,
      'Menu',
    ),
    article(
      'a-04',
      'alasan-stop-kontak-di-tiap-meja',
      'Kenapa Kami Pasang Stop Kontak di Tiap Meja',
      'Kisah kecil di balik keputusan paling banyak dilihat pelanggan: colokan di mana-mana.',
      'Dulu kami hanya punya empat colokan, dan setiap sore terjadi perang senyapt senyap: kursi dekat dinding “dipatok” lebih dulu. Kami sadar ini bukan soal listrik — ini soal siapa yang merasa diundang bertahan.\n\nJadi saat renovasi kecil bulan lalu, kami menarik jalur tambahan dan memasang colokan minimal satu per meja indoor. Biayanya tidak seberapa dibanding hasilnya: sekarang sore hari kedai terisi pelanggan yang bekerja, bukan hanya nongkrong sebentar lalu pulang.\n\nKalau kamu membaca artikel ini dari salah satu meja kami, kabari barista — kami senang mendengarnya.',
      '/img/interior-2-1000.webp',
      14 * DAY,
      'Cerita Kami',
    ),
  ]

  const gallery: GalleryPhoto[] = [
    { id: 'g-01', caption: 'Barista sedang aksi siang hari', image: '/img/barista-1000.webp', area: 'bar', status: 'published', created_at: iso(2 * DAY) },
    { id: 'g-02', caption: 'Sudut favorit pelanggan: kursi panjang dekat jendela', image: '/img/interior-2-1000.webp', area: 'indoor', status: 'published', created_at: iso(3 * DAY) },
    { id: 'g-03', caption: 'Area outdoor dengan tanaman rindang', image: '/img/hero-cafe-2-1000.webp', area: 'outdoor', status: 'published', created_at: iso(4 * DAY) },
    { id: 'g-04', caption: 'Es kopi susu signature saat baru dibuat', image: '/img/iced-coffee-1000.webp', area: 'bar', status: 'published', created_at: iso(5 * DAY) },
    { id: 'g-05', caption: 'Meja panjang untuk kerja kelompok', image: '/img/interior-3-1000.webp', area: 'indoor', status: 'published', created_at: iso(6 * DAY) },
    { id: 'g-06', caption: 'Latte art dari barista kami', image: '/img/cappuccino-1000.webp', area: 'bar', status: 'published', created_at: iso(7 * DAY) },
    { id: 'g-07', caption: 'Sudut baca paling sunyi', image: '/img/hero-cafe-3-1000.webp', area: 'indoor', status: 'published', created_at: iso(8 * DAY) },
    { id: 'g-08', caption: 'Outdoor saat matahari sore', image: '/img/hero-cafe-2-1000.webp', area: 'outdoor', status: 'published', created_at: iso(9 * DAY) },
  ]

  const reviews: Review[] = [
    { id: 'r-01', author_name: 'Bima Danu', rating: 5, body: 'Tempat nyaman buat nugas, wifi kencang, kopi susunya juara. Stop kontak di tiap meja nilai plus!', created_at: iso(1 * DAY), status: 'published' },
    { id: 'r-02', author_name: 'Yafiq Komix', rating: 5, body: 'Matcha lattenya asli lho, bukan bubuk murahan. Suasana tenang, pas buat kerja.', created_at: iso(2 * DAY), status: 'published' },
    { id: 'r-03', author_name: 'Rasya Bangladesh', rating: 4, body: 'Kopi enak, parkir agak sempit sore hari. Overall recommended di Sangatta.', created_at: iso(6 * DAY), status: 'published' },
    { id: 'r-04', author_name: 'Angga Ancalong', rating: 5, body: 'Baristanya ramah, roti bakarnya hangat, dan harga masih masuk kantong mahasiswa.', created_at: iso(10 * DAY), status: 'published' },
  ]

  const settings: CafeSettings = {
    whatsapp_number: '6285654904024',
    instagram_url: 'https://www.instagram.com/biannpmngks',
    tiktok_url: 'https://www.tiktok.com/@kopirehat',
    address: 'Jl. H. Masdar, Gg. Amir, Sangatta Utara, Kab. Kutai Timur, Kalimantan Timur',
    hours: 'Setiap hari 10.00 – 23.00 WITA',
  }

  return {
    version: 1,
    menu: menuItems,
    articles,
    gallery,
    reviews,
    settings,
    pin: { pin: MOCK_DEMO_PIN, failed_attempts: 0, locked_until: null },
  }
}

class MockBackend implements Backend {
  readonly isMock = true

  private readonly storage: StorageLike
  private readonly latency: number
  private readonly useBroadcast: boolean
  private state: MockState

  constructor(options: MockBackendOptions = {}) {
    this.storage = options.storage ?? createMemoryStorage()
    this.latency = options.latencyMs ?? 120
    this.useBroadcast = options.broadcast ?? true
    this.state = options.seed ?? this.loadState()
  }

  private loadState(): MockState {
    try {
      const raw = this.storage.getItem(STORAGE_KEYS.mock)
      if (raw) {
        const parsed = JSON.parse(raw) as MockState
        if (parsed && parsed.version === 1 && Array.isArray(parsed.menu)) {
          if (parsed.settings) {
            if (parsed.settings.instagram_url === 'https://www.instagram.com/kopi.rehat') {
              parsed.settings.instagram_url = 'https://www.instagram.com/biannpmngks'
            }
            if (parsed.settings.whatsapp_number === '6281234567890') {
              parsed.settings.whatsapp_number = WHATSAPP_NUMBER
            }
            if (parsed.settings.address === 'Jalan Raya Sulfat (Depan Diorama), Pandanwangi, Kec. Blimbing, Kota Malang, Jawa Timur 65144') {
              parsed.settings.address = CAFE.address
            }
            if (parsed.settings.hours === 'Setiap hari 08.00 – 23.00 WIB') {
              parsed.settings.hours = OPERATING_HOURS
            }
          }
          for (const item of parsed.menu) {
            if (item.name === 'Cappuccino Klasik') item.name = 'Cappucino Sangatta'
          }
          const reviewNameUpdates: Record<string, string> = {
            'Dimas Prakoso': 'Bima Danu',
            'Ayu Lestari': 'Yafiq Komix',
            'Rizal A.': 'Rasya Bangladesh',
            'Nadia S.': 'Angga Ancalong',
          }
          for (const review of parsed.reviews ?? []) {
            review.author_name = reviewNameUpdates[review.author_name] ?? review.author_name
          }
          return parsed
        }
      }
    } catch {
      // data rusak; pakai seed
    }
    return buildSeedState()
  }

  private persist(): void {
    try {
      this.storage.setItem(STORAGE_KEYS.mock, JSON.stringify(this.state))
    } catch {
      // storage penuh/diblokir; tetap pakai state memori
    }
    if (this.useBroadcast && typeof BroadcastChannel !== 'undefined') {
      try {
        const channel = new BroadcastChannel(MOCK_CHANNEL_NAME)
        channel.postMessage('changed')
        channel.close()
      } catch {
        // BroadcastChannel tidak tersedia
      }
    }
  }

  private async delay(): Promise<void> {
    if (this.latency > 0) {
      await new Promise((resolve) => setTimeout(resolve, this.latency))
    }
  }

  private emit(): void {
    this.persist()
    for (const listener of this.listeners) listener()
  }

  private listeners = new Set<() => void>()

  subscribe(onChange: () => void): Unsubscribe {
    this.listeners.add(onChange)
    if (this.useBroadcast && typeof BroadcastChannel !== 'undefined') {
      try {
        const channel = new BroadcastChannel(MOCK_CHANNEL_NAME)
        const handler = (event: MessageEvent) => {
          if (event.data === 'changed') onChange()
        }
        channel.addEventListener('message', handler)
        const unsubscribe = () => {
          channel.removeEventListener('message', handler)
          channel.close()
          this.listeners.delete(onChange)
        }
        return unsubscribe
      } catch {
        // fallback: hanya listener lokal
      }
    }
    return () => {
      this.listeners.delete(onChange)
    }
  }

  async login(input: LoginInput): Promise<AuthUser | null> {
    await this.delay()
    const user = DEMO_USERS.find(
      (u) => u.email === input.email.trim().toLowerCase() && u.password === input.password,
    )
    if (!user) return null
    return { id: user.id, name: user.name, email: user.email, role: user.role }
  }

  async logout(): Promise<void> {
    await this.delay()
  }

  async listMenu(): Promise<MenuItem[]> {
    await this.delay()
    const order = new Map(MENU_CATEGORIES.map((c) => [c.key, c.sortOrder]))
    return [...this.state.menu].sort((a, b) => {
      const cat = (order.get(a.category) ?? 9) - (order.get(b.category) ?? 9)
      if (cat !== 0) return cat
      if (a.is_best_seller !== b.is_best_seller) return a.is_best_seller ? -1 : 1
      return a.name.localeCompare(b.name, 'id')
    })
  }

  async getMenuItems(ids: string[]): Promise<MenuItem[]> {
    await this.delay()
    const set = new Set(ids)
    return this.state.menu.filter((m) => set.has(m.id))
  }

  async adminSaveMenuItem(item: Partial<MenuItem> & { id?: string }): Promise<MenuItem> {
    await this.delay()
    if (item.id) {
      const idx = this.state.menu.findIndex((m) => m.id === item.id)
      if (idx === -1) throw new Error('MENU_NOT_FOUND')
      this.state.menu[idx] = { ...this.state.menu[idx], ...item } as MenuItem
      this.state.menu[idx].updated_at = new Date().toISOString()
      this.emit()
      return this.state.menu[idx]
    }
    const created: MenuItem = {
      id: createId(),
      name: item.name ?? 'Menu baru',
      category: item.category ?? 'kopi',
      description: item.description ?? null,
      price: item.price ?? 0,
      image: item.image ?? null,
      is_best_seller: item.is_best_seller ?? false,
      status: item.status ?? 'tersedia',
      updated_at: new Date().toISOString(),
    }
    this.state.menu.push(created)
    this.emit()
    return created
  }

  async adminDeleteMenuItem(id: string): Promise<void> {
    await this.delay()
    this.state.menu = this.state.menu.filter((m) => m.id !== id)
    this.emit()
  }

  async listArticles(onlyPublished = true): Promise<Article[]> {
    await this.delay()
    const list = onlyPublished
      ? this.state.articles.filter((a) => a.status === 'published')
      : this.state.articles
    return [...list].sort((a, b) => (a.published_at < b.published_at ? 1 : -1))
  }

  async getArticleBySlug(slug: string): Promise<Article | null> {
    await this.delay()
    return this.state.articles.find((a) => a.slug === slug) ?? null
  }

  async adminSaveArticle(articleIn: Partial<Article> & { id?: string }): Promise<Article> {
    await this.delay()
    if (articleIn.id) {
      const idx = this.state.articles.findIndex((a) => a.id === articleIn.id)
      if (idx === -1) throw new Error('ARTICLE_NOT_FOUND')
      this.state.articles[idx] = { ...this.state.articles[idx], ...articleIn } as Article
      this.emit()
      return this.state.articles[idx]
    }
    const created: Article = {
      id: createId(),
      slug: articleIn.slug ?? createId().slice(0, 8),
      title: articleIn.title ?? 'Artikel baru',
      excerpt: articleIn.excerpt ?? null,
      body: articleIn.body ?? null,
      cover: articleIn.cover ?? null,
      published_at: new Date().toISOString(),
      status: articleIn.status ?? 'draft',
      tag: articleIn.tag ?? null,
    }
    this.state.articles.push(created)
    this.emit()
    return created
  }

  async adminDeleteArticle(id: string): Promise<void> {
    await this.delay()
    this.state.articles = this.state.articles.filter((a) => a.id !== id)
    this.emit()
  }

  async listGallery(onlyPublished = true): Promise<GalleryPhoto[]> {
    await this.delay()
    return onlyPublished
      ? this.state.gallery.filter((p) => p.status === 'published')
      : this.state.gallery
  }

  async adminSaveGallery(photo: Partial<GalleryPhoto> & { id?: string }): Promise<GalleryPhoto> {
    await this.delay()
    if (photo.id) {
      const idx = this.state.gallery.findIndex((p) => p.id === photo.id)
      if (idx === -1) throw new Error('PHOTO_NOT_FOUND')
      this.state.gallery[idx] = { ...this.state.gallery[idx], ...photo } as GalleryPhoto
      this.emit()
      return this.state.gallery[idx]
    }
    const created: GalleryPhoto = {
      id: createId(),
      caption: photo.caption ?? null,
      image: photo.image ?? '/img/interior-1000.webp',
      area: photo.area ?? 'indoor',
      status: photo.status ?? 'published',
      created_at: new Date().toISOString(),
    }
    this.state.gallery.push(created)
    this.emit()
    return created
  }

  async adminDeleteGallery(id: string): Promise<void> {
    await this.delay()
    this.state.gallery = this.state.gallery.filter((p) => p.id !== id)
    this.emit()
  }

  async listReviews(onlyPublished = true): Promise<Review[]> {
    await this.delay()
    const list = onlyPublished
      ? this.state.reviews.filter((r) => r.status === 'published')
      : this.state.reviews
    return [...list].sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
  }

  async submitReview(input: {
    author_name: string
    rating: number
    body: string
  }): Promise<Review> {
    await this.delay()
    const name = input.author_name.trim()
    const body = input.body.trim()
    if (name.length < REVIEW_NAME_MIN || name.length > REVIEW_NAME_MAX) {
      throw new Error('REVIEW_NAME_INVALID')
    }
    if (body.length < REVIEW_BODY_MIN || body.length > REVIEW_BODY_MAX) {
      throw new Error('REVIEW_BODY_INVALID')
    }
    const created: Review = {
      id: createId(),
      author_name: name,
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      body,
      created_at: new Date().toISOString(),
      status: 'published',
    }
    this.state.reviews.push(created)
    this.emit()
    return created
  }

  async adminSetReviewStatus(id: string, status: Review['status']): Promise<void> {
    await this.delay()
    const review = this.state.reviews.find((r) => r.id === id)
    if (!review) throw new Error('REVIEW_NOT_FOUND')
    review.status = status
    this.emit()
  }

  async adminDeleteReview(id: string): Promise<void> {
    await this.delay()
    this.state.reviews = this.state.reviews.filter((r) => r.id !== id)
    this.emit()
  }

  async getSettings(): Promise<CafeSettings> {
    await this.delay()
    return { ...this.state.settings }
  }

  async adminSaveSettings(settings: Partial<CafeSettings>): Promise<void> {
    await this.delay()
    this.state.settings = { ...this.state.settings, ...settings }
    this.emit()
  }

  async verifyPin(pin: string): Promise<PinResult> {
    await this.delay()
    if (!/^[0-9]{4}$/.test(pin)) {
      return { ok: false, error: 'PIN_FORMAT' }
    }
    const record = this.state.pin
    if (record.locked_until) {
      const until = new Date(record.locked_until).getTime()
      if (until > Date.now()) {
        return { ok: false, error: 'PIN_LOCKED', locked_until: record.locked_until }
      }
      record.locked_until = null
      record.failed_attempts = 0
    }
    if (record.pin === pin) {
      record.failed_attempts = 0
      return { ok: true }
    }
    const attempts = record.failed_attempts + 1
    record.failed_attempts = attempts
    if (attempts >= MAX_PIN_ATTEMPTS) {
      const lockedUntil = new Date(Date.now() + PIN_LOCK_MS).toISOString()
      record.locked_until = lockedUntil
      return { ok: false, error: 'PIN_LOCKED', locked_until: lockedUntil }
    }
    return { ok: false, error: 'PIN_INVALID', attempts_left: MAX_PIN_ATTEMPTS - attempts }
  }
}

export function createMockBackend(options: MockBackendOptions = {}): Backend {
  return new MockBackend(options)
}
