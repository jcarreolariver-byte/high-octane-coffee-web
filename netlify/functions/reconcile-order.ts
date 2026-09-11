import type { Handler } from '@netlify/functions'

/**
 * Belt-and-suspenders: después de que Stripe.js confirma el pago del lado
 * cliente, el frontend llama esta función para forzar que WP marque la orden
 * como processing/complete. Complementa el webhook async de Stripe: si el
 * webhook llega antes, no pasa nada (idempotente); si el webhook falla o
 * llega tarde, esta ruta reconcilia igual.
 */
export const handler: Handler = async (event) => {
  const { WP_WAITLIST_URL, WAITLIST_SHARED_SECRET } = process.env
  if (!WP_WAITLIST_URL || !WAITLIST_SHARED_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: 'server_misconfigured' }) }
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) }
  }
  const parts = event.path.split('/').filter(Boolean)
  const orderId = parts[parts.length - 1]
  if (!/^\d+$/.test(orderId)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'bad_order_id' }) }
  }
  const pluginBase = WP_WAITLIST_URL.replace(/\/waitlist\/?$/, '')
  try {
    const res = await fetch(`${pluginBase}/reconcile-order/${orderId}`, {
      method: 'POST',
      headers: {
        'X-HOC-Secret': WAITLIST_SHARED_SECRET,
        'Content-Type': 'application/json',
      },
    })
    const body = await res.text()
    return {
      statusCode: res.ok ? 200 : 502,
      headers: { 'Content-Type': 'application/json' },
      body,
    }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
