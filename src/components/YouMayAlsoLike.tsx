import { Link } from 'react-router-dom'
import { Reveal, StarRule } from './ui'
import { coffees, merch, type CoffeeProduct, type MerchProduct } from '@/lib/catalog'
import { formatUSD } from '@/lib/cart'

type Rec =
  | { kind: 'coffee'; p: CoffeeProduct }
  | { kind: 'merch'; p: MerchProduct }

/**
 * Curated cross-category recommendations shown at the bottom of a product page.
 * - For each coffee, we suggest 1 complementary coffee + the kit + a hoodie/cap/tee.
 * - For each merch item, we suggest 1 other merch + 2 coffees.
 */
function pickRecs(currentSlug: string, category: 'coffee' | 'merch'): Rec[] {
  // Available merch = only items that are actually purchasable (not coming-soon).
  // If everything is coming-soon, we fall back to more coffees.
  const availableMerch = merch.filter((m) => !m.comingSoon)

  if (category === 'coffee') {
    const pair: Record<string, string> = {
      bourbon: 'premium-blend',
      castillo: 'premium-blend',
      gesha: 'signature-blend',
      'honey-process': 'signature-blend',
      'premium-blend': 'bourbon',
      'signature-blend': 'gesha',
    }
    const pairSlug = pair[currentSlug] ?? 'premium-blend'
    const pairCoffee = coffees.find((c) => c.slug === pairSlug) ?? coffees[0]

    // If merch is not available yet, suggest 2 other coffees instead
    if (availableMerch.length === 0) {
      const otherCoffees = coffees.filter((c) => c.slug !== currentSlug && c.slug !== pairSlug)
      const seed = currentSlug.charCodeAt(0)
      const c2 = otherCoffees[seed % otherCoffees.length]
      const c3 = otherCoffees[(seed + 3) % otherCoffees.length]
      return [
        { kind: 'coffee', p: pairCoffee },
        { kind: 'coffee', p: c2 },
        { kind: 'coffee', p: c3 },
      ]
    }

    // Otherwise: coffee pair + 2 available merch items
    const kit = availableMerch.find((m) => m.slug === 'coffee-masters-kit') ?? availableMerch[0]
    const others = availableMerch.filter((m) => m.slug !== kit.slug)
    const extra = others[currentSlug.charCodeAt(0) % Math.max(others.length, 1)] ?? kit
    return [
      { kind: 'coffee', p: pairCoffee },
      { kind: 'merch', p: kit },
      { kind: 'merch', p: extra },
    ]
  }

  // Merch page: 1 other available merch + 2 flagship coffees
  const otherMerch = availableMerch.find((m) => m.slug !== currentSlug)
  const premium = coffees.find((c) => c.slug === 'premium-blend')!
  const signature = coffees.find((c) => c.slug === 'signature-blend')!
  if (otherMerch) {
    return [
      { kind: 'merch', p: otherMerch },
      { kind: 'coffee', p: premium },
      { kind: 'coffee', p: signature },
    ]
  }
  // All merch coming-soon: recommend 3 coffees
  const bourbon = coffees.find((c) => c.slug === 'bourbon')!
  return [
    { kind: 'coffee', p: premium },
    { kind: 'coffee', p: signature },
    { kind: 'coffee', p: bourbon },
  ]
}

export default function YouMayAlsoLike({
  currentSlug,
  category,
}: {
  currentSlug: string
  category: 'coffee' | 'merch'
}) {
  const recs = pickRecs(currentSlug, category)

  return (
    <section className="mt-16 border-t-2 border-dashed border-ink/15 pt-12">
      <Reveal className="flex flex-col items-center text-center">
        <div className="font-mono text-[0.68rem] uppercase tracking-[0.24em] text-green">
          You may also like
        </div>
        <h2 className="font-display display-tight ink-rough misreg mt-3 text-[clamp(1.6rem,4vw,2.4rem)] uppercase text-ink">
          Pairs Well With
        </h2>
        <StarRule className="mt-4 w-full max-w-[220px] opacity-50" />
      </Reveal>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        {recs.map((rec, i) => {
          const isCoffee = rec.kind === 'coffee'
          const to = isCoffee ? `/coffee/${rec.p.slug}` : `/merch/${rec.p.slug}`
          const color = isCoffee ? (rec.p as CoffeeProduct).color : 'var(--color-ink)'
          const label = isCoffee ? (rec.p as CoffeeProduct).type : (rec.p as MerchProduct).category
          return (
            <Reveal key={`${rec.kind}-${rec.p.slug}-${i}`} delay={i * 0.05}>
              <Link
                to={to}
                className="group flex h-full flex-col items-center border-2 border-ink/10 bg-white-2 p-5 text-center transition-all hover:border-ink/40 hover:-translate-y-1"
              >
                <div className="flex h-[180px] w-full items-end justify-center">
                  <img
                    src={rec.p.img}
                    alt={rec.p.name}
                    loading="lazy"
                    decoding="async"
                    className={
                      isCoffee
                        ? 'max-h-full w-auto max-w-[130px] object-contain drop-shadow-[0_8px_10px_rgba(25,21,18,0.2)]'
                        : 'max-h-full w-full max-w-[180px] rounded-md object-cover'
                    }
                  />
                </div>
                <div
                  className="font-mono mt-4 text-[0.56rem] font-semibold uppercase tracking-[0.18em]"
                  style={{ color }}
                >
                  {label}
                </div>
                <h3
                  className="font-display ink-rough mt-1 text-base uppercase leading-tight"
                  style={{ color }}
                >
                  {rec.p.name}
                </h3>
                <div className="font-display mt-2 text-base text-ink">{formatUSD(rec.p.price)}</div>
                <span
                  className="font-mono mt-3 inline-flex items-center gap-1 rounded-sm px-3 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.14em] text-white-cool transition-transform group-hover:-translate-y-0.5"
                  style={{ background: color }}
                >
                  View →
                </span>
              </Link>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
