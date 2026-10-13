#!/usr/bin/env node
/**
 * Convierte PNG grandes a WebP con quality alto. Deja el PNG original
 * intacto (para fallback en <picture>). Corre local o en Netlify build.
 * Idempotente — omite conversiones ya hechas si el .webp es más nuevo.
 *
 * En Netlify (NETLIFY=true) basta con que el .webp exista: el clon es
 * nuevo, las fechas no dicen nada y sin esto recodificaba todo en cada
 * build (minutos de build = créditos). Los .webp van commiteados.
 * Si cambias un PNG, corre `npm run build` (o este script) en local antes
 * de commitear; `--force` regenera todos.
 */
import { readdirSync, statSync, existsSync } from 'node:fs'
import { resolve, extname, basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = resolve(fileURLToPath(import.meta.url), '..')
const PUBLIC_IMG = resolve(__dirname, '../public/img')
const ON_NETLIFY = process.env.NETLIFY === 'true'
const FORCE = process.argv.includes('--force')

// Directorios a optimizar (y su config)
const TARGETS = [
  { dir: 'bags',       maxWidth: 800,  quality: 85 }, // grids de café
  { dir: 'bags-hero',  maxWidth: 1200, quality: 88 }, // hero animations
  { dir: 'journey',    maxWidth: 1400, quality: 82 }, // journey scroll
  { dir: 'menu',       maxWidth: 900,  quality: 80 }, // menu section thumbnails
  { dir: '',           maxWidth: 1600, quality: 82, only: [
    'logo.png','hero-mountains.png','coffee-bag.png','beans-texture.png',
    'espresso-pour.png','origin-cherries.png','farmers.jpg','kit.png',
    'hoodies.png','caps.png','tees.png',
    'cafe-acai.jpg','cafe-pastries.jpg','cafe-sundae.jpg','cafe-waffle.jpg',
    'cafe1.jpg','latte.jpg','pourover.jpg',
  ] },
]

let totalSaved = 0
let totalConverted = 0

for (const t of TARGETS) {
  const dir = t.dir ? join(PUBLIC_IMG, t.dir) : PUBLIC_IMG
  if (!existsSync(dir)) continue

  const files = readdirSync(dir).filter((f) => {
    const ext = extname(f).toLowerCase()
    if (!['.png', '.jpg', '.jpeg'].includes(ext)) return false
    if (t.only && !t.only.includes(f)) return false
    return true
  })

  for (const f of files) {
    const inPath = join(dir, f)
    const outName = basename(f, extname(f)) + '.webp'
    const outPath = join(dir, outName)

    // Skip si el WebP existe (en Netlify) o es más nuevo que el source (local)
    if (!FORCE && existsSync(outPath)) {
      if (ON_NETLIFY) continue
      const inStat = statSync(inPath)
      const outStat = statSync(outPath)
      if (outStat.mtimeMs > inStat.mtimeMs) continue
    }

    const inSize = statSync(inPath).size
    await sharp(inPath)
      .resize(t.maxWidth, undefined, { withoutEnlargement: true })
      .webp({ quality: t.quality, effort: 5 })
      .toFile(outPath)
    const outSize = statSync(outPath).size

    const saved = inSize - outSize
    totalSaved += saved
    totalConverted++
    console.log(
      `  ${(t.dir || '.').padEnd(12)} ${f.padEnd(30)}  ${(inSize / 1024).toFixed(0).padStart(5)}KB → ${(outSize / 1024).toFixed(0).padStart(5)}KB   (-${Math.round((saved / inSize) * 100)}%)`,
    )
  }
}

console.log(`\n✓ Converted ${totalConverted} images  ·  saved ${(totalSaved / 1024 / 1024).toFixed(1)}MB total`)
