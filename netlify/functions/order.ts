import type { Handler } from '@netlify/functions'

/**
 * GET /api/order/:id?key=wc_order_xxx
 *
 * Proxy al endpoint del plugin. Mismo motivo que create-order: WC v3 REST
 * está bloqueado desde Netlify → IONOS, así que pasamos por el plugin
 * autenticado con el shared secret.
 */

export const handler: Handler = async (event) => {
  const { WP_WAITLIST_URL, WAITLIST_SHARED_SECRET } = process.env
  if (!WP_WAITLIST_URL || !WAITLIST_SHARED_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: 'server_misconfigured' }) }
  }
  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) }
  }

  const idMatch = (event.path || '').match(/\/order\/(\d+)/)
  if (!idMatch) return { statusCode: 400, body: JSON.stringify({ error: 'missing_id' }) }
  const id = idMatch[1]
  const key = (event.queryStringParameters?.key || '').trim()
  if (!key || !key.startsWith('wc_order_')) {
    return { statusCode: 400, body: JSON.stringify({ error: 'missing_key' }) }
  }

  const pluginBase = WP_WAITLIST_URL.replace(/\/waitlist\/?$/, '')
  const url = `${pluginBase}/order/${id}?key=${encodeURIComponent(key)}`

  try {
    const res = await fetch(url, {
      headers: { 'X-HOC-Secret': WAITLIST_SHARED_SECRET, Accept: 'application/json' },
    })
    const text = await res.text()
    if (!res.ok) {
      return { statusCode: res.status, body: text }
    }
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: text }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
