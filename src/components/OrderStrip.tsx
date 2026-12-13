import { useState } from 'react'
import { CAFE, MAX_RATING, QUICK_NOTE_PRESETS } from '../lib/constants'
import { what } from '../lib/whatsapp'
import { StarIcon } from './icons'

interface RatingInputProps {
  value: number
  onChange: (value: number) => void
}

/** Pemilih bintang 1–5 dengan tombol besar (mudah disentuh). */
export function RatingInput({ value, onChange }: RatingInputProps) {
  return (
    <div className="rating-input" role="radiogroup" aria-label="Penilaian">
      {Array.from({ length: MAX_RATING }).map((_, i) => {
        const star = i + 1
        const active = star <= value
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Beri ${star} bintang`}
            className={active ? 'rating-input__star rating-input__star--on' : 'rating-input__star'}
            onClick={() => onChange(star)}
          >
            <StarIcon width={26} height={26} filled={active} />
          </button>
        )
      })}
    </div>
  )
}

/** Chip catatan cepat untuk form reservasi/WhatsApp. */
export function NoteChips({ onPick }: { onPick: (note: string) => void }) {
  return (
    <div className="note-chips">
      {QUICK_NOTE_PRESETS.map((preset) => (
        <button
          key={preset}
          type="button"
          className="note-chips__chip"
          onClick={() => onPick(preset)}
        >
          {preset}
        </button>
      ))}
    </div>
  )
}

export function OrderStrip() {
  const [note, setNote] = useState('')
  return (
    <section className="order-strip" aria-labelledby="order-title">
      <div className="order-strip__body">
        <p className="order-strip__eyebrow">Pesan Antar Meja</p>
        <h2 id="order-title" className="order-strip__title">
          Kerja sampai sore? Angkat tangan, barista datang.
        </h2>
        <p className="order-strip__text">
          Pesan antar meja aktif sampai pukul 22.30. Tambah catatan agar barista
          tahu preferensi Anda (less sugar, tanpa es, dan sebagainya).
        </p>
        <div className="order-strip__controls">
          <input
            className="order-strip__input"
            type="text"
            placeholder="Contoh: satu Americano less sugar, tanpa gula."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            aria-label="Catatan pesanan"
          />
          <a
            className="btn btn--primary order-strip__btn"
            href={what(`Halo ${CAFE.name}! Saya ingin memesan: ${note || '(tulis pesanan Anda)'}`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Kirim via WhatsApp
          </a>
        </div>
        <div className="order-strip__chips">
          {QUICK_NOTE_PRESETS.slice(0, 3).map((preset) => (
            <button
              key={preset}
              type="button"
              className="note-chips__chip"
              onClick={() => setNote(preset)}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
