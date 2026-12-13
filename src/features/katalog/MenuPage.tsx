import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { MenuCard } from '../../components/MenuCard'
import { EmptyState, MenuSkeleton } from '../../components/EmptyState'
import { SearchInput } from '../../components/SearchInput'
import { useMenu } from '../../hooks/useCafeData'
import { useNow } from '../../hooks/useNow'
import {
  MENU_CATEGORIES,
  MENU_STATUS_LABELS,
  type MenuCategory,
} from '../../lib/constants'
import type { MenuItem } from '../../lib/backend/types'
import { formatRupiah } from '../../lib/geo'
import { orderMessage, what } from '../../lib/whatsapp'
import { StarIcon } from '../../components/icons'

type SortOrder = 'favorite' | 'cheap' | 'expensive' | 'name'

interface MenuFilterOptions {
  query?: string
  category?: MenuCategory | 'all'
  onlyBest?: boolean
  onlyAvailable?: boolean
}

function filterMenu(items: MenuItem[], options: MenuFilterOptions): MenuItem[] {
  const term = (options.query ?? '').trim().toLowerCase()
  const category = options.category ?? 'all'

  return items.filter((item) => {
    if (term) {
      const haystack = `${item.name} ${item.description ?? ''}`.toLowerCase()
      if (!haystack.includes(term)) return false
    }
    if (category !== 'all' && item.category !== category) return false
    if (options.onlyBest && !item.is_best_seller) return false
    if (options.onlyAvailable && item.status !== 'tersedia') return false
    return true
  })
}

function sortMenu(items: MenuItem[], order: SortOrder): MenuItem[] {
  const list = [...items]
  if (order === 'cheap') return list.sort((a, b) => a.price - b.price)
  if (order === 'expensive') return list.sort((a, b) => b.price - a.price)
  if (order === 'name') return list.sort((a, b) => a.name.localeCompare(b.name, 'id'))
  return list.sort((a, b) => {
    if (a.is_best_seller !== b.is_best_seller) return a.is_best_seller ? -1 : 1
    return a.name.localeCompare(b.name, 'id')
  })
}

/** Katalog interaktif: pencarian + filter kategori + urut + pesan WhatsApp. */
export function MenuPage() {
  const [params, setParams] = useSearchParams()
  const { data, isPending, isError, refetch } = useMenu()
  const now = useNow(60_000)

  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<MenuCategory | 'all'>('all')
  const [onlyBest, setOnlyBest] = useState(false)
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [sortOrder, setSortOrder] = useState<SortOrder>('favorite')

  /** Item yang sedang ditonjolkan lewat ?item= (dari kartu di beranda). */
  const focusId = params.get('item')

  const items = useMemo(() => data ?? [], [data])

  const filtered = useMemo(
    () => sortMenu(filterMenu(items, { query, category, onlyBest, onlyAvailable }), sortOrder),
    [items, query, category, onlyBest, onlyAvailable, sortOrder],
  )

  const focusItem = focusId ? items.find((m) => m.id === focusId) : undefined

  function clearFocus() {
    if (!focusId) return
    params.delete('item')
    setParams(params, { replace: true })
  }

  return (
    <div className="page page--menu">
      <header className="page__head">
        <p className="page__eyebrow">Katalog Kami</p>
        <h1 className="page__title">Menu &amp; Produk</h1>
        <p className="page__lede">
          {items.length} varian menu — kopi, non-kopi, dan makanan. Semua harga sudah
          termasuk pajak; tidak ada biaya tersembunyi.
        </p>
      </header>

      {focusItem && (
        <div className="focus-card" role="status">
          <div className="focus-card__media">
            {focusItem.image && (
              <img src={focusItem.image} alt={focusItem.name} />
            )}
          </div>
          <div className="focus-card__body">
            <div className="focus-card__tags">
              <span className="focus-card__tag">{focusItem.category}</span>
              {focusItem.is_best_seller && (
                <span className="focus-card__tag focus-card__tag--best">
                  <StarIcon width={12} height={12} filled /> Best Seller
                </span>
              )}
            </div>
            <h2 className="focus-card__title">{focusItem.name}</h2>
            <p className="focus-card__desc">{focusItem.description}</p>
            <p className="focus-card__price">{formatRupiah(focusItem.price)}</p>
            <p className="focus-card__status">
              Status: {MENU_STATUS_LABELS[focusItem.status]}
            </p>
            <div className="focus-card__actions">
              <a
                className="btn btn--primary"
                href={what(orderMessage([focusItem.name]))}
                target="_blank"
                rel="noopener noreferrer"
              >
                Pesan via WhatsApp
              </a>
              <button type="button" className="btn btn--ghost" onClick={clearFocus}>
                Tutup detail
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="menu-toolbar">
        <SearchInput
          value={query}
          onChange={setQuery}
          label="Cari menu"
          placeholder="Nama menu, mis. gula aren"
        />
        <div className="menu-toolbar__row" role="group" aria-label="Filter kategori">
          <button
            type="button"
            className={category === 'all' ? 'filter-chip filter-chip--active' : 'filter-chip'}
            aria-pressed={category === 'all'}
            onClick={() => setCategory('all')}
          >
            Semua
          </button>
          {MENU_CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              className={category === c.key ? 'filter-chip filter-chip--active' : 'filter-chip'}
              aria-pressed={category === c.key}
              onClick={() => setCategory(c.key)}
            >
              {c.label}
            </button>
          ))}
          <button
            type="button"
            className={onlyBest ? 'filter-chip filter-chip--active' : 'filter-chip'}
            aria-pressed={onlyBest}
            onClick={() => setOnlyBest((v) => !v)}
          >
            <StarIcon width={13} height={13} filled={onlyBest} /> Best Seller
          </button>
          <button
            type="button"
            className={onlyAvailable ? 'filter-chip filter-chip--active' : 'filter-chip'}
            aria-pressed={onlyAvailable}
            onClick={() => setOnlyAvailable((v) => !v)}
          >
            Tersedia
          </button>
        </div>
        <div className="menu-toolbar__row">
          <label className="menu-toolbar__sort">
            <span>Urutkan</span>
            <select
              className="select-compact"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
            >
              <option value="favorite">Favorit (best seller dulu)</option>
              <option value="cheap">Harga termurah</option>
              <option value="expensive">Harga tertinggi</option>
              <option value="name">Nama A–Z</option>
            </select>
          </label>
          <span className="menu-toolbar__count" aria-live="polite">
            {filtered.length} dari {items.length} menu
          </span>
        </div>
      </div>

      {isPending ? (
        <MenuSkeleton count={6} />
      ) : isError && items.length === 0 ? (
        <EmptyState
          title="Menu gagal dimuat"
          text="Periksa koneksi Anda lalu coba lagi."
          action={
            <button type="button" className="btn btn--primary" onClick={() => void refetch()}>
              Coba lagi
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada menu cocok"
          text="Coba kata kunci lain atau hapus filter."
        />
      ) : (
        <div className="menu-grid">
          {filtered.map((item) => (
            <MenuCard key={item.id} item={item} now={now} />
          ))}
        </div>
      )}

      <aside className="menu-note">
        <p>
          Semua menu bisa dibuat less-sugar, tanpa gula, atau tanpa es — cukup
          sampaikan ke barista atau tulis di catatan WhatsApp. Untuk alergi
          (kacang, susu, gluten), tanyakan dulu sebelum memesan.
        </p>
      </aside>
    </div>
  )
}
