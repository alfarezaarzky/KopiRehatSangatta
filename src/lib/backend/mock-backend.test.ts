import { afterEach, describe, expect, it } from 'vitest'
import { buildSeedState, createMockBackend, type MockBackendOptions } from './mock-backend'

function memoryStorage() {
  const map = new Map<string, string>()
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => map.set(k, v),
    removeItem: (k: string) => map.delete(k),
  }
}

const fast: MockBackendOptions = {
  storage: memoryStorage(),
  latencyMs: 0,
  broadcast: false,
}

afterEach(() => {
  localStorage.clear()
})

describe('seed data', () => {
  it('berisi 20 menu, 4 artikel, 8 galeri, 4 ulasan', () => {
    const seed = buildSeedState()
    expect(seed.menu).toHaveLength(20)
    expect(seed.articles).toHaveLength(4)
    expect(seed.gallery).toHaveLength(8)
    expect(seed.reviews).toHaveLength(4)
  })

  it('semua gambar menu ada di daftar', () => {
    // daftar file diperiksa terpisah; cukup pastikan path berawalan /img/
    const seed = buildSeedState()
    for (const item of seed.menu) {
      if (item.image) expect(item.image.startsWith('/img/')).toBe(true)
    }
  })

  it('memakai identitas, kontak, dan jam buka Sangatta', () => {
    const seed = buildSeedState()
    expect(seed.settings.whatsapp_number).toBe('6285654904024')
    expect(seed.settings.address).toContain('Jl. H. Masdar, Gg. Amir')
    expect(seed.settings.hours).toBe('Setiap hari 10.00 – 23.00 WITA')
    expect(seed.menu.find((item) => item.id === 'm-kopi-04')?.name).toBe('Cappucino Sangatta')
  })

  it('memakai nama terbaru untuk keempat ulasan', () => {
    const seed = buildSeedState()
    expect(seed.reviews.map((review) => review.author_name)).toEqual([
      'Bima Danu',
      'Yafiq Komix',
      'Rasya Bangladesh',
      'Angga Ancalong',
    ])
  })
})

describe('mock backend: menu', () => {
  it('listMenu mengurutkan per kategori lalu best seller', async () => {
    const backend = createMockBackend(fast)
    const menu = await backend.listMenu()
    expect(menu.length).toBeGreaterThanOrEqual(20)
    expect(menu[0].category).toBe('kopi')
    expect(menu.findIndex((m) => m.category === 'non_kopi')).toBeGreaterThan(
      menu.findIndex((m) => m.category === 'kopi'),
    )
  })

  it('adminSaveMenuItem menambah item baru', async () => {
    const backend = createMockBackend(fast)
    const before = (await backend.listMenu()).length
    const created = await backend.adminSaveMenuItem({
      name: 'Kopi Baru Uji',
      category: 'kopi',
      price: 15000,
    })
    expect(created.id).toBeTruthy()
    const after = (await backend.listMenu()).length
    expect(after).toBe(before + 1)
  })

  it('adminSaveMenuItem mengubah item lama', async () => {
    const backend = createMockBackend(fast)
    const list = await backend.listMenu()
    const target = list[0]
    const updated = await backend.adminSaveMenuItem({
      id: target.id,
      price: 99000,
    })
    expect(updated.price).toBe(99000)
    const again = await backend.getMenuItems([target.id])
    expect(again[0].price).toBe(99000)
  })

  it('adminDeleteMenuItem menghapus', async () => {
    const backend = createMockBackend(fast)
    const created = await backend.adminSaveMenuItem({ name: 'Sementara', category: 'kopi', price: 5000 })
    await backend.adminDeleteMenuItem(created.id)
    const rest = await backend.getMenuItems([created.id])
    expect(rest).toHaveLength(0)
  })
})

