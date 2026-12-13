import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { FeaturedCarousel } from '../../components/MenuCard'
import { ArticleCard, ReviewCard } from '../../components/Cards'
import { OrderStrip } from '../../components/OrderStrip'
import { EmptyState, MenuSkeleton } from '../../components/EmptyState'
import { useNow } from '../../hooks/useNow'
import { useMenu, useArticles, useReviews } from '../../hooks/useCafeData'
import { what } from '../../lib/whatsapp'
import {
  CoffeeIcon,
  LeafIcon,
  PlugIcon,
  SnowflakeIcon,
  WifiIcon,
} from '../../components/icons'
import { formatRupiah } from '../../lib/geo'
import { CAFE } from '../../lib/constants'

const HERO_BADGES = [
  { Icon: CoffeeIcon, title: 'Biji Pilihan', subtitle: 'Arabika & robusta lokal' },
  { Icon: LeafIcon, title: 'Suasana Tenang', subtitle: 'Tempat kerja & belajar' },
  { Icon: PlugIcon, title: 'Stop Kontak', subtitle: 'Di hampir tiap meja' },
]

/** Hero ala referensi: foto full-bleed + overlay gelap + eyebrow script. */
function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__bg" aria-hidden="true">
        <picture>
          <source media="(max-width: 640px)" srcSet="/img/hero-cafe-640.webp" type="image/webp" />
          <source media="(max-width: 1000px)" srcSet="/img/hero-cafe-1000.webp" type="image/webp" />
          <source srcSet="/img/hero-cafe-1600.webp" type="image/webp" />
          <img src="/img/hero-cafe-1000.webp" alt="" />
        </picture>
      </div>
      <div className="hero__inner">
        <p className="hero__eyebrow">Tenang. Hangat. Rehat.</p>
        <h1 id="hero-title" className="hero__title">
          Rehat Sejenak, <em>Secangkir Kopi</em>.
        </h1>
        <p className="hero__lede">
          Kedai kopi di Sangatta Utara — tempat melepas penat, mengerjakan
          tugas, atau sekadar duduk lebih lama. Kopi jujur, harga mahasiswa.
        </p>
        <div className="hero__actions">
          <Link className="btn btn--primary" to="/menu">
            Lihat Menu →
          </Link>
          <a
            className="btn btn--ghost-light"
            href={what(`Halo ${CAFE.name}! Saya ingin reservasi tempat.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Reservasi via WhatsApp
          </a>
        </div>
        <ul className="hero__badges">
          {HERO_BADGES.map(({ Icon, title, subtitle }) => (
            <li key={title}>
              <span className="hero__badge-icon">
                <Icon width={20} height={20} />
              </span>
              <span className="hero__badge-text">
                <strong>{title}</strong>
                <span>{subtitle}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/** Seksi "Tentang" split ala referensi: gambar kiri, teks kanan. */
function AboutSection() {
  return (
    <section className="about" id="tentang" aria-labelledby="about-title">
      <figure className="about__media">
        <picture>
          <source media="(max-width: 640px)" srcSet="/img/interior-640.webp" type="image/webp" />
          <source srcSet="/img/interior-1600.webp" type="image/webp" />
          <img src="/img/interior-1000.webp" alt={`Suasana interior ${CAFE.name}`} loading="lazy" decoding="async" />
        </picture>
      </figure>
      <div className="about__body">
        <p className="about__eyebrow">Tentang Kami</p>
        <h2 id="about-title" className="about__title">
          Lebih dari Sekadar <em>Kopi</em>
        </h2>
        <p className="about__text">
          Kami percaya kopi adalah alasan untuk duduk lebih lama — bukan alasan untuk
          buru-buru. Setiap cangkir dibuat barista yang mengenal pelanggannya, di
          ruangan sejuk dengan Wi-Fi cepat dan stop kontak di tiap meja.
        </p>
        <ul className="about__list">
          <li>Biji kopi dipanggang lokal, Arabika &amp; robusta pilihan</li>
          <li>Wi-Fi 50 Mbps untuk kerja dan kelas daring</li>
          <li>Area bebas rokok, ber-AC, dan parkir luas</li>
          <li>Barista bersertifikat, ramah untuk pemula</li>
        </ul>
        <Link className="btn btn--secondary" to="/galeri">
          Lihat Galeri Suasana
        </Link>
      </div>
    </section>
  )
}

/** Strip fasilitas 2×2 / 4-kolom seperti referensi. */
function PerksStrip() {
  const perks = [
    { Icon: WifiIcon, title: 'Wi-Fi Cepat', subtitle: '50 Mbps, dua jalur' },
    { Icon: PlugIcon, title: 'Stop Kontak', subtitle: 'Nyaris di tiap meja' },
    { Icon: SnowflakeIcon, title: 'Ruangan Sejuk', subtitle: 'AC & bebas rokok' },
    { Icon: CoffeeIcon, title: 'Barista Ramah', subtitle: 'Siap bantu pilih menu' },
  ]
  return (
    <section className="perks" aria-label="Fasilitas kedai">
      <div className="perks__card">
        {perks.map(({ Icon, title, subtitle }) => (
          <div className="perks__item" key={title}>
            <span className="perks__icon">
              <Icon width={22} height={22} />
            </span>
            <span className="perks__text">
              <strong>{title}</strong>
              <span>{subtitle}</span>
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

function StatsStrip() {
  const { data: menu } = useMenu()
  const { data: reviews } = useReviews()
  const items = menu ?? []

  const available = items.filter((m) => m.status === 'tersedia').length
  const bestSellers = items.filter((m) => m.is_best_seller).length
  const avgRating = useMemo(() => {
    const list = reviews ?? []
    if (list.length === 0) return null
    return list.reduce((acc, r) => acc + r.rating, 0) / list.length
  }, [reviews])

  return (
    <section className="stats" aria-label="Ringkasan kedai">
      <div className="stats__item">
        <span className="stats__value">{available || '—'}</span>
        <span className="stats__label">Menu tersedia hari ini</span>
      </div>
      <div className="stats__item">
        <span className="stats__value">{bestSellers || '—'}</span>
        <span className="stats__label">Menu best seller</span>
      </div>
      <div className="stats__item">
        <span className="stats__value">
          {avgRating ? avgRating.toFixed(1) : '—'}
        </span>
        <span className="stats__label">Rata-rata ulasan</span>
      </div>
    </section>
  )
}

function ReviewsSection() {
  const { data } = useReviews()
  const reviews = data ?? []
  if (reviews.length === 0) return null

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <header className="section-head">
        <p className="section-eyebrow">Kata Pelanggan</p>
        <h2 id="reviews-title" className="section-title">
          Ulasan Terbaru
        </h2>
      </header>
      <div className="reviews__grid">
        {reviews.slice(0, 4).map((review) => (
          <ReviewCard key={review.id} review={review} />
        ))}
      </div>
    </section>
  )
}

function ArticlesSection() {
  const { data } = useArticles()
  const articles = data ?? []
  if (articles.length === 0) return null

  return (
    <section className="articles-strip" aria-labelledby="articles-title">
      <header className="section-head">
        <p className="section-eyebrow">Dari Blog</p>
        <h2 id="articles-title" className="section-title">
          Artikel &amp; Cerita
        </h2>
      </header>
      <div className="articles-strip__grid">
        {articles.slice(0, 3).map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
      <div className="articles-strip__more">
        <Link className="btn btn--outline-light" to="/artikel">
          Semua artikel
        </Link>
      </div>
    </section>
  )
}

/** Halaman depan: hero → about → menu favorit → stats → order → reviews → artikel. */
export function HomePage() {
  const { data, isPending, isError } = useMenu()
  const now = useNow(60_000)
  const items = data ?? []
  const featured = items.filter((m) => m.status !== 'habis')
  const cheapest = [...items].sort((a, b) => a.price - b.price)[0]

  return (
    <>
      <Hero />
      <AboutSection />
      {isPending ? (
        <section className="featured">
          <MenuSkeleton count={4} />
        </section>
      ) : isError && items.length === 0 ? (
        <EmptyState title="Menu gagal dimuat" text="Periksa koneksi lalu muat ulang." />
      ) : (
        <FeaturedCarousel items={featured} now={now} maxItems={8} />
      )}
      <PerksStrip />
      <StatsStrip />
      <OrderStrip />
      <ReviewsSection />
      <ArticlesSection />
      {cheapest && (
        <section className="cta-final" aria-label="Ajakan terakhir">
          <p className="cta-final__text">
            Mulai dari {formatRupiah(cheapest.price)} saja.
          </p>
          <Link className="btn btn--primary" to="/menu">
            Pesan Sekarang →
          </Link>
        </section>
      )}
    </>
  )
}
