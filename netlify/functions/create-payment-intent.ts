import type { Handler } from '@netlify/functions'

/**
 * POST /api/create-payment-intent  {order_id, order_key}
 *
 * Proxy al plugin. El plugin usa la PHP API de WooPayments para crear un
 * PaymentIntent en Stripe y devuelve el client_secret. El frontend lo usa
 * con Stripe.js para confirmar el pago inline (sin salir del sitio).
 */
export const handler: Handler = async (event) => {
  const { WP_WAITLIST_URL, WAITLIST_SHARED_SECRET } = process.env
  if (!WP_WAITLIST_URL || !WAITLIST_SHARED_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: 'server_misconfigured' }) }
  }
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) }
  }

  const pluginBase = WP_WAITLIST_URL.replace(/\/waitlist\/?$/, '')

  try {
    const res = await fetch(`${pluginBase}/create-payment-intent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-HOC-Secret': WAITLIST_SHARED_SECRET,
      },
      body: event.body || '{}',
    })
    return {
      statusCode: res.status,
      headers: { 'Content-Type': 'application/json' },
      body: await res.text(),
    }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
