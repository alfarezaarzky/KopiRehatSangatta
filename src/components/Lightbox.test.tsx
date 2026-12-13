import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { Lightbox } from './Lightbox'
import type { GalleryPhoto } from '../lib/backend/types'

const photos: GalleryPhoto[] = [
  { id: 'g-1', caption: 'Bar', image: '/a.webp', area: 'bar', status: 'published', created_at: new Date().toISOString() },
  { id: 'g-2', caption: 'Indoor', image: '/b.webp', area: 'indoor', status: 'published', created_at: new Date().toISOString() },
]

describe('Lightbox', () => {
  it('tidak merender saat index null', () => {
    const { container } = render(
      <Lightbox photos={photos} index={null} onClose={() => {}} onNavigate={() => {}} />,
    )
    expect(container.querySelector('.lightbox')).toBeNull()
  })

  it('menampilkan foto aktif dan tombol navigasi', () => {
    render(<Lightbox photos={photos} index={0} onClose={() => {}} onNavigate={() => {}} />)
    expect(screen.getByRole('dialog')).toBeTruthy()
    expect(screen.getByAltText('Bar')).toBeTruthy()
    expect(screen.getByLabelText('Foto sebelumnya')).toBeDisabled()
    expect(screen.getByLabelText('Foto berikutnya')).not.toBeDisabled()
  })

  it('tombol berikutnya memanggil onNavigate', async () => {
    const user = userEvent.setup()
    let next = -1
    render(
      <Lightbox photos={photos} index={0} onClose={() => {}} onNavigate={(i) => (next = i)} />,
    )
    await user.click(screen.getByLabelText('Foto berikutnya'))
    expect(next).toBe(1)
  })
})
