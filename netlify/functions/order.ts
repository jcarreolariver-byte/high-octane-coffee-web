import type { Handler } from '@netlify/functions'

/**
 * GET /api/order/:id?key=wc_order_xxx
 *
 * Devuelve un subset seguro de la orden para la página de confirmación
 * (`/order/success/:id`). Requiere el `order_key` como token — así un
 * atacante no puede iterar IDs para leer órdenes ajenas.
 */

export const handler: Handler = async (event) => {
  const { WC_URL, WC_KEY, WC_SECRET } = process.env
  if (!WC_URL || !WC_KEY || !WC_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: 'server_misconfigured' }) }
  }
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) }
  }

  // path viene como /.netlify/functions/order/123
  const idMatch = (event.path || '').match(/\/order\/(\d+)/)
  if (!idMatch) {
    return { statusCode: 400, body: JSON.stringify({ error: 'missing_id' }) }
  }
  const id = idMatch[1]
  const key = (event.queryStringParameters?.key || '').trim()
  if (!key || !key.startsWith('wc_order_')) {
    return { statusCode: 400, body: JSON.stringify({ error: 'missing_key' }) }
  }

  try {
    const res = await fetch(`${WC_URL}/wp-json/wc/v3/orders/${id}`, {
      headers: {
        Authorization: 'Basic ' + Buffer.from(`${WC_KEY}:${WC_SECRET}`).toString('base64'),
        Accept: 'application/json',
        'User-Agent': 'HighOctaneCheckout/1.0 (+netlify-function)',
      },
    })
    if (!res.ok) {
      return { statusCode: 404, body: JSON.stringify({ error: 'order_not_found' }) }
    }
    const order = await res.json()

    // Verificación del key — protege contra enumeration.
    if (order.order_key !== key) {
      return { statusCode: 403, body: JSON.stringify({ error: 'forbidden' }) }
    }

    return {
      statusCode: 200,
      body: JSON.stringify({
        id: order.id,
        status: order.status,
        total: order.total,
        shipping_total: order.shipping_total,
        currency: order.currency,
        billing_email: order.billing?.email,
        billing_name: `${order.billing?.first_name ?? ''} ${order.billing?.last_name ?? ''}`.trim(),
        line_items: (order.line_items || []).map((li: any) => ({
          name: li.name,
          quantity: li.quantity,
          total: li.total,
        })),
      }),
    }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
