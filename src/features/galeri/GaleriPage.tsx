import { useMemo, useState } from 'react'
import { GalleryTile } from '../../components/Cards'
import { Lightbox } from '../../components/Lightbox'
import { EmptyState, PageLoading } from '../../components/EmptyState'
import { useGallery } from '../../hooks/useCafeData'
import { FACILITIES } from '../../lib/constants'
import { CAFE } from '../../lib/constants'
import type { GalleryPhoto } from '../../lib/backend/types'
import {
  BanIcon,
  CarIcon,
  PlugIcon,
  SnowflakeIcon,
  WifiIcon,
} from '../../components/icons'

const AREA_ICON = {
  wifi: WifiIcon,
  stop_kontak: PlugIcon,
  ac: SnowflakeIcon,
  outdoor: CarIcon,
  non_smoking: BanIcon,
  parkir: CarIcon,
  indoor: SnowflakeIcon,
  bar: WifiIcon,
} as const

/** Galeri & suasana: foto interaktif + daftar fasilitas (blueprint halaman 3). */
export function GaleriPage() {
  const { data, isPending, isError, refetch } = useGallery()
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const photos = useMemo(() => data ?? [], [data])

  if (isPending) return <PageLoading label="Memuat galeri…" />

  if (isError && photos.length === 0) {
    return (
      <EmptyState
        title="Galeri gagal dimuat"
        text="Periksa koneksi Anda lalu coba lagi."
        action={
          <button type="button" className="btn btn--primary" onClick={() => void refetch()}>
            Coba lagi
          </button>
        }
      />
    )
  }

  function openAt(photo: GalleryPhoto) {
    const idx = photos.findIndex((p) => p.id === photo.id)
    setLightboxIndex(idx >= 0 ? idx : null)
  }

  return (
    <div className="page page--galeri">
      <header className="page__head">
        <p className="page__eyebrow">Galeri &amp; Suasana</p>
        <h1 className="page__title">Sudut-Sudut {CAFE.name}</h1>
        <p className="page__lede">
          Dari meja panjang sampai bar — beginilah rasanya duduk lebih lama di
          Sangatta Utara. Ketuk foto untuk memperbesar.
        </p>
      </header>

      <div className="gallery-grid">
        {photos.map((photo) => (
          <GalleryTile key={photo.id} photo={photo} onOpen={openAt} />
        ))}
      </div>

      <section className="facilities" aria-labelledby="facilities-title">
        <header className="section-head">
          <p className="section-eyebrow">Fasilitas</p>
          <h2 id="facilities-title" className="section-title">
            Yang Kami Siapkan untuk Anda
          </h2>
        </header>
        <ul className="facilities__list">
          {FACILITIES.map((f) => {
            const Icon = AREA_ICON[f.key] ?? WifiIcon
            return (
              <li className="facilities__item" key={f.key}>
                <span className="facilities__icon">
                  <Icon width={22} height={22} />
                </span>
                <span className="facilities__text">
                  <strong>{f.label}</strong>
                  <span>{f.detail}</span>
                </span>
              </li>
            )
          })}
        </ul>
      </section>

      <Lightbox
        photos={photos}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  )
}
