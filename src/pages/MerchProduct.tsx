import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Minus, Plus } from 'lucide-react'
import { Reveal, Banner, StarRule } from '@/components/ui'
import ProductSwitcher from '@/components/ProductSwitcher'
import YouMayAlsoLike from '@/components/YouMayAlsoLike'
import WaitlistForm from '@/components/WaitlistForm'
import { merch } from '@/lib/catalog'
import { formatUSD, useCart } from '@/lib/cart'

export default function MerchProduct() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { add } = useCart()

  const product = useMemo(() => merch.find((m) => m.slug === slug), [slug])
  const [size, setSize] = useState<string>(product?.sizes?.[1] ?? '')
  const [color, setColor] = useState<string>(product?.colors?.[0]?.name ?? '')
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  if (!product) {
    return (
      <main className="grid min-h-screen place-items-center bg-white-cool py-24 text-ink">
        <div className="text-center">
          <p className="font-mono uppercase tracking-widest text-ink/50">Item not found</p>
          <Link to="/merch" className="mt-4 inline-block font-display text-green underline">
            Back to shop
          </Link>
        </div>
      </main>
    )
  }

  const variantBits = [size, color].filter(Boolean).join(' · ') || 'One size'
  const lineId = `merch:${product.slug}:${size || 'os'}:${color || 'std'}`

  function handleAdd() {
    if (!product) return
    if (product.sizes && !size) return
    if (product.colors && !color) return
    add({
      id: lineId,
      productSlug: product.slug,
      category: 'merch',
      name: product.name,
      variant: variantBits,
      options: {
        ...(size ? { size } : {}),
        ...(color ? { color } : {}),
      },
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
          items={merch.map((m) => ({ slug: m.slug, name: m.name }))}
          activeSlug={product.slug}
          baseRoute="/merch"
          label="The Garage"
        />

        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
          <Reveal>
            <div className="relative overflow-hidden rounded-lg border-2 border-ink/15 bg-ink/5">
              <img
                src={product.img}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              {product.comingSoon && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="font-display ink-rough rotate-[-6deg] border-2 border-green bg-white-cool/95 px-6 py-3 text-2xl uppercase tracking-[0.16em] text-green shadow-[0_10px_0_-3px_rgba(30,78,46,0.35)]">
                    Coming Soon
                  </span>
                </div>
              )}
            </div>
          </Reveal>

          <div>
            <Reveal>
              <Banner>{product.category}</Banner>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="font-display display-tight ink-rough misreg mt-4 text-[clamp(2.4rem,5.5vw,4rem)] uppercase leading-none text-ink">
                {product.name}
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 text-base leading-relaxed text-ink/75">{product.long}</p>
            </Reveal>
            <Reveal delay={0.14}>
              <div className="font-display mt-6 text-2xl text-green">
                {product.comingSoon ? (
                  <span className="font-mono text-lg uppercase tracking-[0.2em] text-ink/50">
                    Coming Soon
                  </span>
                ) : (
                  formatUSD(product.price)
                )}
              </div>
            </Reveal>

            <StarRule className="my-8 max-w-full opacity-40" />

            {product.comingSoon ? (
              <Reveal delay={0.18}>
                <WaitlistForm productName={product.name} />
              </Reveal>
            ) : (
            <Reveal delay={0.18}>
              <div className="space-y-5">
                {product.sizes && (
                  <div>
                    <label className="font-mono block text-[0.68rem] uppercase tracking-[0.2em] text-ink/60">Size</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.sizes.map((s) => {
                        const active = s === size
                        return (
                          <button
                            key={s}
                            onClick={() => setSize(s)}
                            className={`font-mono min-w-[54px] border-2 px-3 py-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] transition ${
                              active
                                ? 'border-ink bg-ink text-white-cool'
                                : 'border-ink/20 text-ink hover:border-ink/50'
                            }`}
                          >
                            {s}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

                {product.colors && (
                  <div>
                    <label className="font-mono block text-[0.68rem] uppercase tracking-[0.2em] text-ink/60">Color</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {product.colors.map((c) => {
                        const active = c.name === color
                        return (
                          <button
                            key={c.name}
                            onClick={() => setColor(c.name)}
                            className={`font-mono flex items-center gap-2 border-2 py-2 pl-2 pr-3 text-[0.7rem] font-semibold uppercase tracking-[0.14em] transition ${
                              active
                                ? 'border-ink bg-ink text-white-cool'
                                : 'border-ink/20 text-ink hover:border-ink/50'
                            }`}
                          >
                            <span
                              className="h-4 w-4 rounded-full border border-ink/25"
                              style={{ background: c.hex }}
                            />
                            {c.name}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}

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
                    className="font-mono flex-1 min-w-[180px] bg-green px-6 py-3 text-[0.78rem] font-bold uppercase tracking-[0.18em] text-white-cool transition-transform hover:-translate-y-0.5"
                  >
                    {added ? '✓ Added to Cart' : `Add to Cart · ${formatUSD(product.price * qty)}`}
                  </button>
                </div>
              </div>
            </Reveal>
            )}
          </div>
        </div>

        <YouMayAlsoLike currentSlug={product.slug} category="merch" />
      </div>
    </main>
  )
}
