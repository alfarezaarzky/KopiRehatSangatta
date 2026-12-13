import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppProviders } from '../../app/providers'
import { MenuPage } from './MenuPage'

function setup() {
  return render(
    <AppProviders>
      <MemoryRouter initialEntries={['/menu']}>
        <MenuPage />
      </MemoryRouter>
    </AppProviders>,
  )
}

describe('MenuPage', () => {
  it('memuat dan menampilkan menu seed', async () => {
    setup()
    expect(await screen.findByText('Menu & Produk', { selector: 'h1' })).toBeTruthy()
    await waitFor(() => {
      expect(screen.getAllByText(/Rp/i).length).toBeGreaterThan(5)
    })
    expect(await screen.findByText('Es Kopi Susu Rehat')).toBeTruthy()
    expect(screen.getByText(/20 varian menu/i)).toBeTruthy()
  })

  it('pencarian menyaring hasil', async () => {
    const user = userEvent.setup()
    setup()
    await screen.findByText('Es Kopi Susu Rehat')
    const search = await screen.findByLabelText('Cari menu')
    await user.type(search, 'matcha')
    await waitFor(() => {
      expect(screen.getByText(/1 dari 20 menu/i)).toBeTruthy()
    })
    expect(screen.getByText('Matcha Latte')).toBeTruthy()
    expect(screen.queryByText('Kopi Tubruk Rehat')).toBeNull()
  })

  it('chip kategori memfilter kopi saja', async () => {
    const user = userEvent.setup()
    setup()
    await screen.findByText('Es Kopi Susu Rehat')
    await user.click(screen.getByRole('button', { name: 'Kopi' }))
    await waitFor(() => {
      expect(screen.getByText(/8 dari 20 menu/i)).toBeTruthy()
    })
    expect(screen.queryByText('Matcha Latte')).toBeNull()
  })

  it('chip Tersedia menyembunyikan menu habis', async () => {
    const user = userEvent.setup()
    setup()
    await screen.findByText('Es Kopi Susu Rehat')
    await user.click(screen.getByRole('button', { name: 'Tersedia' }))
    await waitFor(() => {
      expect(screen.getByText(/18 dari 20 menu/i)).toBeTruthy()
    })
    expect(screen.queryByText('Mie Goreng Spesial')).toBeNull()
  })
})
