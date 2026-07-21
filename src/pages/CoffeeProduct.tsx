import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Minus, Plus } from 'lucide-react'
import { Reveal, Banner, Note, StarRule } from '@/components/ui'
import ProductSwitcher from '@/components/ProductSwitcher'
import YouMayAlsoLike from '@/components/YouMayAlsoLike'
import { coffees, grindOptions, prepOptions, type Grind, type Prep } from '@/lib/catalog'
import { formatUSD, useCart } from '@/lib/cart'

export default function CoffeeProduct() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { add } = useCart()

  const product = useMemo(() => coffees.find((c) => c.slug === slug), [slug])
  const [grind, setGrind] = useState<Grind>('whole-bean')
  const [prep, setPrep] = useState<Prep>('pour-over')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  if (!product) {
    return (
      <main className="grid min-h-screen place-items-center bg-white-cool py-24 text-ink">
        <div className="text-center">
          <p className="font-mono uppercase tracking-widest text-ink/50">Coffee not found</p>
          <Link to="/coffee" className="mt-4 inline-block font-display text-green underline">
            Back to shop
          </Link>
        </div>
      </main>
    )
  }

  const variantLabel = grind === 'ground' ? `Ground · ${prepOptions.find((p) => p.value === prep)?.label}` : 'Whole Bean'
  const lineId = `coffee:${product.slug}:${grind}${grind === 'ground' ? `:${prep}` : ''}`

  function handleAdd() {
    if (!product) return
    add({
      id: lineId,
      productSlug: product.slug,
      category: 'coffee',
      name: product.name,
      variant: variantLabel,
      img: product.img,
      unitPrice: product.price,
    }, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 1600)
  }

  return (
    <main className="grain relative min-h-screen bg-white-cool pb-20 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-6xl">
        <button
          onClick={() => navigate(-1)}
          className="font-mono mb-6 inline-flex items-center gap-1 text-[0.7rem] uppercase tracking-[0.18em] text-ink/60 transition-colors hover:text-green"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Back
        </button>

        <ProductSwitcher
          items={coffees.map((c) => ({ slug: c.slug, name: c.name, color: c.color }))}
          activeSlug={product.slug}
          baseRoute="/coffee"
          label="Our Coffees"
        />

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
          {/* left: bag image */}
          <Reveal>
            <div className="flex items-center justify-center py-6">
              <img
                src={product.img}
                alt={product.name}
                className="max-h-[540px] w-auto object-contain drop-shadow-[0_18px_28px_rgba(25,21,18,0.22)]"
              />
            </div>
          </Reveal>

          {/* right: product info + selectors */}
          <div>
            <Reveal>
              <Banner color={product.color}>{product.type}</Banner>
            </Reveal>
            <Reveal delay={0.05}>
              <h1
                className="font-display display-tight ink-rough misreg mt-4 text-[clamp(2.4rem,5.5vw,4rem)] uppercase leading-none"
                style={{ color: product.color }}
              >
                {product.name}
              </h1>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="font-mono mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.7rem] uppercase tracking-[0.16em] text-ink/60">
                <span>Colombia</span>
                <span>·</span>
                <span>{product.process}</span>
                <span>·</span>
                <span>{product.altitude}</span>
                <span>·</span>
                <span>{product.roast} Roast</span>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-6 text-base leading-relaxed text-ink/75">{product.long}</p>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="mt-5">
                <div className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-ink/50">Tasting Notes</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {product.notes.map((n) => (
                    <Note key={n}>{n}</Note>
                  ))}
                </div>
              </div>
            </Reveal>

            <StarRule className="my-8 max-w-full opacity-40" />

            {/* selectors */}
            <Reveal delay={0.18}>
              <div className="space-y-5">
                {/* grind */}
                <div>
                  <label className="font-mono block text-[0.68rem] uppercase tracking-[0.2em] text-ink/60">
                    How would you like your coffee?
                  </label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {grindOptions.map((g) => {
                      const active = grind === g.value
                      return (
                        <button
                          key={g.value}
                          onClick={() => setGrind(g.value)}
                          className={`font-mono border-2 px-3 py-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] transition ${
                            active
                              ? 'border-ink bg-ink text-white-cool'
                              : 'border-ink/20 text-ink hover:border-ink/50'
                          }`}
                        >
                          {g.label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* preparation — only if ground */}
                {grind === 'ground' && (
                  <div>
                    <label className="font-mono block text-[0.68rem] uppercase tracking-[0.2em] text-ink/60">
                      Any specific preparation?
                    </label>
                    <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                      {prepOptions.map((p) => {
                        const active = prep === p.value
                        return (
                          <button
                            key={p.value}
                            onClick={() => setPrep(p.value)}
                            className={`font-mono border-2 px-2 py-2 text-[0.68rem] font-semibold uppercase tracking-[0.1em] transition ${
                              active
                                ? 'border-ink bg-ink text-white-cool'
                                : 'border-ink/20 text-ink hover:border-ink/50'
                            }`}
                          >
                            {p.label}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* qty + add to cart */}
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <div className="flex items-center border-2 border-ink/20">
                    <button
                      onClick={() => setQty((q) => Math.max(1, q - 1))}
                      className="grid h-11 w-11 place-items-center text-ink transition hover:bg-ink/5"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <div className="font-display flex h-11 w-14 items-center justify-center text-lg">{qty}</div>
                    <button
                      onClick={() => setQty((q) => q + 1)}
                      className="grid h-11 w-11 place-items-center text-ink transition hover:bg-ink/5"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={handleAdd}
                    className="font-mono flex-1 min-w-[180px] px-6 py-3 text-[0.78rem] font-bold uppercase tracking-[0.18em] text-white-cool transition-transform hover:-translate-y-0.5"
                    style={{ background: product.color }}
                  >
                    {added ? '✓ Added to Cart' : `Add to Cart · ${formatUSD(product.price * qty)}`}
                  </button>
                </div>

                <p className="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-ink/40">
                  12 oz / 340 g bag · Roasted to order in Monroe, NC
                </p>
              </div>
            </Reveal>

            {/* origin story */}
            <Reveal delay={0.22}>
              <div className="mt-12 border-t-2 border-dashed border-ink/15 pt-8">
                <div className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-green">
                  From the origin
                </div>
                <p className="mt-3 text-ink/70">{product.story}</p>
              </div>
            </Reveal>
          </div>
        </div>

        <YouMayAlsoLike currentSlug={product.slug} category="coffee" />
      </div>
    </main>
  )
}
