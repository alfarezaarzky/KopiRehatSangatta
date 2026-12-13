import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { MenuItem } from '../lib/backend/types'
import { MENU_STATUS_LABELS } from '../lib/constants'
import { formatRupiah } from '../lib/geo'
import { relativeTimeId } from '../lib/time'
import { StarIcon } from './icons'

interface MenuCardProps {
  item: MenuItem
  now: number
}

export function MenuCard({ item, now }: MenuCardProps) {
  const [imgBroken, setImgBroken] = useState(false)
  const soldOut = item.status === 'habis'

  return (
    <article className={`menu-card${soldOut ? ' menu-card--soldout' : ''}`}>
      <Link
        className="menu-card__media"
        to={`/menu?item=${item.id}`}
        aria-label={`Lihat detail ${item.name}`}
      >
        {item.image && !imgBroken ? (
          <img
            src={item.image}
            alt={item.name}
            loading="lazy"
            decoding="async"
            onError={() => setImgBroken(true)}
          />
        ) : (
          <span className="menu-card__fallback" aria-hidden="true">☕</span>
        )}
        {item.is_best_seller && (
          <span className="menu-card__flag">Best Seller</span>
        )}
        {soldOut && <span className="menu-card__flag menu-card__flag--out">Habis</span>}
      </Link>

      <div className="menu-card__body">
        <h3 className="menu-card__title">
          <Link to={`/menu?item=${item.id}`}>{item.name}</Link>
        </h3>
        {item.description && (
          <p className="menu-card__desc">{item.description}</p>
        )}
        <div className="menu-card__foot">
          <span className="menu-card__price">{formatRupiah(item.price)}</span>
          <span className={`menu-card__status${soldOut ? ' menu-card__status--out' : ''}`}>
            {MENU_STATUS_LABELS[item.status]}
          </span>
          <span className="menu-card__age">{relativeTimeId(item.updated_at, now)}</span>
        </div>
      </div>
    </article>
  )
}

interface MenuRowProps {
  item: MenuItem
}

/** Baris ringkas untuk daftar pesanan WhatsApp (ringkas, bisa ditekan). */
export function MenuRow({ item }: MenuRowProps) {
  const soldOut = item.status === 'habis'
  return (
    <Link
      className={`menu-row${soldOut ? ' menu-row--soldout' : ''}`}
      to={`/menu?item=${item.id}`}
    >
      <span className="menu-row__name">{item.name}</span>
      {item.is_best_seller && (
        <StarIcon width={13} height={13} filled className="menu-row__star" />
      )}
      <span className="menu-row__price">{formatRupiah(item.price)}</span>
    </Link>
  )
}

interface FeaturedCarouselProps {
  items: MenuItem[]
  now: number
  title?: string
  eyebrow?: string
  viewAllLabel?: string
  viewAllTo?: string
  maxItems?: number
  footer?: ReactNode
}

/**
 * Korsel kartu menu seperti referensi desain: deretan kartu + tombol panah
 * kiri/kanan di tepi. Di ponsel jadi gulir sentuh.
 */
export function FeaturedCarousel({
  items,
  now,
  title = 'Popular Picks',
  eyebrow = 'Pilihan Kami',
  viewAllLabel = 'Lihat Menu Lengkap',
  viewAllTo = '/menu',
  maxItems = 6,
  footer,
}: FeaturedCarouselProps) {
  const list = items.slice(0, maxItems)

  function scrollBy(direction: 1 | -1) {
    const track = document.getElementById('featured-track')
    if (!track) return
    track.scrollBy({ left: direction * 320, behavior: 'smooth' })
  }

  return (
    <section className="featured" aria-labelledby="featured-title">
      <header className="featured__head">
        <p className="featured__eyebrow">{eyebrow}</p>
        <h2 id="featured-title" className="featured__title">
          {title}
        </h2>
      </header>

      <div className="featured__wrap">
        <button
          type="button"
          className="featured__arrow featured__arrow--prev"
          aria-label="Geser ke kiri"
          onClick={() => scrollBy(-1)}
        >
          ‹
        </button>
        <div className="featured__track" id="featured-track" role="list">
          {list.map((item) => (
            <div role="listitem" key={item.id} className="featured__slot">
              <MenuCard item={item} now={now} />
            </div>
          ))}
        </div>
        <button
          type="button"
          className="featured__arrow featured__arrow--next"
          aria-label="Geser ke kanan"
          onClick={() => scrollBy(1)}
        >
          ›
        </button>
      </div>

      {footer ?? (
        <div className="featured__more">
          <Link className="btn btn--outline-light" to={viewAllTo}>
            {viewAllLabel}
          </Link>
        </div>
      )}
    </section>
  )
}
