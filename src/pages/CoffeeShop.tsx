import { Link } from 'react-router-dom'
import { Reveal, Banner, StarRule } from '@/components/ui'
import QuickAddButton from '@/components/QuickAddButton'
import { coffees } from '@/lib/catalog'
import { formatUSD } from '@/lib/cart'

export default function CoffeeShop() {
  return (
    <main className="grain relative min-h-screen bg-white-cool py-24 text-ink md:py-28">
      <div className="relative mx-auto w-[92vw] max-w-6xl">
        <Reveal className="mb-10 flex flex-col items-center text-center">
          <Banner>Coffee Shop</Banner>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.4rem,6vw,4.4rem)] uppercase text-green">
            Take Home the Fuel
          </h1>
          <p className="font-script mt-1 text-[clamp(1.1rem,2.5vw,1.6rem)] text-ink/70">
            Six signature coffees, roasted fresh in Monroe
          </p>
          <StarRule className="mt-5 w-full max-w-xs" />
        </Reveal>

        <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-3">
          {coffees.map((c) => (
            <Reveal key={c.slug}>
              <Link
                to={`/coffee/${c.slug}`}
                className="group relative flex h-full flex-col items-center text-center focus:outline-none"
              >
                <QuickAddButton product={c} />
                <div className="flex h-[clamp(240px,28vw,320px)] w-full items-end justify-center">
                  <img
                    src={c.img}
                    alt={c.name}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full w-auto max-w-[220px] object-contain drop-shadow-[0_10px_14px_rgba(25,21,18,0.22)] transition-transform duration-500 ease-out group-hover:-translate-y-2"
                  />
                </div>
                <div
                  className="font-mono mt-4 text-[0.58rem] font-semibold uppercase tracking-[0.18em]"
                  style={{ color: c.color }}
                >
                  {c.type}
                </div>
                <h3 className="font-display ink-rough mt-1 text-xl uppercase leading-none" style={{ color: c.color }}>
                  {c.name}
                </h3>
                <p className="mt-2 min-h-[2.6rem] max-w-[230px] text-[0.82rem] leading-snug text-ink/60">
                  {c.short}
                </p>
                <div className="font-display mt-3 text-lg text-ink">{formatUSD(c.price)}</div>
                <span
                  className="font-mono mt-3 inline-flex items-center gap-2 rounded-sm px-4 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-white-cool transition-transform group-hover:-translate-y-0.5"
                  style={{ background: c.color }}
                >
                  Select Options
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  )
}
