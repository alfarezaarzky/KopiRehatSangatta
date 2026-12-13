import { Link } from 'react-router-dom'
import type { Article, GalleryPhoto, Review } from '../lib/backend/types'
import { formatDateId } from '../lib/time'
import { QuoteIcon, StarIcon } from './icons'
import { CAFE } from '../lib/constants'

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="article-card">
      <Link to={`/artikel/${article.slug}`} className="article-card__media">
        {article.cover && (
          <img src={article.cover} alt="" loading="lazy" decoding="async" />
        )}
        {article.tag && <span className="article-card__tag">{article.tag}</span>}
      </Link>
      <div className="article-card__body">
        <p className="article-card__date">{formatDateId(article.published_at)}</p>
        <h3 className="article-card__title">
          <Link to={`/artikel/${article.slug}`}>{article.title}</Link>
        </h3>
        {article.excerpt && <p className="article-card__excerpt">{article.excerpt}</p>}
        <Link className="article-card__more" to={`/artikel/${article.slug}`}>
          Baca artikel
        </Link>
      </div>
    </article>
  )
}

export function GalleryTile({
  photo,
  onOpen,
}: {
  photo: GalleryPhoto
  onOpen: (photo: GalleryPhoto) => void
}) {
  return (
    <button
      type="button"
      className="gallery-tile"
      onClick={() => onOpen(photo)}
      aria-label={photo.caption ? `Perbesar foto: ${photo.caption}` : 'Perbesar foto'}
    >
      <img src={photo.image} alt={photo.caption ?? `Suasana ${CAFE.name}`} loading="lazy" decoding="async" />
      {photo.caption && <span className="gallery-tile__caption">{photo.caption}</span>}
    </button>
  )
}

/** Tampilan bintang hanya-baca (ulasan). */
export function RatingStars({ rating, size = 16 }: { rating: number; size?: number }) {
  return (
    <span className="rating-stars" aria-label={`Rating ${rating} dari 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <StarIcon
          key={i}
          width={size}
          height={size}
          filled={i < rating}
          className={i < rating ? 'rating-stars__on' : 'rating-stars__off'}
        />
      ))}
    </span>
  )
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="review-card">
      <QuoteIcon width={22} height={22} className="review-card__quote" />
      <blockquote className="review-card__body">{review.body}</blockquote>
      <figcaption className="review-card__foot">
        <RatingStars rating={review.rating} />
        <span className="review-card__author">{review.author_name}</span>
      </figcaption>
    </figure>
  )
}
