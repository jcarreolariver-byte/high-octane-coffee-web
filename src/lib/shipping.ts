// Mismos rules que el server (netlify/functions/create-order.ts) para
// mostrar preview de shipping en el checkout sin round-trip. El server
// re-calcula al crear la orden — cliente no puede tramposear.

// ── Envío local GRATIS ──────────────────────────────────────────────────
// ÚNICA lista: aquí se edita. La importa también create-order.ts, que es la
// autoridad (el server ya no confía en la distancia que manda el navegador).
// ZIPs del café en Monroe, NC (~10 millas). Agregar/quitar uno = editar esta
// línea + desplegar. 28112 = el ZIP del propio café (114 Lancaster Ave).
export const LOCAL_POSTCODES = new Set(['28079', '28110', '28111', '28112', '28174'])
export const LOCAL_STATE = 'NC'

/** ¿El envío cae en la zona local gratis? Por ZIP (5 dígitos) + estado NC. */
export function isLocalZip(postcode: string, state: string): boolean {
  const pc = (postcode || '').trim().split('-')[0]
  return (state || '').trim().toUpperCase() === LOCAL_STATE && LOCAL_POSTCODES.has(pc)
}

// USPS Flat Rate Boxes. Capacidad en bolsas de café de 12oz, precio unitario.
// El cliente empaca óptimamente: primero Larges completas, luego la caja
// más chica que quepa el resto. Este código replica esa lógica.
const BOX_SMALL  = { name: 'Small' as const,  cap: 2,  cost: 13.65 }
const BOX_MEDIUM = { name: 'Medium' as const, cap: 5,  cost: 24.8 }
const BOX_LARGE  = { name: 'Large' as const,  cap: 10, cost: 34.0 }
// La tabla de /shipping-returns sale de aquí: si cambia una tarifa, la página
// se actualiza sola (create-order.ts tiene su copia; cambiar las dos).
export const FLAT_RATE_BOXES = [BOX_SMALL, BOX_MEDIUM, BOX_LARGE] as const

/** Empaque mínimo-costo para USPS Flat Rate Boxes. */
export function packBoxes(qty: number): { boxes: ('Small' | 'Medium' | 'Large')[]; cost: number } {
  const boxes: ('Small' | 'Medium' | 'Large')[] = []
  let cost = 0
  let rem = Math.max(0, qty)

  // Llenamos Larges completas primero — es la $/bolsa más eficiente en volumen.
  const numLarge = Math.floor(rem / BOX_LARGE.cap)
  for (let i = 0; i < numLarge; i++) {
    boxes.push(BOX_LARGE.name)
    cost += BOX_LARGE.cost
  }
  rem -= numLarge * BOX_LARGE.cap

  // Ahora rem ∈ [0, 9]. Pick la caja más chica que quepa.
  if (rem === 0) {
    /* nothing extra */
  } else if (rem <= BOX_SMALL.cap) {
    boxes.push(BOX_SMALL.name)
    cost += BOX_SMALL.cost
  } else if (rem <= BOX_MEDIUM.cap) {
    boxes.push(BOX_MEDIUM.name)
    cost += BOX_MEDIUM.cost
  } else {
    // 6–9 sobrantes: 1 Large adicional es más barata que Medium + Small.
    boxes.push(BOX_LARGE.name)
    cost += BOX_LARGE.cost
  }

  return { boxes, cost: Number(cost.toFixed(2)) }
}

/** Etiqueta legible: "2× Large + 1× Small" o "USPS Small Flat Rate". */
export function boxLabel(boxes: ('Small' | 'Medium' | 'Large')[]): string {
  if (boxes.length === 0) return 'USPS Flat Rate'
  if (boxes.length === 1) return `USPS ${boxes[0]} Flat Rate`
  const counts = boxes.reduce<Record<string, number>>((a, b) => ({ ...a, [b]: (a[b] || 0) + 1 }), {})
  const order: Array<'Large' | 'Medium' | 'Small'> = ['Large', 'Medium', 'Small']
  return order
    .filter((n) => counts[n])
    .map((n) => `${counts[n]}× ${n}`)
    .join(' + ')
}

export type ShippingQuote =
  | { available: true; free: boolean; cost: number; label: string }
  | { available: false; reason: string }

export function quoteShipping(
  postcode: string,
  country = 'US',
  totalQty = 1,
  distanceMiles?: number,
  state = '',
): ShippingQuote {
  const pc = (postcode || '').trim().split('-')[0]
  const cc = (country || '').trim().toUpperCase()
  if (cc !== 'US') {
    return { available: false, reason: 'We only ship within the United States right now.' }
  }
  if (!pc || pc.length < 5) {
    return { available: false, reason: 'Enter a valid US ZIP code.' }
  }
  // Gratis sólo si el ZIP está en la lista local (igual que el server). La
  // distancia de Google Places, si la hay, sólo adorna la etiqueta: nunca
  // decide, para que el total que ve el cliente sea el mismo que se cobra.
  if (isLocalZip(pc, state)) {
    return {
      available: true,
      free: true,
      cost: 0,
      label:
        typeof distanceMiles === 'number'
          ? `Free Local Delivery (${distanceMiles.toFixed(1)} mi from Monroe)`
          : 'Free Local Shipping (Monroe area)',
    }
  }
  const { boxes, cost } = packBoxes(totalQty)
  return { available: true, free: false, cost, label: boxLabel(boxes) }
}
