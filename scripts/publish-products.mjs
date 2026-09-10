#!/usr/bin/env node
/**
 * Publishes all products (draft → publish) in one shot.
 * DRY RUN by default. Pass --live to actually flip.
 *
 * Auth: uses the WP application password from ../scratchpad/hoc-wp.env,
 * because WooCommerce REST accepts Basic Auth with WP app passwords.
 *
 * Run BEFORE DNS swap on launch day. After running, catalog.ts should be
 * re-synced (npm run sync:catalog) so `status: publish` is reflected.
 */
import { readFileSync, existsSync } from 'node:fs'

function loadEnv() {
  const home = process.env.HOME || ''
  const candidates = [
    `/private/tmp/claude-501/-Users-juliocesararreolarivera-pruebas/b409f43c-fa37-4c3f-af4b-34addfb4934c/scratchpad/hoc-wp.env`,
    `${process.env.HOME}/pruebas/scratchpad/hoc-wp.env`,
    `${home}/.hoc-wp.env`,
  ]
  for (const p of candidates) {
    if (!existsSync(p)) continue
    for (const line of readFileSync(p, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z_]+)=(.*)$/)
      if (m) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
    }
    console.log(`✓ Loaded env from ${p}`)
    return
  }
  console.error('✗ hoc-wp.env not found in any candidate path')
  process.exit(1)
}
loadEnv()

const { WP_URL, WP_USER, WP_APP_PASSWORD } = process.env
if (!WP_URL || !WP_USER || !WP_APP_PASSWORD) {
  console.error('✗ Missing WP_URL / WP_USER / WP_APP_PASSWORD')
  process.exit(1)
}

const LIVE = process.argv.includes('--live')
const AUTH = 'Basic ' + Buffer.from(`${WP_USER}:${WP_APP_PASSWORD}`).toString('base64')

async function fetchDrafts() {
  const url = `${WP_URL}/wp-json/wc/v3/products?status=draft&per_page=100`
  const r = await fetch(url, { headers: { Authorization: AUTH } })
  if (!r.ok) throw new Error(`Fetch drafts ${r.status}: ${await r.text()}`)
  return r.json()
}

async function publishOne(id) {
  const r = await fetch(`${WP_URL}/wp-json/wc/v3/products/${id}`, {
    method: 'PUT',
    headers: { Authorization: AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'publish' }),
  })
  if (!r.ok) throw new Error(`Publish ${id}: ${r.status} ${await r.text()}`)
  return r.json()
}

const drafts = await fetchDrafts()
console.log(`\n${drafts.length} products currently in draft:\n`)
for (const p of drafts) {
  console.log(`  · id=${p.id.toString().padStart(4)}  ${p.name}  (slug: ${p.slug})`)
}

if (!LIVE) {
  console.log(`\n[DRY RUN] Pass --live to publish all ${drafts.length}.`)
  process.exit(0)
}

console.log(`\n→ Publishing ${drafts.length} products…`)
for (const p of drafts) {
  const updated = await publishOne(p.id)
  console.log(`  ✓ ${updated.id} → ${updated.status}`)
}
console.log('\n✓ Done. Now run: npm run sync:catalog && git commit -am "catalog: publish" && git push')
