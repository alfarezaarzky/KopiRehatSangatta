import { Link, useParams } from 'react-router-dom'
import { EmptyState, PageLoading } from '../../components/EmptyState'
import { useArticleBySlug } from '../../hooks/useCafeData'
import { formatDateId } from '../../lib/time'
import { what } from '../../lib/whatsapp'
import { ArrowLeftIcon } from '../../components/icons'
import { CAFE } from '../../lib/constants'

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { data: article, isPending, isError } = useArticleBySlug(slug)

  if (isPending) return <PageLoading label="Memuat artikel…" />

  if (isError && !article) {
    return (
      <EmptyState
        title="Artikel gagal dimuat"
        text="Periksa koneksi Anda lalu coba lagi."
        action={
          <Link className="btn btn--ghost" to="/artikel">
            Kembali ke daftar
          </Link>
        }
      />
    )
  }

  if (!article) {
    return (
      <EmptyState
        title="Artikel tidak ditemukan"
        text="Tautan mungkin salah atau artikel sudah dihapus."
        action={
          <Link className="btn btn--primary" to="/artikel">
            Lihat semua artikel
          </Link>
        }
      />
    )
  }

  const paragraphs = (article.body ?? '').split('\n').filter((p) => p.trim())

  return (
    <article className="article-detail page">
      <Link className="article-detail__back" to="/artikel">
        <ArrowLeftIcon width={18} height={18} />
        Semua artikel
      </Link>

      <header className="article-detail__head">
        {article.tag && <p className="article-detail__tag">{article.tag}</p>}
        <h1 className="article-detail__title">{article.title}</h1>
        <p className="article-detail__date">
          {formatDateId(article.published_at)} &middot; {CAFE.name}
        </p>
      </header>

      {article.cover && (
        <figure className="article-detail__cover">
          <img src={article.cover} alt="" />
        </figure>
      )}

      {article.excerpt && <p className="article-detail__excerpt">{article.excerpt}</p>}

      <div className="article-detail__body">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <footer className="article-detail__foot">
        <p>Suka tulisan ini? Mampir dan cerita langsung ke barista kami.</p>
        <a
          className="btn btn--primary"
          href={what(`Halo ${CAFE.name}! Saya barusan baca artikel Anda dan ingin bertanya.`)}
          target="_blank"
          rel="noopener noreferrer"
        >
          Chat Barista
        </a>
      </footer>
    </article>
  )
}
