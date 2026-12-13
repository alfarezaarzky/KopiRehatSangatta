import { CAFE, CURRENCY_OPTIONS, LOCALE } from './constants'

export interface Coordinates {
  latitude: number
  longitude: number
}

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180
}

/** Menghitung jarak garis lurus (Haversine) dalam kilometer. */
export function distanceKm(from: Coordinates, to: Coordinates): number {
  const earthRadiusKm = 6371
  const dLat = toRadians(to.latitude - from.latitude)
  const dLng = toRadians(to.longitude - from.longitude)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(from.latitude)) *
      Math.cos(toRadians(to.latitude)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return earthRadiusKm * c
}

export function formatRupiah(value: number): string {
  try {
    const formatted = new Intl.NumberFormat(LOCALE, CURRENCY_OPTIONS).format(value)
    // Normalisasi tanpa spasi/NBSP: "Rp 22.000" → "Rp22.000" (konsisten lintas ICU).
    return formatted.replace(/[\s\u00A0]/g, '')
  } catch {
    return `Rp${value}`
  }
}

export function googleMapsDirectionsUrl(): string {
  const destination = `${CAFE.name}, ${CAFE.address}`
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
}

export function googleMapsEmbedUrl(): string {
  const query = `${CAFE.name}, ${CAFE.address}`
  return `https://maps.google.com/maps?output=embed&q=${encodeURIComponent(query)}`
}
