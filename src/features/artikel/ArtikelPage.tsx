import { ArticleCard } from '../../components/Cards'
import { EmptyState, PageLoading } from '../../components/EmptyState'
import { useArticles } from '../../hooks/useCafeData'

export function ArtikelPage() {
  const { data, isPending, isError, refetch } = useArticles()
  const articles = data ?? []

  if (isPending) return <PageLoading label="Memuat artikel…" />

  if (isError && articles.length === 0) {
    return (
      <EmptyState
        title="Artikel gagal dimuat"
        text="Periksa koneksi Anda lalu coba lagi."
        action={
          <button type="button" className="btn btn--primary" onClick={() => void refetch()}>
            Coba lagi
          </button>
        }
      />
    )
  }

  return (
    <div className="page page--artikel">
      <header className="page__head">
        <p className="page__eyebrow">Blog</p>
        <h1 className="page__title">Artikel &amp; Cerita</h1>
        <p className="page__lede">
          Cerita kedai, panduan work-from-cafe, dan info menu musiman — semuanya
          dari meja kami untuk Anda.
        </p>
      </header>

      {articles.length === 0 ? (
        <EmptyState title="Belum ada artikel" text="Artikel akan muncul di sini." />
      ) : (
        <div className="articles-grid">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      )}
    </div>
  )
}
