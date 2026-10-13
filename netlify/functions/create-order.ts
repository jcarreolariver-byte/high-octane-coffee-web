import type { Handler } from '@netlify/functions'
// Datos puros compartidos con el frontend (esbuild los mete en el bundle).
import { coffees, merch, grindOptions, prepOptions } from '../../src/lib/catalog'
import { isLocalZip } from '../../src/lib/shipping'

/**
 * Fase 3a — checkout backend.
 *
 * Slim proxy: recibe {items, email, billing, shipping, returnBase} del
 * frontend, calcula el shipping según el postcode (local vs USA), y hace
 * POST a /wp-json/hoc/v1/create-order (nuestro plugin en WordPress) con
 * el shared secret. El plugin usa la PHP API de WooCommerce internamente
 * para crear la orden — evitamos así el bloqueo del namespace wc/v3 REST
 * desde IPs externas (Netlify → IONOS).
 *
 * Devuelve el payment_url para que el frontend redirija a la pantalla
 * de pago de WooPayments. Post-pago, WooCommerce nos regresa a
 * /order/success/:id gracias al filter del mismo plugin.
 */

type ItemOptions = { grind?: unknown; prep?: unknown; size?: unknown; color?: unknown }
type Item = { slug: string; category: 'coffee' | 'merch'; qty: number; options?: ItemOptions }
type Addr = {
  first_name: string
  last_name: string
  address_1: string
  address_2?: string
  city: string
  state: string
  postcode: string
  country: string
  phone?: string
}
type Payload = {
  items: Item[]
  email: string
  billing: Addr
  shipping?: Addr
  returnBase: string
  // (Clientes viejos mandaban distanceMiles; se ignora — ver calcShipping.)
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Cada línea necesita slug (texto) y qty (número > 0); si no, 400 y no 500. */
function isValidItem(it: unknown): it is Item {
  if (!it || typeof it !== 'object') return false
  const { slug, qty } = it as { slug?: unknown; qty?: unknown }
  return typeof slug === 'string' && slug.trim() !== '' && typeof qty === 'number' && Number.isFinite(qty) && qty > 0
}

// Fase 3a: shipping calculado server-side (autoritativo). Postcodes locales
// = free. Resto de USA = USPS Flat Rate Boxes con empaque óptimo multi-caja.
// La lista de ZIPs locales se edita en src/lib/shipping.ts (LOCAL_POSTCODES).
const BOX_SMALL_CAP = 2
const BOX_SMALL_COST = 13.65
const BOX_MEDIUM_CAP = 5
const BOX_MEDIUM_COST = 24.8
const BOX_LARGE_CAP = 10
const BOX_LARGE_COST = 34.0

function packBoxes(qty: number): { boxes: string[]; cost: number } {
  const boxes: string[] = []
  let cost = 0
  let rem = Math.max(0, qty)

  const numLarge = Math.floor(rem / BOX_LARGE_CAP)
  for (let i = 0; i < numLarge; i++) {
    boxes.push('Large')
    cost += BOX_LARGE_COST
  }
  rem -= numLarge * BOX_LARGE_CAP

  if (rem === 0) {
    /* nothing extra */
  } else if (rem <= BOX_SMALL_CAP) {
    boxes.push('Small')
    cost += BOX_SMALL_COST
  } else if (rem <= BOX_MEDIUM_CAP) {
    boxes.push('Medium')
    cost += BOX_MEDIUM_COST
  } else {
    boxes.push('Large')
    cost += BOX_LARGE_COST
  }
  return { boxes, cost: Number(cost.toFixed(2)) }
}

function boxLabel(boxes: string[]): string {
  if (boxes.length === 1) return `USPS ${boxes[0]} Flat Rate`
  const counts: Record<string, number> = {}
  for (const b of boxes) counts[b] = (counts[b] || 0) + 1
  return (['Large', 'Medium', 'Small'] as const)
    .filter((n) => counts[n])
    .map((n) => `${counts[n]}× ${n}`)
    .join(' + ')
}

function calcShipping(
  postcode: string,
  state: string,
  country: string,
  totalQty: number,
) {
  const cc = (country || '').trim().toUpperCase()
  if (cc !== 'US') return null
  // Envío local gratis: lo decide SOLO el server, por ZIP de envío + estado
  // NC. La distancia que calcula el navegador no cuenta (se puede falsear).
  if (isLocalZip(postcode, state)) {
    return { method_id: 'free_shipping', method_title: 'Free Local Shipping', cost: 0 }
  }
  const { boxes, cost } = packBoxes(totalQty)
  return { method_id: 'flat_rate', method_title: boxLabel(boxes), cost }
}

/**
 * Opciones de la línea validadas contra el catálogo (lista blanca). Lo que
 * no esté ahí se descarta. Devuelve ETIQUETAS legibles ("Ground", "French
 * Press", "M", "Racing Green") — el plugin las guarda tal cual como meta
 * visible del item, así salen en el pedido de WooCommerce y en los correos.
 */
function cleanOptions(it: Item): Record<string, string> {
  const raw: ItemOptions = it.options && typeof it.options === 'object' ? it.options : {}
  const slug = (it.slug || '').trim().toLowerCase()
  const out: Record<string, string> = {}

  if (it.category === 'coffee' && coffees.some((c) => c.slug === slug)) {
    const grind = grindOptions.find((g) => g.value === raw.grind)
    if (grind) {
      out.grind = grind.label
      // El método sólo importa si lo molemos nosotros.
      const prep = grind.value === 'ground' ? prepOptions.find((p) => p.value === raw.prep) : undefined
      if (prep) out.prep = prep.label
    }
  } else if (it.category === 'merch') {
    const product = merch.find((m) => m.slug === slug)
    if (product) {
      const size = product.sizes?.find((s) => s === raw.size)
      if (size) out.size = size
      const color = product.colors?.find((c) => c.name === raw.color)
      if (color) out.color = color.name
    }
  }
  return out
}

function sanitizeAddr(a: Addr): Addr {
  return {
    first_name: (a.first_name || '').trim().slice(0, 60),
    last_name: (a.last_name || '').trim().slice(0, 60),
    address_1: (a.address_1 || '').trim().slice(0, 120),
    address_2: (a.address_2 || '').trim().slice(0, 120),
    city: (a.city || '').trim().slice(0, 60),
    state: (a.state || '').trim().toUpperCase().slice(0, 3),
    postcode: (a.postcode || '').trim().slice(0, 12),
    country: (a.country || 'US').trim().toUpperCase().slice(0, 2),
    phone: (a.phone || '').trim().slice(0, 20),
  }
}

export const handler: Handler = async (event) => {
  const { WP_WAITLIST_URL, WAITLIST_SHARED_SECRET } = process.env
  if (!WP_WAITLIST_URL || !WAITLIST_SHARED_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: 'server_misconfigured' }) }
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) }
  }

  let payload: Payload
  try {
    payload = event.body ? JSON.parse(event.body) : ({} as Payload)
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_json' }) }
  }

  const { items, email, billing, shipping, returnBase } = payload
  if (!Array.isArray(items) || items.length === 0) {
    return { statusCode: 400, body: JSON.stringify({ error: 'empty_cart' }) }
  }
  if (!items.every(isValidItem)) {
    return {
      statusCode: 400,
      body: JSON.stringify({
        error: 'invalid_items',
        message: 'Each cart item needs a product slug and a quantity greater than zero.',
      }),
    }
  }
  if (!EMAIL_RX.test((email || '').trim())) {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_email' }) }
  }
  if (!billing?.first_name || !billing?.address_1 || !billing?.city || !billing?.postcode) {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_billing' }) }
  }

  const cleanBilling = sanitizeAddr(billing)
  const cleanShipping = sanitizeAddr(shipping || billing)

  const totalQty = items.reduce(
    (s, it) => s + Math.max(1, Math.min(50, Math.floor(it.qty))),
    0,
  )
  const ship = calcShipping(cleanShipping.postcode, cleanShipping.state, cleanShipping.country, totalQty)
  if (!ship) {
    return { statusCode: 400, body: JSON.stringify({ error: 'shipping_unavailable_country' }) }
  }

  // El plugin vive en la misma raíz de WP que /waitlist — derivamos su URL.
  const pluginBase = WP_WAITLIST_URL.replace(/\/waitlist\/?$/, '')
  const createOrderUrl = `${pluginBase}/create-order`

  const wpPayload = {
    // Una entrada por línea del carrito: mismo café con distinta molienda =
    // dos items separados en el pedido (el plugin hace un add_product c/u).
    items: items.map((it) => {
      const options = cleanOptions(it)
      return {
        slug: (it.slug || '').trim().toLowerCase(),
        qty: Math.max(1, Math.min(50, Math.floor(it.qty))),
        ...(Object.keys(options).length ? { options } : {}),
      }
    }),
    email: email.trim().toLowerCase(),
    billing: { ...cleanBilling, phone: cleanBilling.phone || '' },
    shipping: cleanShipping,
    shipping_method_id: ship.method_id,
    shipping_title: ship.method_title,
    shipping_cost: ship.cost,
    return_base: (returnBase || '').slice(0, 200),
  }

  try {
    const res = await fetch(createOrderUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-HOC-Secret': WAITLIST_SHARED_SECRET,
      },
      body: JSON.stringify(wpPayload),
    })

    const text = await res.text()
    if (!res.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: 'upstream_error', status: res.status, body: text.slice(0, 500) }),
      }
    }

    const data = JSON.parse(text)
    return {
      statusCode: 200,
      body: JSON.stringify({
        ok: true,
        order_id: data.order_id,
        order_key: data.order_key,
        total: data.total,
        shipping_total: data.shipping_total,
        payment_url: data.payment_url,
      }),
    }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
