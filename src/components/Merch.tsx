import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal, Banner } from './ui'
import { merch } from '@/lib/catalog'

export default function Merch() {
  return (
    <section id="merch" className="grain relative overflow-hidden bg-white-cool py-14 text-ink md:py-22">
      <div className="relative mx-auto w-[90vw] max-w-6xl">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal>
              <Banner>The Garage</Banner>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.4rem,6vw,5rem)] uppercase text-ink">
                Gear &amp; <span className="text-green">Gifts</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="max-w-sm text-ink/60">
              The Coffee Masters kit, apparel, and everything you need to live the High Octane Coffee life beyond the cup.
            </p>
          </Reveal>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {merch.map((m, i) => (
            <Reveal key={m.slug} delay={i * 0.07}>
              <Link
                to={`/merch/${m.slug}`}
                className="group relative flex min-h-[220px] overflow-hidden rounded-lg border-2 border-green/25 bg-graphite md:min-h-[320px]"
              >
                <img
                  src={m.img}
                  alt={m.name}
                  loading="lazy"
                  decoding="async"
                  className={
                    m.comingSoon
                      ? 'absolute inset-0 h-full w-full object-cover grayscale opacity-70 transition-transform duration-700 group-hover:scale-105'
                      : 'absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105'
                  }
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/10 to-transparent" />
                {m.comingSoon && (
                  <div className="absolute right-3 top-3 z-20">
                    <span className="font-mono rotate-[-4deg] border border-green bg-white-cool px-2 py-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-green">
                      Coming Soon
                    </span>
                  </div>
                )}
                <div className="relative z-10 mt-auto flex w-full items-end justify-between p-4 md:p-6">
                  <div>
                    <div className="font-mono text-[0.6rem] uppercase tracking-[0.18em] text-white-cool/80">
                      {m.category}
                    </div>
                    <div className="mt-1 font-display text-base uppercase text-white-cool [text-shadow:0_2px_8px_rgba(0,0,0,0.6)] md:text-xl">
                      {m.name}
                    </div>
                  </div>
                  <ArrowUpRight className="h-5 w-5 text-white-cool/80 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1 md:h-6 md:w-6" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 flex justify-center">
          <Link
            to="/merch"
            className="font-mono inline-flex items-center gap-2 border-2 border-ink px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ink transition-transform hover:-translate-y-0.5"
          >
            Visit The Garage →
          </Link>
        </div>
      </div>
    </section>
  )
}
