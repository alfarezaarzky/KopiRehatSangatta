import { describe, expect, it } from 'vitest'
import { googleMapsDirectionsUrl, googleMapsEmbedUrl } from './geo'
import { CAFE } from './constants'

describe('Google Maps links', () => {
  it('uses the Sangatta cafe address for the map and directions', () => {
    const destination = `${CAFE.name}, ${CAFE.address}`
    expect(decodeURIComponent(googleMapsDirectionsUrl())).toContain(destination)
    expect(decodeURIComponent(googleMapsEmbedUrl())).toContain(destination)
  })
})
