/**
 * Horario de la tienda → "¿está abierto ahora?". Funciones puras (sin React
 * ni imports del sitio) para poder probarlas sueltas. Todo se calcula en la
 * hora de la tienda (America/New_York), no en la del teléfono.
 */

export type DayHours = { open: number; close: number } // minutos desde medianoche

export type OpenStatus =
  | { open: true; closesAt: number; closingSoon: boolean }
  | { open: false; opensAt: number; inDays: number; day: number }
  | { open: false; opensAt: null; inDays: null; day: null } // sin horario cargado

const CLOSING_SOON_MIN = 30
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

/** "7:00 – 19:00" → { open: 420, close: 1140 }. Cualquier otra cosa = cerrado. */
export function parseHours(h: string): DayHours | null {
  const m = h.match(/(\d{1,2}):(\d{2})\s*[–—-]\s*(\d{1,2}):(\d{2})/)
  if (!m) return null
  const open = Number(m[1]) * 60 + Number(m[2])
  const close = Number(m[3]) * 60 + Number(m[4])
  return close > open ? { open, close } : null
}

/** Día (0 = domingo) y minuto del día en la zona horaria dada. */
export function nowIn(timeZone: string, date = new Date()): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const hour = Number(get('hour')) % 24
  return { day: WEEKDAYS.indexOf(get('weekday')), minutes: hour * 60 + Number(get('minute')) }
}

export function getOpenStatus(week: (DayHours | null)[], now: { day: number; minutes: number }): OpenStatus {
  const today = week[now.day]
  if (today && now.minutes >= today.open && now.minutes < today.close) {
    return { open: true, closesAt: today.close, closingSoon: today.close - now.minutes <= CLOSING_SOON_MIN }
  }
  for (let i = 0; i < 8; i++) {
    const day = (now.day + i) % 7
    const h = week[day]
    if (!h) continue
    if (i === 0 && now.minutes >= h.open) continue // hoy ya cerró
    return { open: false, opensAt: h.open, inDays: i, day }
  }
  return { open: false, opensAt: null, inDays: null, day: null }
}
