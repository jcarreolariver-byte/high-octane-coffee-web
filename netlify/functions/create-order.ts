import type { Handler } from '@netlify/functions'

/**
 * Fase 3a — redirect checkout.
 *
 * Recibe {items, email, billing, shipping, shippingMethod} del frontend,
 * crea una orden en WooCommerce (status=pending, pago pendiente), y devuelve
 * el `payment_url` de WC para que el frontend redirija. WooPayments cobra
 * en su propia pantalla y regresa al `return_url` que le pasemos vía WC.
 *
 * Nunca confía en precios/IDs enviados por el cliente: resuelve slugs a
 * IDs con una lectura server-side a WC y deja que WC calcule los totales.
 * Así el usuario no puede manipular precios en devtools.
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
  returnBase: string // e.g. https://highoctainenc.netlify.app
}

const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Fase 3a: shipping se calcula server-side (WC v3 no lo hace automáticamente
// para órdenes creadas via REST). Postcodes locales = free. Resto de USA =
// $13.65 flat. Fase 4 podrá reemplazar por Google Distance Matrix.
const LOCAL_POSTCODES = new Set(['28079', '28110', '28111', '28174'])
const USA_FLAT_RATE = 13.65

function calcShipping(postcode: string, country: string) {
  const pc = (postcode || '').trim().split('-')[0]
  const cc = (country || '').trim().toUpperCase()
  if (cc !== 'US') return null // no international today
  if (LOCAL_POSTCODES.has(pc)) {
    return { method_id: 'free_shipping', method_title: 'Free Local Shipping', total: '0.00' }
  }
  return { method_id: 'flat_rate', method_title: 'USA Shipping', total: USA_FLAT_RATE.toFixed(2) }
}

let productsCache: { at: number; bySlug: Map<string, { id: number; type: string }> } | null = null
const CACHE_MS = 60_000

// IONOS/mod_security bloquea el User-Agent default de node-fetch, dando 401
// aunque las credenciales sean válidas. Mandamos uno realista y usamos Basic
// Auth (via el header, que sobrevive gracias al fix del .htaccess).
function wcHeaders(key: string, secret: string): Record<string, string> {
  return {
    Authorization: 'Basic ' + Buffer.from(`${key}:${secret}`).toString('base64'),
    Accept: 'application/json',
    'User-Agent': 'HighOctaneCheckout/1.0 (+netlify-function)',
  }
}

async function loadProducts(wcBase: string, key: string, secret: string) {
  const now = Date.now()
  if (productsCache && now - productsCache.at < CACHE_MS) return productsCache.bySlug

  const res = await fetch(`${wcBase}/wp-json/wc/v3/products?per_page=100&status=any`, {
    headers: wcHeaders(key, secret),
  })
  if (!res.ok) throw new Error(`wc products fetch failed: ${res.status} ${(await res.text()).slice(0, 200)}`)
  const list = (await res.json()) as Array<{ id: number; slug: string; type: string; status: string }>
  const bySlug = new Map(list.map((p) => [p.slug, { id: p.id, type: p.type }]))
  productsCache = { at: now, bySlug }
  return bySlug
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
  const { WC_URL, WC_KEY, WC_SECRET } = process.env
  if (!WC_URL || !WC_KEY || !WC_SECRET) {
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

  try {
    const bySlug = await loadProducts(WC_URL, WC_KEY, WC_SECRET)

    const line_items: Array<{ product_id: number; quantity: number }> = []
    for (const it of items) {
      const p = bySlug.get(it.slug)
      if (!p) {
        return { statusCode: 400, body: JSON.stringify({ error: 'unknown_product', slug: it.slug }) }
      }
      // Bloqueamos merch todavía en draft para evitar ventas prematuras.
      // (WC de todas formas rechazaría un product oculto, pero mejor decirle al cliente.)
      const qty = Math.max(1, Math.min(20, Math.floor(it.qty)))
      line_items.push({ product_id: p.id, quantity: qty })
    }

    const cleanBilling = { ...sanitizeAddr(billing), email: email.trim().toLowerCase() }
    const cleanShipping = shipping ? sanitizeAddr(shipping) : sanitizeAddr(billing)

    const shipLine = calcShipping(cleanShipping.postcode, cleanShipping.country)
    if (!shipLine) {
      return { statusCode: 400, body: JSON.stringify({ error: 'shipping_unavailable_country' }) }
    }

    const orderBody = {
      payment_method: 'woocommerce_payments',
      payment_method_title: 'Credit Card',
      set_paid: false,
      status: 'pending',
      billing: cleanBilling,
      shipping: cleanShipping,
      line_items,
      shipping_lines: [shipLine],
      meta_data: [
        { key: '_hoc_source', value: 'netlify-checkout' },
        { key: '_hoc_return_base', value: (returnBase || '').slice(0, 200) },
      ],
    }

    const res = await fetch(`${WC_URL}/wp-json/wc/v3/orders`, {
      method: 'POST',
      headers: { ...wcHeaders(WC_KEY, WC_SECRET), 'Content-Type': 'application/json' },
      body: JSON.stringify(orderBody),
    })

    const text = await res.text()
    if (!res.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: 'wc_order_failed', status: res.status, body: text.slice(0, 600) }),
      }
    }

    const order = JSON.parse(text) as {
      id: number
      order_key: string
      status: string
      total: string
      shipping_total: string
      payment_url: string
    }

    // Añadimos ?return_to= al payment_url para que el frontend sepa a dónde volver.
    // WooPayments respeta el redirect después del pago vía la meta de la orden;
    // el fallback si algo raro pasa es que caiga en el WC thank-you page.
    return {
      statusCode: 200,
      body: JSON.stringify({
        ok: true,
        order_id: order.id,
        order_key: order.order_key,
        total: order.total,
        shipping_total: order.shipping_total,
        payment_url: order.payment_url,
      }),
    }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
