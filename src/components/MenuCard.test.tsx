import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { MenuCard, MenuRow } from './MenuCard'
import type { MenuItem } from '../lib/backend/types'

const base: MenuItem = {
  id: 'm-1',
  name: 'Es Kopi Susu Rehat',
  category: 'kopi',
  description: 'Signature: espresso, susu segar, gula aren lokal.',
  price: 22000,
  image: '/img/iced-coffee-1000.webp',
  is_best_seller: true,
  status: 'tersedia',
  updated_at: new Date().toISOString(),
}

describe('MenuCard', () => {
  it('menampilkan nama, harga terformat, dan badge best seller', () => {
    render(
      <MemoryRouter>
        <MenuCard item={base} now={Date.now()} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Es Kopi Susu Rehat')).toBeTruthy()
    expect(screen.getByText('Rp22.000')).toBeTruthy()
    expect(screen.getByText('Best Seller')).toBeTruthy()
  })

  it('menampilkan flag Habis untuk menu habis', () => {
    render(
      <MemoryRouter>
        <MenuCard item={{ ...base, status: 'habis', is_best_seller: false }} now={Date.now()} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Habis')).toBeTruthy()
    expect(screen.getByText('Sedang Habis')).toBeTruthy()
  })

  it('fallback bila gambar rusak tetap merender', () => {
    render(
      <MemoryRouter>
        <MenuCard item={{ ...base, image: null }} now={Date.now()} />
      </MemoryRouter>,
    )
    expect(screen.getByText('☕')).toBeTruthy()
  })
})

describe('MenuRow', () => {
  it('menampilkan nama + harga ringkas', () => {
    render(
      <MemoryRouter>
        <MenuRow item={base} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Es Kopi Susu Rehat')).toBeTruthy()
    expect(screen.getByText('Rp22.000')).toBeTruthy()
  })
})
