import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { OrderStrip, RatingInput } from './OrderStrip'

describe('RatingInput', () => {
  it('merender 5 bintang dengan status terpilih', () => {
    const { container } = render(<RatingInput value={3} onChange={() => {}} />)
    const group = screen.getByRole('radiogroup')
    expect(group).toBeTruthy()
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(container.querySelectorAll('.rating-input__star--on')).toHaveLength(3)
  })

  it('klik bintang ke-5 memanggil onChange(5)', async () => {
    const user = userEvent.setup()
    const calls: number[] = []
    render(<RatingInput value={0} onChange={(v) => calls.push(v)} />)
    await user.click(screen.getByLabelText('Beri 5 bintang'))
    expect(calls).toEqual([5])
  })
})

describe('OrderStrip', () => {
  it('menampilkan input catatan dan tombol WhatsApp', () => {
    render(<OrderStrip />)
    expect(screen.getByLabelText('Catatan pesanan')).toBeTruthy()
    const link = screen.getByRole('link', { name: /Kirim via WhatsApp/i })
    expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\//)
  })

  it('chip mengisi input catatan', async () => {
    const user = userEvent.setup()
    render(<OrderStrip />)
    const chip = screen.getAllByRole('button').find((b) =>
      b.textContent?.includes('Menu baru saja ditambahkan'),
    )
    expect(chip).toBeTruthy()
    await user.click(chip!)
    const input = screen.getByLabelText('Catatan pesanan') as HTMLInputElement
    expect(input.value).toContain('Menu baru saja ditambahkan')
  })
})
