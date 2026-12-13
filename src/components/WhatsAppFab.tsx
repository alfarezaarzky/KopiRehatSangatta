import { CAFE, WHATSAPP_NUMBER, WHATSAPP_TEXT } from '../lib/constants'
import { WhatsAppIcon } from './icons'

/**
 * Tombol WhatsApp melayang (blueprint: "Tombol WhatsApp: tombol melayang
 * (floating button) langsung menuju pesan WhatsApp").
 */
export function WhatsAppFab() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT)}`
  return (
    <a
      className="wa-fab"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat WhatsApp ${CAFE.name}`}
      title="Chat via WhatsApp"
    >
      <WhatsAppIcon width={26} height={26} />
    </a>
  )
}
