import { describe, expect, it } from 'vitest'
import { what, orderMessage } from './whatsapp'

describe('what()', () => {
  it('membuat tautan wa.me dengan teks terenkode', () => {
    const url = what('Halo Kopi Rehat Sangatta!')
    expect(url).toMatch(/^https:\/\/wa\.me\/6285654904024\?text=/)
    expect(decodeURIComponent(url.split('text=')[1])).toBe('Halo Kopi Rehat Sangatta!')
  })

  it('mengenkode spasi dan karakter khusus', () => {
    const url = what('Pesan: kopi susu (panas)')
    expect(url).toContain(encodeURIComponent('Pesan: kopi susu (panas)'))
  })
})

describe('orderMessage()', () => {
  it('menyusun daftar bernomor', () => {
    const msg = orderMessage(['Es Kopi Susu', 'Roti Bakar'], 'less sugar')
    expect(msg).toContain('Halo Kopi Rehat Sangatta!')
    expect(msg).toContain('1. Es Kopi Susu')
    expect(msg).toContain('2. Roti Bakar')
    expect(msg).toContain('Catatan: less sugar')
  })

  it('tanpa catatan bila kosong', () => {
    const msg = orderMessage(['Americano'])
    expect(msg).not.toContain('Catatan')
  })
})
