// Mismos rules que el server (netlify/functions/create-order.ts) para
// mostrar preview de shipping en el checkout sin round-trip. El server
// re-calcula al crear la orden — cliente no puede tramposear.

const LOCAL_POSTCODES = new Set(['28079', '28110', '28111', '28174'])
const USA_FLAT_RATE = 13.65

export type ShippingQuote =
  | { available: true; free: boolean; cost: number; label: string }
  | { available: false; reason: string }

export function quoteShipping(postcode: string, country = 'US'): ShippingQuote {
  const pc = (postcode || '').trim().split('-')[0]
  const cc = (country || '').trim().toUpperCase()
  if (cc !== 'US') {
    return { available: false, reason: 'We only ship within the United States right now.' }
  }
  if (!pc || pc.length < 5) {
    return { available: false, reason: 'Enter a valid US ZIP code.' }
  }
  if (LOCAL_POSTCODES.has(pc)) {
    return { available: true, free: true, cost: 0, label: 'Free Local Shipping (Monroe area)' }
  }
  return { available: true, free: false, cost: USA_FLAT_RATE, label: 'USA Shipping' }
}
