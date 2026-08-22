import type { Handler } from '@netlify/functions'

const WP_WAITLIST_URL = process.env.WP_WAITLIST_URL // e.g. https://highoctaneco.com/wp-json/hoc/v1/waitlist
const WAITLIST_SHARED_SECRET = process.env.WAITLIST_SHARED_SECRET
const EMAIL_RX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const handler: Handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) }
  }

  if (!WP_WAITLIST_URL || !WAITLIST_SHARED_SECRET) {
    return { statusCode: 500, body: JSON.stringify({ error: 'server_misconfigured' }) }
  }

  let payload: { email?: string; productName?: string; list?: string } = {}
  try {
    payload = event.body ? JSON.parse(event.body) : {}
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_json' }) }
  }

  const email = (payload.email || '').trim().toLowerCase()
  const productName = (payload.productName || '').trim().slice(0, 120)

  if (!EMAIL_RX.test(email)) {
    return { statusCode: 400, body: JSON.stringify({ error: 'invalid_email' }) }
  }

  try {
    const res = await fetch(WP_WAITLIST_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-HOC-Secret': WAITLIST_SHARED_SECRET,
      },
      body: JSON.stringify({ email, productName }),
    })

    const text = await res.text()
    if (!res.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: 'upstream_error', status: res.status, body: text.slice(0, 500) }),
      }
    }

    return { statusCode: 200, body: text }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
