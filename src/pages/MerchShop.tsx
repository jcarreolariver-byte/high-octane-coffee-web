import { Link } from 'react-router-dom'
import { Reveal, Banner, StarRule } from '@/components/ui'
import { merch } from '@/lib/catalog'
import { formatUSD } from '@/lib/cart'

export default function MerchShop() {
  return (
    <main className="grain relative min-h-screen bg-white-cool py-24 text-ink md:py-28">
      <div className="relative mx-auto w-[92vw] max-w-6xl">
        <Reveal className="mb-10 flex flex-col items-center text-center">
          <Banner>The Garage</Banner>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.4rem,6vw,4.4rem)] uppercase text-ink">
            Gear &amp; <span className="text-green">Gifts</span>
          </h1>
          <p className="font-script mt-1 text-[clamp(1.1rem,2.5vw,1.6rem)] text-ink/70">
            Live the High Octane Coffee life beyond the cup
          </p>
          <StarRule className="mt-5 w-full max-w-xs" />
        </Reveal>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {merch.map((m) => (
            <Reveal key={m.slug}>
              <Link
                to={`/merch/${m.slug}`}
                className="group relative flex h-full flex-col overflow-hidden rounded-lg border-2 border-ink/15 bg-white-2 focus:outline-none"
              >
                <div className="relative aspect-square overflow-hidden bg-ink/5">
                  <img
                    src={m.img}
                    alt={m.name}
                    loading="lazy"
                    decoding="async"
                    className={
                      m.comingSoon
                        ? 'h-full w-full object-cover grayscale opacity-60 transition-transform duration-700 group-hover:scale-105'
                        : 'h-full w-full object-cover transition-transform duration-700 group-hover:scale-105'
                    }
                  />
                  {m.comingSoon && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-display ink-rough rotate-[-6deg] border-2 border-green bg-white-cool/90 px-4 py-2 text-lg uppercase tracking-[0.16em] text-green shadow-[0_6px_0_-2px_rgba(30,78,46,0.35)]">
                        Coming Soon
                      </span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-green">{m.category}</div>
                  <h3 className="font-display ink-rough mt-1 text-lg uppercase leading-tight text-ink">
                    {m.name}
                  </h3>
                  <p className="mt-1.5 text-[0.85rem] leading-snug text-ink/60">{m.short}</p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <div className="font-display text-lg text-ink">
                      {m.comingSoon ? <span className="text-ink/40">TBD</span> : formatUSD(m.price)}
                    </div>
                    <span className={
                      m.comingSoon
                        ? 'font-mono rounded-sm bg-ink/30 px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-white-cool'
                        : 'font-mono rounded-sm bg-ink px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-white-cool'
                    }>
                      {m.comingSoon ? 'Notify Me' : 'View'}
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </main>
  )
}
