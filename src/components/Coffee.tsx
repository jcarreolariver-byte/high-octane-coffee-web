import { Link } from 'react-router-dom'
import { Reveal, Banner, StarRule, Star } from './ui'
import QuickAddButton from './QuickAddButton'
import { coffees } from '@/lib/catalog'
import { formatUSD } from '@/lib/cart'

export default function Coffee() {
  return (
    <section id="coffee" className="grain relative bg-white-cool py-14 text-ink md:py-20">
      <div className="relative mx-auto w-[92vw] max-w-6xl">
        <Reveal className="flex flex-col items-center text-center">
          <StarRule className="mb-5 w-full max-w-xs" />
          <h2 className="font-display display-tight ink-rough misreg text-[clamp(2rem,5.5vw,3.4rem)] uppercase text-green">
            Take Home the Fuel
          </h2>
          <p className="font-script mt-1 text-[clamp(1.1rem,2.5vw,1.6rem)] text-ink/70">
            Six signature coffees to brew at home
          </p>
          <div className="font-mono mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-[0.72rem] uppercase tracking-[0.16em] text-ink/60">
            <span>Single Origin&nbsp; <b className="text-green">19.95–22.95</b></span>
            <Star className="h-2.5 w-2.5 text-green" />
            <span>Signature Blends&nbsp; <b className="text-green">19.95–25.95</b></span>
          </div>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-6">
          {coffees.map((c, i) => (
            <Reveal key={c.slug} delay={(i % 6) * 0.06} className="flex flex-col items-center text-center">
              <Link
                to={`/coffee/${c.slug}`}
                className="group relative flex h-full w-full flex-col items-center focus:outline-none"
              >
                <QuickAddButton product={c} />
                <div className="flex h-[clamp(230px,26vw,300px)] w-full items-end justify-center">
                  <img
                    src={c.img}
                    alt={`${c.name} coffee bag`}
                    loading="lazy"
                    decoding="async"
                    className="max-h-full w-auto max-w-[210px] object-contain drop-shadow-[0_9px_12px_rgba(25,21,18,0.2)] transition-transform duration-500 ease-out group-hover:-translate-y-2"
                  />
                </div>
                <div
                  className="font-mono mt-4 text-[0.56rem] font-semibold uppercase tracking-[0.18em]"
                  style={{ color: c.color }}
                >
                  {c.type}
                </div>
                <h3 className="font-display ink-rough mt-1 text-lg uppercase leading-none" style={{ color: c.color }}>
                  {c.name}
                </h3>
                <p className="mt-2 min-h-[2.6rem] max-w-[200px] text-[0.78rem] leading-snug text-ink/55">
                  {c.notes.join(' · ')}
                </p>
                <div className="mt-auto pt-3">
                  <div className="font-display text-lg text-ink">{formatUSD(c.price)}</div>
                  <span
                    className="font-mono mt-2 inline-flex items-center gap-2 rounded-sm px-4 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-white-cool transition-transform group-hover:-translate-y-0.5"
                    style={{ background: c.color }}
                  >
                    Order
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 flex justify-center">
          <Banner>100% Colombian · Roasted in Monroe</Banner>
        </Reveal>
      </div>
    </section>
  )
}
