import { describe, expect, it } from 'vitest'
import {
  validateMenuName,
  validatePrice,
  validateRating,
  validateReviewBody,
  validateReviewName,
  validateSlug,
  validateTitle,
  slugify,
} from './validation'

describe('validateMenuName', () => {
  it('menolak nama terlalu pendek', () => {
    expect(validateMenuName('ab')).toBeTruthy()
    expect(validateMenuName('  ab  ')).toBeTruthy()
  })

  it('menerima nama valid', () => {
    expect(validateMenuName('Es Kopi Susu Rehat')).toBeNull()
  })

  it('menolak nama terlalu panjang', () => {
    expect(validateMenuName('a'.repeat(61))).toBeTruthy()
  })
})

describe('validatePrice', () => {
  it('menolak negatif dan pecahan', () => {
    expect(validatePrice(-1000)).toBeTruthy()
    expect(validatePrice(1500.5)).toBeTruthy()
  })

  it('menerima harga bulat positif', () => {
    expect(validatePrice(22000)).toBeNull()
    expect(validatePrice(0)).toBeNull()
  })

  it('menolak di atas maksimum', () => {
    expect(validatePrice(2_000_000)).toBeTruthy()
  })
})

describe('validasi ulasan', () => {
  it('nama: min 2, maks 40', () => {
    expect(validateReviewName('a')).toBeTruthy()
    expect(validateReviewName('Di')).toBeNull()
    expect(validateReviewName('a'.repeat(41))).toBeTruthy()
  })

  it('isi: min 10, maks 300', () => {
    expect(validateReviewBody('pendek')).toBeTruthy()
    expect(validateReviewBody('Sangat nyaman dan kopinya enak.')).toBeNull()
    expect(validateReviewBody('x'.repeat(301))).toBeTruthy()
  })

  it('rating: bulat 1–5', () => {
    expect(validateRating(0)).toBeTruthy()
    expect(validateRating(6)).toBeTruthy()
    expect(validateRating(4.5)).toBeTruthy()
    expect(validateRating(4)).toBeNull()
  })
})

describe('validasi artikel', () => {
  it('judul & slug', () => {
    expect(validateTitle('ab')).toBeTruthy()
    expect(validateTitle('Panduan WFC')).toBeNull()
    expect(validateSlug('Panduan WFC')).toBeTruthy()
    expect(validateSlug('panduan-wfc-2026')).toBeNull()
  })

  it('slugify membuat slug dari judul', () => {
    expect(slugify('Panduan WFC: Work From Cafe!')).toBe('panduan-wfc-work-from-cafe')
    expect(slugify('  Spasi   Ganda  ')).toBe('spasi-ganda')
  })
})
