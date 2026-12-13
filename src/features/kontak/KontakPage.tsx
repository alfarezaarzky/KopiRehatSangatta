import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { RatingInput } from '../../components/OrderStrip'
import { ReviewCard } from '../../components/Cards'
import { useMutation } from '@tanstack/react-query'
import { getBackend } from '../../lib/backend'
import { dataKeys } from '../../lib/queryKeys'
import { useReviews, useSettings } from '../../hooks/useCafeData'
import { CAFE, INSTAGRAM_URL, MAX_RATING, WHATSAPP_NUMBER } from '../../lib/constants'
import { googleMapsDirectionsUrl, googleMapsEmbedUrl } from '../../lib/geo'
import { what } from '../../lib/whatsapp'
import {
  ClockIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  NavigationIcon,
  PhoneIcon,
  WhatsAppIcon,
} from '../../components/icons'
import {
  validateRating,
  validateReviewBody,
  validateReviewName,
} from '../../lib/validation'

function MapEmbed() {
  return (
    <div className="map-embed">
      <iframe
        title={`Peta lokasi ${CAFE.name}`}
        src={googleMapsEmbedUrl()}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  )
}

function ContactRows() {
  const { data: settings } = useSettings()
  const whatsappNumber = settings?.whatsapp_number ?? WHATSAPP_NUMBER
  const instagram = settings?.instagram_url ?? INSTAGRAM_URL

  return (
    <ul className="contact-rows">
      <li>
        <span className="contact-rows__icon"><MapPinIcon width={18} height={18} /></span>
        <span className="contact-rows__text">
          <strong>Alamat</strong>
          <span>{settings?.address ?? CAFE.address}</span>
        </span>
      </li>
      <li>
        <span className="contact-rows__icon"><ClockIcon width={18} height={18} /></span>
        <span className="contact-rows__text">
          <strong>Jam buka</strong>
          <span>{settings?.hours ?? CAFE.hours}</span>
        </span>
      </li>
      <li>
        <span className="contact-rows__icon"><PhoneIcon width={18} height={18} /></span>
        <span className="contact-rows__text">
          <strong>WhatsApp</strong>
          <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer">
            {CAFE.phone}
          </a>
        </span>
      </li>
      <li>
        <span className="contact-rows__icon"><MailIcon width={18} height={18} /></span>
        <span className="contact-rows__text">
          <strong>Email</strong>
          <a href={`mailto:${CAFE.email}`}>{CAFE.email}</a>
        </span>
      </li>
      <li className="contact-rows__social">
        <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram">
          <InstagramIcon width={18} height={18} /> Instagram
        </a>
        <a href={what(`Halo ${CAFE.name}!`)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">
          <WhatsAppIcon width={18} height={18} /> WhatsApp
        </a>
      </li>
    </ul>
  )
}

/** Form ulasan publik (dimoderasi admin). */
function ReviewForm() {
  const queryClient = useQueryClient()
  const [name, setName] = useState('')
  const [rating, setRating] = useState(MAX_RATING)
  const [body, setBody] = useState('')
  const [errors, setErrors] = useState<{ name?: string; body?: string }>({})
  const [done, setDone] = useState(false)

  const mutation = useMutation({
    mutationFn: () =>
      getBackend().submitReview({ author_name: name, rating, body }),
    onSuccess: () => {
      setDone(true)
      setName('')
      setBody('')
      setRating(MAX_RATING)
      void queryClient.invalidateQueries({ queryKey: dataKeys.reviews() })
    },
  })

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors: typeof errors = {}
    const nameError = validateReviewName(name)
    const bodyError = validateReviewBody(body)
    const ratingError = validateRating(rating)
    if (nameError) nextErrors.name = nameError
    if (bodyError) nextErrors.body = bodyError
    if (ratingError) nextErrors.body = nextErrors.body ?? ratingError
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    mutation.mutate()
  }

  return (
    <section className="review-form" aria-labelledby="review-form-title">
      <header className="section-head">
        <p className="section-eyebrow">Ulasan Anda</p>
        <h2 id="review-form-title" className="section-title">
          Tulis Ulasan
        </h2>
      </header>

      {done && (
        <p className="review-form__done" role="status">
          Terima kasih! Ulasan Anda sudah tayang.
        </p>
      )}

      <form className="form" onSubmit={onSubmit} noValidate>
        <div className="field">
          <label className="field__label" htmlFor="review-name">
            Nama
          </label>
          <input
            id="review-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nama Anda"
            maxLength={40}
          />
          {errors.name && <p className="field__error">{errors.name}</p>}
        </div>

        <div className="field">
          <span className="field__label">Penilaian</span>
          <RatingInput value={rating} onChange={setRating} />
        </div>

        <div className="field">
          <label className="field__label" htmlFor="review-body">
            Ulasan
          </label>
          <textarea
            id="review-body"
            className="input"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={`Bagaimana pengalaman Anda di ${CAFE.name}?`}
            maxLength={300}
            rows={4}
          />
          {errors.body && <p className="field__error">{errors.body}</p>}
          <p className="field__hint">{body.length}/300 karakter</p>
        </div>

        <button
          type="submit"
          className="btn btn--primary"
          disabled={mutation.isPending}
        >
          {mutation.isPending ? 'Mengirim…' : 'Kirim ulasan'}
        </button>
        {mutation.isError && (
          <p className="field__error" role="alert">
            Gagal mengirim ulasan. Coba lagi sebentar.
          </p>
        )}
      </form>
    </section>
  )
}

/** Kontak & lokasi: peta, jam, alamat, tautan WhatsApp, sosmed (blueprint h.3). */
export function KontakPage() {
  const { data } = useReviews()
  const reviews = data ?? []

  return (
    <div className="page page--kontak">
      <header className="page__head">
        <p className="page__eyebrow">Kontak &amp; Lokasi</p>
        <h1 className="page__title">Temukan Kami</h1>
        <p className="page__lede">
          Kami berada di {CAFE.addressShort}. Reservasi atau tanya-tanya, tinggal chat.
        </p>
      </header>

      <div className="contact-grid">
        <div className="contact-grid__map">
          <MapEmbed />
          <div className="contact-grid__map-actions">
            <a
              className="btn btn--secondary"
              href={googleMapsDirectionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <NavigationIcon width={16} height={16} />
              Buka di Google Maps
            </a>
            <a
              className="btn btn--primary"
              href={what(`Halo ${CAFE.name}! Saya ingin reservasi tempat untuk hari ini.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon width={16} height={16} />
              Reservasi WhatsApp
            </a>
          </div>
        </div>

        <div className="contact-grid__rows">
          <ContactRows />
        </div>
      </div>

      <section className="reviews" aria-labelledby="reviews-title">
        <header className="section-head">
          <p className="section-eyebrow">Kata Pelanggan</p>
          <h2 id="reviews-title" className="section-title">
            Ulasan Pengunjung
          </h2>
        </header>
        <div className="reviews__grid">
          {reviews.slice(0, 6).map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      </section>

      <ReviewForm />
    </div>
  )
}
