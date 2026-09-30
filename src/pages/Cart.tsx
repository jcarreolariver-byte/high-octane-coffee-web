import { Link } from 'react-router-dom'
import { Minus, Plus, Trash2, ArrowRight } from 'lucide-react'
import { Reveal, Banner, StarRule } from '@/components/ui'
import { formatUSD, useCart } from '@/lib/cart'

export default function Cart() {
  const { lines, subtotal, setQty, remove, count, hasHydrated } = useCart()
  const shipping = subtotal > 0 && subtotal < 50 ? 6.95 : 0
  const total = subtotal + shipping

  return (
    <main className="grain relative min-h-screen bg-white-cool pb-24 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-5xl">
        <Reveal className="flex flex-col items-center text-center">
          <Banner>Your Cart</Banner>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2rem,5vw,3.4rem)] uppercase text-ink">
            Ready to Fuel Up
          </h1>
          <StarRule className="mt-5 w-full max-w-xs" />
        </Reveal>

        {/* Skeleton mientras hidratamos desde localStorage — evita flash de "empty" */}
        {!hasHydrated && (
          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-[1.6fr_1fr]" aria-busy="true">
            <div className="space-y-4">
              {[0, 1].map((i) => (
                <div key={i} className="flex items-start gap-4 border-2 border-ink/10 bg-white-2 p-4">
                  <div className="h-24 w-20 shrink-0 animate-pulse bg-ink/10" />
                  <div className="min-w-0 flex-1 space-y-2 py-1">
                    <div className="h-4 w-2/3 animate-pulse bg-ink/10" />
                    <div className="h-3 w-1/3 animate-pulse bg-ink/10" />
                    <div className="mt-4 h-8 w-24 animate-pulse bg-ink/10" />
                  </div>
                  <div className="h-5 w-16 animate-pulse bg-ink/10" />
                </div>
              ))}
            </div>
            <aside>
              <div className="border-2 border-ink/10 bg-white-2 p-6">
                <div className="h-3 w-24 animate-pulse bg-ink/10" />
                <div className="mt-6 space-y-3">
                  <div className="h-3 w-full animate-pulse bg-ink/10" />
                  <div className="h-3 w-full animate-pulse bg-ink/10" />
                  <div className="h-3 w-2/3 animate-pulse bg-ink/10" />
                </div>
                <div className="mt-6 h-10 w-full animate-pulse bg-ink/10" />
              </div>
            </aside>
          </div>
        )}

        {hasHydrated && count === 0 && (
          <div className="mt-16 rounded-lg border-2 border-dashed border-ink/20 py-16 text-center">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-ink/50">Your cart is empty</p>
            <Link
              to="/coffee"
              className="font-mono mt-6 inline-flex items-center gap-2 bg-green px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white-cool transition-transform hover:-translate-y-0.5"
            >
              Shop Coffee <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {hasHydrated && count > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-[1.6fr_1fr]">
            {/* items */}
            <div className="space-y-4">
              {lines.map((l) => (
                <Reveal key={l.id}>
                  <div className="flex items-start gap-4 border-2 border-ink/15 bg-white-2 p-4">
                    <Link to={`/${l.category}/${l.productSlug}`} className="shrink-0">
                      <img
                        src={l.img}
                        alt={l.name}
                        className="h-24 w-20 object-contain drop-shadow-[0_4px_6px_rgba(25,21,18,0.2)]"
                      />
                    </Link>
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/${l.category}/${l.productSlug}`}
                        className="font-display ink-rough text-lg uppercase leading-tight text-ink hover:text-green"
                      >
                        {l.name}
                      </Link>
                      <div className="font-mono mt-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink/55">
                        {l.variant}
                      </div>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex items-center border-2 border-ink/15">
                          <button
                            onClick={() => setQty(l.id, l.qty - 1)}
                            className="grid h-8 w-8 place-items-center text-ink hover:bg-ink/5"
                            aria-label="Decrease"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <div className="font-display w-8 text-center">{l.qty}</div>
                          <button
                            onClick={() => setQty(l.id, l.qty + 1)}
                            className="grid h-8 w-8 place-items-center text-ink hover:bg-ink/5"
                            aria-label="Increase"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => remove(l.id)}
                          className="font-mono inline-flex items-center gap-1 text-[0.62rem] uppercase tracking-[0.14em] text-ink/50 transition-colors hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                          Remove
                        </button>
                      </div>
                    </div>
                    <div className="font-display shrink-0 text-right text-lg text-ink">
                      {formatUSD(l.unitPrice * l.qty)}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>

            {/* summary */}
            <Reveal delay={0.05}>
              <aside className="sticky top-24 h-fit border-2 border-ink/15 bg-white-2 p-6">
                <h2 className="font-display ink-rough text-xl uppercase text-ink">Order Summary</h2>
                <StarRule className="my-4 max-w-full opacity-40" />

                <div className="space-y-2 text-base">
                  <div className="flex justify-between">
                    <span className="text-ink/70">Subtotal</span>
                    <span className="font-display">{formatUSD(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-ink/70">Shipping</span>
                    <span className="font-display">
                      {subtotal >= 50 ? 'Free' : formatUSD(shipping)}
                    </span>
                  </div>
                  <div className="border-t-2 border-dashed border-ink/15 pt-3">
                    <div className="flex items-baseline justify-between">
                      <span className="font-mono text-[0.78rem] uppercase tracking-[0.16em]">Total</span>
                      <span className="font-display text-2xl text-green">{formatUSD(total)}</span>
                    </div>
                  </div>
                </div>

                {subtotal < 50 && (
                  <p className="font-mono mt-3 text-[0.62rem] uppercase tracking-[0.12em] text-ink/50">
                    Add {formatUSD(50 - subtotal)} for free shipping
                  </p>
                )}

                <Link
                  to="/checkout"
                  className="font-mono mt-6 inline-flex w-full items-center justify-center gap-2 bg-green px-6 py-4 text-[0.78rem] font-bold uppercase tracking-[0.16em] text-white-cool transition-transform hover:-translate-y-0.5"
                >
                  Proceed to Checkout <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="font-mono mt-4 text-center text-[0.6rem] uppercase tracking-[0.14em] text-ink/45">
                  Apple Pay · Google Pay · Card
                </div>
              </aside>
            </Reveal>
          </div>
        )}
      </div>
    </main>
  )
}
