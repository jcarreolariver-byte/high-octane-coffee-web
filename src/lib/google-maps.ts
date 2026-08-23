/**
 * Lazy loader del Google Maps JS API (con Places library). Cargamos el
 * script sólo la primera vez que se necesita — no en el bundle inicial.
 * Si no hay API key configurada (VITE_GOOGLE_MAPS_KEY), retorna null y
 * el checkout cae al comportamiento pre-Google (usuario tipea todo a mano).
 */

const KEY = import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined

// El global 'google' vive en el window después de cargar el script.
declare global {
  interface Window {
    google?: any
  }
}

let _promise: Promise<any> | null = null

export function isGoogleMapsAvailable(): boolean {
  return Boolean(KEY)
}

export function loadGoogleMaps(): Promise<any> {
  if (!KEY) return Promise.resolve(null)
  if (typeof window === 'undefined') return Promise.resolve(null)
  if (window.google?.maps?.places) return Promise.resolve(window.google.maps)
  if (_promise) return _promise

  _promise = new Promise((resolve, reject) => {
    const cbName = `__gmapsCb_${Math.floor(Math.random() * 1e9)}`
    ;(window as any)[cbName] = () => {
      resolve(window.google?.maps)
      try { delete (window as any)[cbName] } catch { /* ignore */ }
    }
    const s = document.createElement('script')
    s.async = true
    s.defer = true
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(KEY)}&libraries=places&callback=${cbName}&loading=async`
    s.onerror = () => reject(new Error('Failed to load Google Maps'))
    document.head.appendChild(s)
  })

  return _promise
}

// Cafe reference point — Monroe, NC (city center). Actualizar cuando el
// cliente confirme la dirección exacta del local.
export const MONROE_NC = { lat: 34.9854, lng: -80.5495 }

/** Great-circle distance en millas (Haversine). Puro JS — no API call. */
export function haversineMiles(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 3958.8 // radio de la Tierra en millas
  const toRad = (d: number) => (d * Math.PI) / 180
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)))
}

/** Extrae un component de la respuesta de Google Places por type. */
export function pickComponent(components: any[], type: string, useShort = false): string {
  const c = components?.find((x: any) => x.types?.includes(type))
  if (!c) return ''
  return useShort ? c.short_name || c.long_name : c.long_name || c.short_name
}
