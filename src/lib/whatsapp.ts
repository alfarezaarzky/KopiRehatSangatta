import { CAFE, WHATSAPP_NUMBER } from './constants'

/** Membuat tautan wa.me dengan teks pembuka. */
export function what(text: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}

/** Membuat teks pesanan WhatsApp dari daftar nama menu. */
export function orderMessage(items: string[], extraNote?: string): string {
  const lines = [`Halo ${CAFE.name}! Saya ingin memesan:`]
  items.forEach((name, i) => lines.push(`${i + 1}. ${name}`))
  if (extraNote?.trim()) lines.push(`Catatan: ${extraNote.trim()}`)
  return lines.join('\n')
}
