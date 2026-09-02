// Pure transformation: WooCommerce product JSON → our CoffeeProduct / MerchProduct shape.
// Shared by scripts/sync-catalog.mjs and netlify/functions/products.ts (via re-import).

import { COFFEE_STORIES } from './coffee-stories.mjs'

export const BRAND_GREEN = '#1E4E2E'

// Local branded assets take priority — WC images are a fallback.
const LOCAL_IMG = {
  bourbon: '/img/bags/bourbon.webp',
  gesha: '/img/bags/gesha.webp',
  'honey-process': '/img/bags/honey.webp',
  castillo: '/img/bags/castillo.webp',
  'premium-blend': '/img/bags/fuel.webp',
  'signature-blend': '/img/bags/turbo.webp',
  'coffee-masters-kit': '/img/kit.webp',
  hoodie: '/img/hoodies.webp',
  cap: '/img/caps.webp',
  tee: '/img/tees.webp',
}

// Merch category → 'Gift Set' | 'Apparel' | 'Accessories'
const MERCH_CATEGORY = {
  'coffee-masters-kit': 'Gift Set',
  hoodie: 'Apparel',
  cap: 'Apparel',
  tee: 'Apparel',
}

// Sizes/colors for merch — WC doesn't have these attributes yet, keep local.
const MERCH_VARIANTS = {
  hoodie: {
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Racing Green', hex: '#1E4E2E' },
      { name: 'Heather Grey', hex: '#9AA0A6' },
      { name: 'Cream', hex: '#F4EFE2' },
    ],
  },
  cap: {
    colors: [
      { name: 'Green / White', hex: '#1E4E2E' },
      { name: 'Black / Grey', hex: '#191512' },
      { name: 'Cream / Tan', hex: '#EDE6D5' },
    ],
  },
  tee: {
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Cream', hex: '#F4EFE2' },
      { name: 'Racing Green', hex: '#1E4E2E' },
      { name: 'Black', hex: '#191512' },
    ],
  },
}

function stripHtml(html) {
  if (!html) return ''
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#8217;/g, '’')
    .replace(/&#8212;/g, '—')
    .replace(/&#8230;/g, '…')
    .replace(/\s+/g, ' ')
    .trim()
}

function attr(wc, name) {
  const a = (wc.attributes || []).find((x) => x.name === name)
  if (!a) return undefined
  return { options: a.options || [] }
}

function isCoffee(wc) {
  return (wc.categories || []).some((c) => c.slug === 'coffee')
}

function isMerch(wc) {
  return (wc.categories || []).some((c) => c.slug === 'merch')
}

function coffeeType(wc) {
  const cats = (wc.categories || []).map((c) => c.slug)
  if (cats.includes('blends')) return 'Signature Blend'
  return 'Single Origin'
}

export function toCoffee(wc) {
  const slug = wc.slug
  const roastAttr = attr(wc, 'Roast')
  const processAttr = attr(wc, 'Process')
  const altAttr = attr(wc, 'Altitude')
  const notesAttr = attr(wc, 'Tasting Notes')

  const short = stripHtml(wc.short_description) || 'A carefully sourced Colombian coffee.'
  const long = stripHtml(wc.description).split(/Roast:|Process:|Altitude:|Tasting Notes:/)[0].trim() || short

  return {
    slug,
    name: wc.name,
    type: coffeeType(wc),
    color: BRAND_GREEN,
    img: LOCAL_IMG[slug] || wc.images?.[0]?.src || '/img/bags/bourbon.webp',
    process: processAttr?.options[0] || 'Washed',
    altitude: altAttr?.options[0] || '',
    roast: roastAttr?.options[0] || 'Medium',
    notes: notesAttr?.options || [],
    short,
    long,
    story: COFFEE_STORIES[slug] || long, // brand narrative stays in code (see coffee-stories.mjs)
    price: parseFloat(wc.regular_price || wc.price || '0'),
  }
}

export function toMerch(wc) {
  const slug = wc.slug
  const variants = MERCH_VARIANTS[slug] || {}
  return {
    slug,
    name: wc.name,
    category: MERCH_CATEGORY[slug] || 'Accessories',
    img: LOCAL_IMG[slug] || wc.images?.[0]?.src || '/img/hoodies.png',
    short: stripHtml(wc.short_description) || '',
    long: stripHtml(wc.description) || '',
    price: parseFloat(wc.regular_price || wc.price || '0'),
    comingSoon: wc.status !== 'publish',
    ...(variants.sizes && { sizes: variants.sizes }),
    ...(variants.colors && { colors: variants.colors }),
  }
}

/**
 * Partition a WC product list into { coffees, merch }, respecting our own
 * ordering (Bourbon → Gesha → Honey → Castillo → Fuel → Turbo, kit → hoodie → cap → tee).
 */
const COFFEE_ORDER = ['bourbon', 'gesha', 'honey-process', 'castillo', 'premium-blend', 'signature-blend']
const MERCH_ORDER = ['coffee-masters-kit', 'hoodie', 'cap', 'tee']

export function partition(wcProducts) {
  const coffees = wcProducts.filter(isCoffee).map(toCoffee)
  const merch = wcProducts.filter(isMerch).map(toMerch)
  coffees.sort((a, b) => (COFFEE_ORDER.indexOf(a.slug) + 999) - (COFFEE_ORDER.indexOf(b.slug) + 999))
  merch.sort((a, b) => (MERCH_ORDER.indexOf(a.slug) + 999) - (MERCH_ORDER.indexOf(b.slug) + 999))
  return { coffees, merch }
}
