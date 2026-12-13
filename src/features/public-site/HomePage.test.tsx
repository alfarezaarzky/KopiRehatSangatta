import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppProviders } from '../../app/providers'
import { HomePage } from './HomePage'

describe('HomePage', () => {
  it('merender hero dan teks utama', () => {
    render(
      <AppProviders>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </AppProviders>,
    )
    expect(screen.getByText(/Rehat Sejenak/i)).toBeTruthy()
    expect(screen.getByText(/Tenang\. Hangat\. Rehat\./i)).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /Lihat Menu/i }).length).toBeGreaterThan(0)
  })

  it('memuat menu favorit dan ulasan seed', async () => {
    render(
      <AppProviders>
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>
      </AppProviders>,
    )
    expect(await screen.findByText('Popular Picks')).toBeTruthy()
    await waitFor(() => {
      expect(screen.getAllByText('Es Kopi Susu Rehat').length).toBeGreaterThan(0)
    })
    expect(await screen.findByText('Bima Danu')).toBeTruthy()
  })
})
