import { useEffect } from 'react'
import type { GalleryPhoto } from '../lib/backend/types'
import { ChevronLeftIcon, ChevronRightIcon, XIcon } from './icons'
import { CAFE } from '../lib/constants'

interface LightboxProps {
  photos: GalleryPhoto[]
  index: number | null
  onClose: () => void
  onNavigate: (index: number) => void
}

/** Galeri interaktif: perbesar foto dengan panah + tombol tutup. */
export function Lightbox({ photos, index, onClose, onNavigate }: LightboxProps) {
  const open = index !== null && index >= 0 && index < photos.length

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowLeft') onNavigate(Math.max(0, (index ?? 0) - 1))
      if (event.key === 'ArrowRight') onNavigate(Math.min(photos.length - 1, (index ?? 0) + 1))
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [open, index, photos.length, onClose, onNavigate])

  if (!open || index === null) return null
  const photo = photos[index]

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={photo.caption ?? `Galeri ${CAFE.name}`}>
      <button
        type="button"
        className="lightbox__close"
        onClick={onClose}
        aria-label="Tutup galeri"
      >
        <XIcon width={22} height={22} />
      </button>
      <button
        type="button"
        className="lightbox__nav lightbox__nav--prev"
        onClick={() => onNavigate(Math.max(0, index - 1))}
        disabled={index === 0}
        aria-label="Foto sebelumnya"
      >
        <ChevronLeftIcon width={26} height={26} />
      </button>
      <figure className="lightbox__fig">
        <img src={photo.image} alt={photo.caption ?? `Suasana ${CAFE.name}`} />
        <figcaption>{photo.caption}</figcaption>
      </figure>
      <button
        type="button"
        className="lightbox__nav lightbox__nav--next"
        onClick={() => onNavigate(Math.min(photos.length - 1, index + 1))}
        disabled={index === photos.length - 1}
        aria-label="Foto berikutnya"
      >
        <ChevronRightIcon width={26} height={26} />
      </button>
    </div>
  )
}