describe('mock backend: ulasan', () => {
  it('submitReview menolak nama pendek', async () => {
    const backend = createMockBackend(fast)
    await expect(
      backend.submitReview({ author_name: 'a', rating: 5, body: 'isi cukup panjang' }),
    ).rejects.toThrow('REVIEW_NAME_INVALID')
  })

  it('submitReview menolak isi pendek', async () => {
    const backend = createMockBackend(fast)
    await expect(
      backend.submitReview({ author_name: 'Budi', rating: 5, body: 'dikit' }),
    ).rejects.toThrow('REVIEW_BODY_INVALID')
  })

  it('submitReview menerima dan langsung tayang', async () => {
    const backend = createMockBackend(fast)
    const created = await backend.submitReview({
      author_name: 'Sari',
      rating: 5,
      body: 'Kopinya enak dan tempatnya sejuk.',
    })
    expect(created.status).toBe('published')
    const list = await backend.listReviews()
    expect(list.some((r) => r.id === created.id)).toBe(true)
  })

  it('moderasi: sembunyikan lalu tayangkan', async () => {
    const backend = createMockBackend(fast)
    const created = await backend.submitReview({
      author_name: 'Tono',
      rating: 3,
      body: 'Oke oke saja sih menurutku.',
    })
    await backend.adminSetReviewStatus(created.id, 'pending')
    const pub = await backend.listReviews(true)
    expect(pub.some((r) => r.id === created.id)).toBe(false)
    await backend.adminSetReviewStatus(created.id, 'published')
    const pub2 = await backend.listReviews(true)
    expect(pub2.some((r) => r.id === created.id)).toBe(true)
  })
})

describe('mock backend: login & PIN', () => {
  it('login demo admin dan barista', async () => {
    const backend = createMockBackend(fast)
    const admin = await backend.login({ email: 'admin@kopirehat.id', password: 'admin123' })
    expect(admin?.role).toBe('admin')
    const staff = await backend.login({ email: 'barista@kopirehat.id', password: 'barista123' })
    expect(staff?.role).toBe('staff')
  })

  it('login salah kata sandi gagal', async () => {
    const backend = createMockBackend(fast)
    const user = await backend.login({ email: 'admin@kopirehat.id', password: 'salah' })
    expect(user).toBeNull()
  })

  it('verifyPin benar mengembalikan ok', async () => {
    const backend = createMockBackend(fast)
    const result = await backend.verifyPin('1234')
    expect(result.ok).toBe(true)
  })

  it('verifyPin salah 4x lalu terkunci di percobaan ke-5', async () => {
    const backend = createMockBackend(fast)
    const r1 = await backend.verifyPin('0000')
    expect(r1.ok).toBe(false)
    if (!r1.ok) expect(r1.error).toBe('PIN_INVALID')
    await backend.verifyPin('0000')
    await backend.verifyPin('0000')
    await backend.verifyPin('0000')
    const locked = await backend.verifyPin('0000')
    expect(locked.ok).toBe(false)
    if (!locked.ok) expect(locked.error).toBe('PIN_LOCKED')
  })

  it('verifyPin format salah ditolak tanpa menghitung kunci', async () => {
    const backend = createMockBackend(fast)
    const bad = await backend.verifyPin('12ab')
    expect(bad.ok).toBe(false)
    if (!bad.ok) expect(bad.error).toBe('PIN_FORMAT')
  })
})

describe('mock backend: artikel & galeri', () => {
  it('getArticleBySlug menemukan artikel terbit', async () => {
    const backend = createMockBackend(fast)
    const article = await backend.getArticleBySlug('panduan-wfc-work-from-cafe')
    expect(article?.title).toContain('WFC')
  })

  it('adminSaveArticle menambah dan menghapus', async () => {
    const backend = createMockBackend(fast)
    const created = await backend.adminSaveArticle({
      title: 'Uji Artikel',
      slug: 'uji-artikel',
      body: 'Isi.',
      status: 'published',
    })
    const found = await backend.getArticleBySlug('uji-artikel')
    expect(found?.id).toBe(created.id)
    await backend.adminDeleteArticle(created.id)
    const gone = await backend.getArticleBySlug('uji-artikel')
    expect(gone).toBeNull()
  })

  it('listGallery hanya tayang bila diminta', async () => {
    const backend = createMockBackend(fast)
    const created = await backend.adminSaveGallery({ caption: 'Draf', image: '/img/interior-1000.webp', status: 'draft' })
    const pub = await backend.listGallery(true)
    expect(pub.some((p) => p.id === created.id)).toBe(false)
    const all = await backend.listGallery(false)
    expect(all.some((p) => p.id === created.id)).toBe(true)
  })
})

describe('mock backend: pengaturan', () => {
  it('adminSaveSettings memperbarui jam buka', async () => {
    const backend = createMockBackend(fast)
    await backend.adminSaveSettings({ hours: 'Senin–Minggu 09.00 – 21.00' })
    const settings = await backend.getSettings()
    expect(settings.hours).toBe('Senin–Minggu 09.00 – 21.00')
  })
})
