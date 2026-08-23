import type { Handler } from '@netlify/functions'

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

type Item = { slug: string; category: 'coffee' | 'merch'; qty: number }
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
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Fase 3a: shipping calculado server-side (autoritativo). Postcodes locales
// = free. Resto de USA = USPS Flat Rate Box según cantidad de bolsas.
// Fase 4 puede reemplazar por Google Distance Matrix sin cambiar el contrato.
const LOCAL_POSTCODES = new Set(['28079', '28110', '28111', '28174'])
const USA_TIERS = [
  { maxQty: 2, cost: 13.65, title: 'USPS Small Flat Rate' },
  { maxQty: 5, cost: 24.8, title: 'USPS Medium Flat Rate' },
  { maxQty: Infinity, cost: 34.0, title: 'USPS Large Flat Rate' },
]

function calcShipping(postcode: string, country: string, totalQty: number) {
  const pc = (postcode || '').trim().split('-')[0]
  const cc = (country || '').trim().toUpperCase()
  if (cc !== 'US') return null
  if (LOCAL_POSTCODES.has(pc)) {
    return { method_id: 'free_shipping', method_title: 'Free Local Shipping', cost: 0 }
  }
  const tier = USA_TIERS.find((t) => totalQty <= t.maxQty)!
  return { method_id: 'flat_rate', method_title: tier.title, cost: tier.cost }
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
  if (!EMAIL_RX.test((email || '').trim())) {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_email' }) }
  }
  if (!billing?.first_name || !billing?.address_1 || !billing?.city || !billing?.postcode) {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_billing' }) }
  }

  const cleanBilling = sanitizeAddr(billing)
  const cleanShipping = sanitizeAddr(shipping || billing)

  const totalQty = items.reduce(
    (s, it) => s + Math.max(1, Math.min(20, Math.floor(it.qty))),
    0,
  )
  const ship = calcShipping(cleanShipping.postcode, cleanShipping.country, totalQty)
  if (!ship) {
    return { statusCode: 400, body: JSON.stringify({ error: 'shipping_unavailable_country' }) }
  }

  // El plugin vive en la misma raíz de WP que /waitlist — derivamos su URL.
  const pluginBase = WP_WAITLIST_URL.replace(/\/waitlist\/?$/, '')
  const createOrderUrl = `${pluginBase}/create-order`

  const wpPayload = {
    items: items.map((it) => ({
      slug: (it.slug || '').trim().toLowerCase(),
      qty: Math.max(1, Math.min(20, Math.floor(it.qty))),
    })),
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
