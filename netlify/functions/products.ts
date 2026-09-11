import type { Handler } from '@netlify/functions'

/**
 * Runtime proxy to WooCommerce products (v3, authenticated).
 *
 * Used by the frontend when it needs LIVE data (stock, pricing, availability)
 * — e.g. cart validation and checkout in Fase 3. For plain catalog display
 * we ship a static catalog.ts generated at build time via sync-catalog.mjs,
 * because rendering 6 coffees doesn't justify a 200-500ms round-trip on every
 * page load.
 *
 * Requires env: WC_URL + WP_USER + WP_APP_PASSWORD (server-side only —
 * never shipped to the browser). Uses WP application password Basic Auth
 * against wc/v3, which works exactly the same as WC consumer keys but
 * with credentials we already need for the checkout functions. Because
 * we auth server-side, drafts are returned too.
 *
 * Cached for CACHE_SECONDS in memory across warm invocations, so a burst of
 * checkout traffic doesn't hammer WordPress.
 */

const CACHE_SECONDS = 600
let cache: { at: number; body: string } | null = null

export const handler: Handler = async (event) => {
  const { WC_URL, WP_USER, WP_APP_PASSWORD } = process.env
  if (!WC_URL || !WP_USER || !WP_APP_PASSWORD) {
    return { statusCode: 500, body: JSON.stringify({ error: 'server_misconfigured' }) }
  }

  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: JSON.stringify({ error: 'method_not_allowed' }) }
  }

  const now = Date.now()
  if (cache && now - cache.at < CACHE_SECONDS * 1000) {
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'X-Cache': 'HIT',
        'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600',
      },
      body: cache.body,
    }
  }

  const auth = 'Basic ' + Buffer.from(`${WP_USER}:${WP_APP_PASSWORD}`).toString('base64')
  const qs = new URLSearchParams({ per_page: '100', status: 'any' })

  try {
    const res = await fetch(`${WC_URL}/wp-json/wc/v3/products?${qs}`, {
      headers: { Authorization: auth },
    })
    if (!res.ok) {
      return {
        statusCode: 502,
        body: JSON.stringify({ error: 'upstream_error', status: res.status }),
      }
    }
    const products = await res.json()

    // Only fields the client can safely see — no meta_data / stock managed keys / etc.
    const safe = (Array.isArray(products) ? products : []).map((p: any) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      status: p.status,
      catalog_visibility: p.catalog_visibility,
      price: p.price,
      regular_price: p.regular_price,
      sale_price: p.sale_price,
      stock_status: p.stock_status,
      stock_quantity: p.stock_quantity,
      categories: (p.categories || []).map((c: any) => ({ id: c.id, slug: c.slug, name: c.name })),
      images: (p.images || []).map((i: any) => ({ src: i.src, alt: i.alt })),
      attributes: (p.attributes || []).map((a: any) => ({ name: a.name, options: a.options })),
      short_description: p.short_description,
      description: p.description,
    }))

    const body = JSON.stringify({ products: safe, count: safe.length })
    cache = { at: now, body }

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
        'X-Cache': 'MISS',
        'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600',
      },
      body,
    }
  } catch (err) {
    return {
      statusCode: 502,
      body: JSON.stringify({ error: 'upstream_unreachable', message: (err as Error).message }),
    }
  }
}
