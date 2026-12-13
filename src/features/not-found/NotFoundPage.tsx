import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="not-found page">
      <p className="not-found__code">404</p>
      <h1 className="page__title">Halaman tidak ditemukan</h1>
      <p className="page__lede">
        Tautan yang Anda buka tidak tersedia atau sudah dipindahkan.
      </p>
      <Link className="btn btn--primary" to="/">
        Kembali ke beranda
      </Link>
    </div>
  )
}
