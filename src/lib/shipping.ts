// Mismos rules que el server (netlify/functions/create-order.ts) para
// mostrar preview de shipping en el checkout sin round-trip. El server
// re-calcula al crear la orden — cliente no puede tramposear.

const LOCAL_POSTCODES = new Set(['28079', '28110', '28111', '28174'])

// USPS Flat Rate Boxes — 1 bolsa de café pesa ~12oz, y el cliente escoge
// el tamaño de caja según cuántas bolsas caben.
// (Los merch todavía viven en draft; cuando se lancen posiblemente necesiten
// su propia tabla — por ahora contamos todos los items como si fueran cafés.)
const USA_TIERS = [
  { maxQty: 2, cost: 13.65, label: 'USPS Small Flat Rate' },   // 1–2 bags
  { maxQty: 5, cost: 24.8,  label: 'USPS Medium Flat Rate' },  // 3–5 bags
  { maxQty: Infinity, cost: 34.0, label: 'USPS Large Flat Rate' }, // 6+ bags
]

export type ShippingQuote =
  | { available: true; free: boolean; cost: number; label: string }
  | { available: false; reason: string }

export function quoteShipping(postcode: string, country = 'US', totalQty = 1): ShippingQuote {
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
  const tier = USA_TIERS.find((t) => totalQty <= t.maxQty)!
  return { available: true, free: false, cost: tier.cost, label: tier.label }
}
