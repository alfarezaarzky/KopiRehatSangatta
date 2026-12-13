import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { getBackend, isMockMode, type AuthUser } from '../../lib/backend'
import type {
  Article,
  GalleryPhoto,
  MenuItem,
  PartialArticleInput,
  PartialGalleryInput,
  PartialMenuItemInput,
} from '../../lib/backend/types'
import { dataKeys } from '../../lib/queryKeys'
import { useMenu, useArticles, useGallery, useReviews, useSettings } from '../../hooks/useCafeData'
import {
  MENU_CATEGORIES,
  MENU_STATUS_LABELS,
  type MenuCategory,
  type MenuStatus,
} from '../../lib/constants'
import { formatRupiah } from '../../lib/geo'
import { relativeTimeId } from '../../lib/time'
import {
  validateMenuName,
  validatePrice,
  validateTitle,
  validateSlug,
} from '../../lib/validation'
import { slugify } from '../../lib/validation'
import { CheckIcon, EditIcon, PlusIcon, TrashIcon, XIcon } from '../../components/icons'
import { formatLockedUntil } from '../../lib/time'
import { useNow } from '../../hooks/useNow'

type AdminTab = 'menu' | 'artikel' | 'galeri' | 'ulasan' | 'pengaturan'

/** Gerbang PIN 4 digit setelah login (mirip PinGate petugas proyek lama). */
function PinGate({ onPass }: { onPass: () => void }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [attempts, setAttempts] = useState(0)
  const now = useNow(30_000)
  const mutation = useMutation({
    mutationFn: (value: string) => getBackend().verifyPin(value),
    onSuccess: (result) => {
      if (result.ok) {
        onPass()
        return
      }
      if (result.error === 'PIN_LOCKED' && result.locked_until) {
        setError(`Terkunci ${formatLockedUntil(result.locked_until, now)}. Coba lagi nanti.`)
        return
      }
      setAttempts((a) => a + 1)
      setError(
        result.error === 'PIN_FORMAT'
          ? 'PIN harus 4 angka.'
          : 'PIN salah. Coba lagi.',
      )
    },
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    if (!/^[0-9]{4}$/.test(pin)) {
      setError('PIN harus 4 angka.')
      return
    }
    mutation.mutate(pin)
  }

  return (
    <form className="admin-pin" onSubmit={submit}>
      <p className="admin-pin__title">Verifikasi PIN Pengelola</p>
      <p className="admin-pin__text">
        Masukkan PIN 4 digit untuk membuka panel. Percobaan gagal terkunci 15 menit
        setelah 5 kali salah.
      </p>
      <div className="admin-pin__row">
        <input
          className="input admin-pin__input"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={4}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          placeholder="••••"
          aria-label="PIN 4 digit"
        />
        <button type="submit" className="btn btn--primary" disabled={mutation.isPending}>
          Buka
        </button>
      </div>
      {error && (
        <p className="field__error" role="alert">
          {error}
          {attempts > 1 && attempts < 5 ? ` (sudah ${attempts}x salah)` : ''}
        </p>
      )}
      {isMockMode() && (
        <p className="field__hint">Mode demo — PIN: 1234</p>
      )}
    </form>
  )
}

function LoginForm({ onLogin }: { onLogin: (user: AuthUser) => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const mutation = useMutation({
    mutationFn: () => getBackend().login({ email, password }),
    onSuccess: (user) => {
      if (!user) {
        setError('Email atau kata sandi salah.')
        return
      }
      onLogin(user)
    },
    onError: () => setError('Gagal masuk. Coba lagi.'),
  })

  function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    if (!email.trim() || !password) {
      setError('Isi email dan kata sandi.')
      return
    }
    mutation.mutate()
  }

  return (
    <form className="admin-login" onSubmit={submit}>
      <p className="admin-login__title">Panel Pengelola</p>
      <p className="admin-login__text">
        Khusus barista &amp; pengelola Kopi Rehat Sangatta. Gunakan akun yang diberikan
        admin.
      </p>
      <div className="field">
        <label className="field__label" htmlFor="admin-email">Email</label>
        <input
          id="admin-email"
          className="input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="nama@kopirehat.id"
          autoComplete="username"
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="admin-password">Kata sandi</label>
        <input
          id="admin-password"
          className="input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
        />
      </div>
      {error && <p className="field__error" role="alert">{error}</p>}
      <button type="submit" className="btn btn--primary" disabled={mutation.isPending}>
        {mutation.isPending ? 'Memeriksa…' : 'Masuk'}
      </button>
      {isMockMode() && (
        <p className="field__hint">
          Demo — admin@kopirehat.id/admin123 atau barista@kopirehat.id/barista123
        </p>
      )}
    </form>
  )
}

/** Editor menu (tambah/ubah/hapus) — dipakai di tab menu. */
function MenuEditor() {
  const queryClient = useQueryClient()
  const { data } = useMenu()
  const items = data ?? []
  const [editing, setEditing] = useState<string | 'new' | null>(null)
  const now = useNow(60_000)

  const saveMutation = useMutation({
    mutationFn: (payload: PartialMenuItemInput) =>
      getBackend().adminSaveMenuItem(payload),
    onSuccess: () => {
      setEditing(null)
      void queryClient.invalidateQueries({ queryKey: dataKeys.menu() })
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => getBackend().adminDeleteMenuItem(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dataKeys.menu() })
    },
  })

  const current = editing === 'new' ? null : items.find((m) => m.id === editing) ?? null

  if (editing === 'new' || current) {
    return (
      <MenuForm
        initial={current}
        pending={saveMutation.isPending}
        error={saveMutation.isError ? 'Gagal menyimpan. Coba lagi.' : null}
        onCancel={() => setEditing(null)}
        onSave={(payload) => saveMutation.mutate(payload)}
      />
    )
  }

  return (
    <div className="admin-list">
      <div className="admin-list__head">
        <p>{items.length} menu</p>
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          <PlusIcon width={15} height={15} /> Tambah menu
        </button>
      </div>
      <ul className="admin-list__rows">
        {items.map((item) => (
          <li key={item.id} className="admin-list__row">
            <span className="admin-list__main">
              <strong>{item.name}</strong>
              <span>
                {item.category} · {formatRupiah(item.price)} ·{' '}
                {MENU_STATUS_LABELS[item.status]}
                {item.is_best_seller ? ' · ★' : ''}
              </span>
              <span className="admin-list__hint">
                diperbarui {relativeTimeId(item.updated_at, now)}
              </span>
            </span>
            <span className="admin-list__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(item.id)}>
                <EditIcon width={14} height={14} /> Ubah
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => {
                  if (window.confirm(`Hapus menu "${item.name}"?`)) {
                    deleteMutation.mutate(item.id)
                  }
                }}
              >
                <TrashIcon width={14} height={14} /> Hapus
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MenuForm({
  initial,
  onSave,
  onCancel,
  pending,
  error,
}: {
  initial: MenuItem | null
  onSave: (payload: PartialMenuItemInput) => void
  onCancel: () => void
  pending: boolean
  error: string | null
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [category, setCategory] = useState<MenuCategory>(initial?.category ?? 'kopi')
  const [price, setPrice] = useState(String(initial?.price ?? ''))
  const [description, setDescription] = useState(initial?.description ?? '')
  const [image, setImage] = useState(initial?.image ?? '')
  const [bestSeller, setBestSeller] = useState(initial?.is_best_seller ?? false)
  const [status, setStatus] = useState<MenuStatus>(initial?.status ?? 'tersedia')
  const [errors, setErrors] = useState<{ name?: string; price?: string }>({})

  function submit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    const nameError = validateMenuName(name)
    if (nameError) nextErrors.name = nameError
    const priceNumber = Number(price)
    const priceError = validatePrice(priceNumber)
    if (priceError) nextErrors.price = priceError
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSave({
      id: initial?.id,
      name: name.trim(),
      category,
      price: priceNumber,
      description: description.trim() || null,
      image: image.trim() || null,
      is_best_seller: bestSeller,
      status,
    })
  }

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <p className="admin-form__title">{initial ? 'Ubah menu' : 'Menu baru'}</p>
      <div className="field">
        <label className="field__label" htmlFor="mf-name">Nama</label>
        <input id="mf-name" className="input" value={name} onChange={(e) => setName(e.target.value)} />
        {errors.name && <p className="field__error">{errors.name}</p>}
      </div>
      <div className="admin-form__row">
        <div className="field">
          <label className="field__label" htmlFor="mf-category">Kategori</label>
          <select
            id="mf-category"
            className="select-compact"
            value={category}
            onChange={(e) => setCategory(e.target.value as MenuCategory)}
          >
            {MENU_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="mf-price">Harga (Rp)</label>
          <input
            id="mf-price"
            className="input"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))}
          />
          {errors.price && <p className="field__error">{errors.price}</p>}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="mf-status">Status</label>
          <select
            id="mf-status"
            className="select-compact"
            value={status}
            onChange={(e) => setStatus(e.target.value as MenuStatus)}
          >
            <option value="tersedia">Tersedia</option>
            <option value="habis">Habis</option>
            <option value="unknown">Belum ada data</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="mf-desc">Deskripsi</label>
        <textarea
          id="mf-desc"
          className="input"
          rows={2}
          maxLength={120}
          value={description ?? ''}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="mf-image">Gambar (path /img/…)</label>
        <input id="mf-image" className="input" value={image ?? ''} onChange={(e) => setImage(e.target.value)} placeholder="/img/iced-coffee-1000.webp" />
      </div>
      <label className="toggle">
        <input
          type="checkbox"
          checked={bestSeller}
          onChange={(e) => setBestSeller(e.target.checked)}
        />
        Tandai best seller
      </label>
      {error && <p className="field__error" role="alert">{error}</p>}
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? 'Menyimpan…' : 'Simpan'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Batal
        </button>
      </div>
    </form>
  )
}

/** Editor artikel. */
function ArticleEditor() {
  const queryClient = useQueryClient()
  const { data } = useArticles(true)
  const articles = data ?? []
  const [editing, setEditing] = useState<string | 'new' | null>(null)

  const saveMutation = useMutation({
    mutationFn: (payload: PartialArticleInput) =>
      getBackend().adminSaveArticle(payload),
    onSuccess: () => {
      setEditing(null)
      void queryClient.invalidateQueries({ queryKey: dataKeys.articles() })
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => getBackend().adminDeleteArticle(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dataKeys.articles() })
    },
  })

  const current = editing === 'new' ? null : articles.find((a) => a.id === editing) ?? null

  if (editing === 'new' || current) {
    return (
      <ArticleForm
        initial={current}
        pending={saveMutation.isPending}
        error={saveMutation.isError ? 'Gagal menyimpan. Coba lagi.' : null}
        onCancel={() => setEditing(null)}
        onSave={(payload) => saveMutation.mutate(payload)}
      />
    )
  }

  return (
    <div className="admin-list">
      <div className="admin-list__head">
        <p>{articles.length} artikel</p>
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          <PlusIcon width={15} height={15} /> Tulis artikel
        </button>
      </div>
      <ul className="admin-list__rows">
        {articles.map((article) => (
          <li key={article.id} className="admin-list__row">
            <span className="admin-list__main">
              <strong>{article.title}</strong>
              <span>{article.tag ?? 'tanpa tag'} · {article.status}</span>
            </span>
            <span className="admin-list__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(article.id)}>
                <EditIcon width={14} height={14} /> Ubah
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => {
                  if (window.confirm(`Hapus artikel "${article.title}"?`)) {
                    deleteMutation.mutate(article.id)
                  }
                }}
              >
                <TrashIcon width={14} height={14} /> Hapus
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function ArticleForm({
  initial,
  onSave,
  onCancel,
  pending,
  error,
}: {
  initial: Article | null
  onSave: (payload: PartialArticleInput) => void
  onCancel: () => void
  pending: boolean
  error: string | null
}) {
  const [title, setTitle] = useState(initial?.title ?? '')
  const [slug, setSlug] = useState(initial?.slug ?? '')
  const [tag, setTag] = useState(initial?.tag ?? '')
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '')
  const [body, setBody] = useState(initial?.body ?? '')
  const [cover, setCover] = useState(initial?.cover ?? '')
  const [status, setStatus] = useState<'draft' | 'published'>(initial?.status ?? 'draft')
  const [errors, setErrors] = useState<{ title?: string; slug?: string }>({})

  function submit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    const titleError = validateTitle(title)
    if (titleError) nextErrors.title = titleError
    const finalSlug = (slug || slugify(title)).trim()
    const slugError = validateSlug(finalSlug)
    if (slugError) nextErrors.slug = slugError
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSave({
      id: initial?.id,
      title: title.trim(),
      slug: finalSlug,
      tag: tag.trim() || null,
      excerpt: excerpt.trim() || null,
      body: body.trim(),
      cover: cover.trim() || null,
      status,
    })
  }

  return (
    <form className="admin-form" onSubmit={submit} noValidate>
      <p className="admin-form__title">{initial ? 'Ubah artikel' : 'Artikel baru'}</p>
      <div className="field">
        <label className="field__label" htmlFor="af-title">Judul</label>
        <input id="af-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        {errors.title && <p className="field__error">{errors.title}</p>}
      </div>
      <div className="admin-form__row">
        <div className="field">
          <label className="field__label" htmlFor="af-slug">Slug</label>
          <input
            id="af-slug"
            className="input"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="otomatis dari judul"
          />
          {errors.slug && <p className="field__error">{errors.slug}</p>}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="af-tag">Tag</label>
          <input id="af-tag" className="input" value={tag ?? ''} onChange={(e) => setTag(e.target.value)} placeholder="Tips / Menu / Cerita" />
        </div>
        <div className="field">
          <label className="field__label" htmlFor="af-status">Status</label>
          <select
            id="af-status"
            className="select-compact"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
          >
            <option value="draft">Draf</option>
            <option value="published">Tayang</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="af-excerpt">Ringkasan</label>
        <textarea id="af-excerpt" className="input" rows={2} maxLength={160} value={excerpt ?? ''} onChange={(e) => setExcerpt(e.target.value)} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="af-body">Isi (pisahkan paragraf dengan baris kosong)</label>
        <textarea id="af-body" className="input" rows={8} value={body ?? ''} onChange={(e) => setBody(e.target.value)} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="af-cover">Sampul (path /img/…)</label>
        <input id="af-cover" className="input" value={cover ?? ''} onChange={(e) => setCover(e.target.value)} placeholder="/img/interior-1000.webp" />
      </div>
      {error && <p className="field__error" role="alert">{error}</p>}
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? 'Menyimpan…' : 'Simpan'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Batal
        </button>
      </div>
    </form>
  )
}

/** Editor galeri. */
function GalleryEditor() {
  const queryClient = useQueryClient()
  const { data } = useGallery(true)
  const photos = data ?? []
  const [editing, setEditing] = useState<string | 'new' | null>(null)

  const saveMutation = useMutation({
    mutationFn: (payload: PartialGalleryInput) =>
      getBackend().adminSaveGallery(payload),
    onSuccess: () => {
      setEditing(null)
      void queryClient.invalidateQueries({ queryKey: dataKeys.gallery() })
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => getBackend().adminDeleteGallery(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dataKeys.gallery() })
    },
  })

  const current = editing === 'new' ? null : photos.find((p) => p.id === editing) ?? null

  if (editing === 'new' || current) {
    return (
      <GalleryForm
        initial={current}
        pending={saveMutation.isPending}
        error={saveMutation.isError ? 'Gagal menyimpan. Coba lagi.' : null}
        onCancel={() => setEditing(null)}
        onSave={(payload) => saveMutation.mutate(payload)}
      />
    )
  }

  return (
    <div className="admin-list">
      <div className="admin-list__head">
        <p>{photos.length} foto</p>
        <button type="button" className="btn btn--primary" onClick={() => setEditing('new')}>
          <PlusIcon width={15} height={15} /> Tambah foto
        </button>
      </div>
      <div className="admin-gallery">
        {photos.map((photo) => (
          <div key={photo.id} className="admin-gallery__tile">
            <img src={photo.image} alt={photo.caption ?? ''} />
            <p className="admin-gallery__caption">{photo.caption ?? 'tanpa keterangan'}</p>
            <div className="admin-gallery__actions">
              <button type="button" className="btn btn--ghost btn--sm" onClick={() => setEditing(photo.id)}>
                <EditIcon width={14} height={14} /> Ubah
              </button>
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => {
                  if (window.confirm('Hapus foto ini?')) deleteMutation.mutate(photo.id)
                }}
              >
                <TrashIcon width={14} height={14} /> Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function GalleryForm({
  initial,
  onSave,
  onCancel,
  pending,
  error,
}: {
  initial: GalleryPhoto | null
  onSave: (payload: PartialGalleryInput) => void
  onCancel: () => void
  pending: boolean
  error: string | null
}) {
  const [caption, setCaption] = useState(initial?.caption ?? '')
  const [image, setImage] = useState(initial?.image ?? '')
  const [area, setArea] = useState<GalleryPhoto['area']>(initial?.area ?? 'indoor')
  const [status, setStatus] = useState<'draft' | 'published'>(initial?.status ?? 'published')

  function submit(event: FormEvent) {
    event.preventDefault()
    onSave({
      id: initial?.id,
      caption: caption.trim() || null,
      image: image.trim() || '/img/interior-1000.webp',
      area: area as GalleryPhoto['area'],
      status,
    })
  }

  return (
    <form className="admin-form" onSubmit={submit}>
      <p className="admin-form__title">{initial ? 'Ubah foto' : 'Foto baru'}</p>
      <div className="field">
        <label className="field__label" htmlFor="gf-caption">Keterangan</label>
        <input id="gf-caption" className="input" value={caption ?? ''} onChange={(e) => setCaption(e.target.value)} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="gf-image">Gambar (path /img/…)</label>
        <input id="gf-image" className="input" value={image ?? ''} onChange={(e) => setImage(e.target.value)} placeholder="/img/hero-cafe-2-1000.webp" />
      </div>
      <div className="admin-form__row">
        <div className="field">
          <label className="field__label" htmlFor="gf-area">Area</label>
          <select
            id="gf-area"
            className="select-compact"
            value={area}
            onChange={(e) => setArea(e.target.value as GalleryPhoto['area'])}
          >
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
            <option value="bar">Bar</option>
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="gf-status">Status</label>
          <select
            id="gf-status"
            className="select-compact"
            value={status}
            onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
          >
            <option value="published">Tayang</option>
            <option value="draft">Draf</option>
          </select>
        </div>
      </div>
      {error && <p className="field__error" role="alert">{error}</p>}
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? 'Menyimpan…' : 'Simpan'}
        </button>
        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Batal
        </button>
      </div>
    </form>
  )
}

/** Moderasi ulasan. */
function ReviewEditor() {
  const queryClient = useQueryClient()
  const { data } = useReviews(true)
  const reviews = data ?? []
  const now = useNow(60_000)

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'pending' | 'published' }) =>
      getBackend().adminSetReviewStatus(id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dataKeys.reviews() })
    },
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => getBackend().adminDeleteReview(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: dataKeys.reviews() })
    },
  })

  if (reviews.length === 0) {
    return <p className="admin-note">Belum ada ulasan.</p>
  }

  return (
    <div className="admin-list">
      <ul className="admin-list__rows">
        {reviews.map((review) => (
          <li key={review.id} className="admin-list__row">
            <span className="admin-list__main">
              <strong>{review.author_name} ({review.rating}★)</strong>
              <span>{review.body}</span>
              <span className="admin-list__hint">
                {relativeTimeId(review.created_at, now)} · {review.status}
              </span>
            </span>
            <span className="admin-list__actions">
              {review.status === 'pending' ? (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => statusMutation.mutate({ id: review.id, status: 'published' })}
                >
                  <CheckIcon width={14} height={14} /> Tayangkan
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => statusMutation.mutate({ id: review.id, status: 'pending' })}
                >
                  <XIcon width={14} height={14} /> Sembunyikan
                </button>
              )}
              <button
                type="button"
                className="btn btn--danger btn--sm"
                onClick={() => {
                  if (window.confirm('Hapus ulasan ini?')) deleteMutation.mutate(review.id)
                }}
              >
                <TrashIcon width={14} height={14} /> Hapus
              </button>
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Pengaturan kontak kedai. */
function SettingsEditor() {
  const queryClient = useQueryClient()
  const { data } = useSettings()
  const [whatsapp, setWhatsapp] = useState<string | null>(null)
  const [instagram, setInstagram] = useState<string | null>(null)
  const [tiktok, setTiktok] = useState<string | null>(null)
  const [address, setAddress] = useState<string | null>(null)
  const [hours, setHours] = useState<string | null>(null)

  const saveMutation = useMutation({
    mutationFn: () =>
      getBackend().adminSaveSettings({
        whatsapp_number: whatsapp ?? undefined,
        instagram_url: instagram ?? undefined,
        tiktok_url: tiktok ?? undefined,
        address: address ?? undefined,
        hours: hours ?? undefined,
      }),
    onSuccess: () => {
      setWhatsapp(null); setInstagram(null); setTiktok(null); setAddress(null); setHours(null)
      void queryClient.invalidateQueries({ queryKey: dataKeys.settings() })
    },
  })

  const current = {
    whatsapp: whatsapp ?? data?.whatsapp_number ?? '',
    instagram: instagram ?? data?.instagram_url ?? '',
    tiktok: tiktok ?? data?.tiktok_url ?? '',
    address: address ?? data?.address ?? '',
    hours: hours ?? data?.hours ?? '',
  }

  return (
    <form
      className="admin-form"
      onSubmit={(e) => {
        e.preventDefault()
        saveMutation.mutate()
      }}
    >
      <p className="admin-form__title">Pengaturan kontak</p>
      <div className="field">
        <label className="field__label" htmlFor="st-wa">Nomor WhatsApp (format 62…)</label>
        <input id="st-wa" className="input" value={current.whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="st-ig">URL Instagram</label>
        <input id="st-ig" className="input" value={current.instagram} onChange={(e) => setInstagram(e.target.value)} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="st-tt">URL TikTok</label>
        <input id="st-tt" className="input" value={current.tiktok} onChange={(e) => setTiktok(e.target.value)} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="st-addr">Alamat</label>
        <textarea id="st-addr" className="input" rows={2} value={current.address} onChange={(e) => setAddress(e.target.value)} />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="st-hours">Jam buka</label>
        <input id="st-hours" className="input" value={current.hours} onChange={(e) => setHours(e.target.value)} />
      </div>
      {saveMutation.isSuccess && <p className="field__hint">Tersimpan.</p>}
      {saveMutation.isError && <p className="field__error" role="alert">Gagal menyimpan.</p>}
      <div className="admin-form__actions">
        <button type="submit" className="btn btn--primary" disabled={saveMutation.isPending}>
          {saveMutation.isPending ? 'Menyimpan…' : 'Simpan pengaturan'}
        </button>
      </div>
    </form>
  )
}

/** Panel pengelola: login akun → PIN → tab manajemen. */
export function AdminPage() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [pinOk, setPinOk] = useState(false)
  const [tab, setTab] = useState<AdminTab>('menu')

  async function handleLogout() {
    await getBackend().logout()
    setUser(null)
    setPinOk(false)
  }

  if (!user) {
    return (
      <div className="page page--admin">
        <header className="page__head">
          <p className="page__eyebrow">Area Terbatas</p>
          <h1 className="page__title">Panel Pengelola</h1>
        </header>
        <LoginForm onLogin={setUser} />
      </div>
    )
  }

  if (!pinOk) {
    return (
      <div className="page page--admin">
        <header className="page__head">
          <p className="page__eyebrow">Hai, {user.name}</p>
          <h1 className="page__title">Verifikasi PIN</h1>
        </header>
        <PinGate onPass={() => setPinOk(true)} />
        <button type="button" className="btn btn--ghost admin-logout" onClick={() => void handleLogout()}>
          Keluar
        </button>
      </div>
    )
  }

  const TABS: { key: AdminTab; label: string }[] = [
    { key: 'menu', label: 'Menu' },
    { key: 'artikel', label: 'Artikel' },
    { key: 'galeri', label: 'Galeri' },
    { key: 'ulasan', label: 'Ulasan' },
    { key: 'pengaturan', label: 'Pengaturan' },
  ]

  return (
    <div className="page page--admin">
      <header className="page__head">
        <p className="page__eyebrow">Panel Pengelola</p>
        <h1 className="page__title">
          Halo, {user.name}
          <span className="admin-role">{user.role === 'admin' ? 'Admin' : 'Barista'}</span>
        </h1>
      </header>

      <nav className="admin-tabs" aria-label="Bagian panel">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            className={tab === t.key ? 'admin-tabs__tab admin-tabs__tab--active' : 'admin-tabs__tab'}
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {tab === 'menu' && <MenuEditor />}
      {tab === 'artikel' && <ArticleEditor />}
      {tab === 'galeri' && <GalleryEditor />}
      {tab === 'ulasan' && <ReviewEditor />}
      {tab === 'pengaturan' && <SettingsEditor />}

      <button type="button" className="btn btn--ghost admin-logout" onClick={() => void handleLogout()}>
        Keluar
      </button>
    </div>
  )
}
