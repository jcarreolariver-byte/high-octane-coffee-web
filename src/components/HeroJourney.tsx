import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'

type Stage = {
  n: string
  name: string
  place: string
  img: string
  caption: string
}

const stages: Stage[] = [
  {
    n: 'STAGE ONE',
    name: 'Harvest',
    place: 'Salento, Colombia',
    img: '/img/journey/1-harvest.webp',
    caption: 'Every cherry, hand-picked at peak ripeness.',
  },
  {
    n: 'STAGE TWO',
    name: 'Sun-Dried',
    place: 'Salento, Colombia',
    img: '/img/journey/2-dry.webp',
    caption: 'Green beans dried on raised patios under mountain sun.',
  },
  {
    n: 'STAGE THREE',
    name: 'Roast',
    place: 'Monroe, N.C.',
    img: '/img/journey/3-roast.webp',
    caption: 'Small-batch roasted the week you order.',
  },
  {
    n: 'STAGE FOUR',
    name: 'Brew',
    place: 'Your Kitchen',
    img: '/img/journey/4-brew.webp',
    caption: 'Ground fresh. Poured with care.',
  },
  {
    n: 'STAGE FIVE',
    name: 'Enjoy',
    place: 'Yours to Savor',
    img: '/img/journey/5-cup.webp',
    caption: 'From cherry to cup — one uninterrupted craft.',
  },
]

/**
 * Editorial "1955 magazine spread" hero — process/journey variant.
 * Left panel: rotating duotone scenes (harvest → dry → roast → brew → cup).
 * Right panel: fixed HIGH OCTANE COFFEE wordmark + brief editorial body copy.
 * 5 stages auto-rotate every 6s, pause on hover, click a dot to jump.
 */
export default function HeroJourney() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => setI((v) => (v + 1) % stages.length), 6000)
    return () => window.clearInterval(t)
  }, [paused])

  const current = stages[i]

  return (
    <section
      id="top"
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-white-cool text-ink md:flex-row"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* aged paper texture over the whole hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-70"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23p)' opacity='0.08'/%3E%3C/svg%3E\")",
          mixBlendMode: 'multiply',
        }}
      />

      {/* LEFT / TOP — Rotating duotone photograph */}
      <div className="relative flex min-h-[62vh] flex-1 items-center justify-center overflow-hidden px-6 py-10 md:min-h-[100dvh] md:flex-[1.15_1_0%] md:px-14 md:py-14">
        {/* framed photograph */}
        <div className="relative w-full max-w-[440px]">
          {/* double-line frame with corner stars */}
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-3 z-10 border-2 border-green"
            style={{ boxShadow: 'inset 0 0 0 4px var(--color-white-cool), inset 0 0 0 5px var(--color-green)' }}
          />
          {[
            'left-[-14px] top-[-14px]',
            'right-[-14px] top-[-14px]',
            'left-[-14px] bottom-[-14px]',
            'right-[-14px] bottom-[-14px]',
          ].map((pos) => (
            <svg
              key={pos}
              viewBox="0 0 24 24"
              className={`absolute z-20 h-4 w-4 fill-green ${pos}`}
              aria-hidden
            >
              <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21l1.18-6.88-5-4.87 7.1-1.01L12 2z" />
            </svg>
          ))}

          {/* Photograph stack — all images mounted, only current one visible.
              Avoids the empty-frame gap that AnimatePresence mode="wait" leaves
              between exit and enter. */}
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-ink/5">
            {stages.map((s, idx) => (
              <motion.img
                key={s.img}
                src={s.img}
                alt={`${s.name} — ${s.place}`}
                className="absolute inset-0 h-full w-full object-cover"
                initial={false}
                animate={{
                  opacity: idx === i ? 1 : 0,
                  scale: idx === i ? 1 : 1.03,
                }}
                transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              />
            ))}
          </div>
        </div>

        {/* caption + dots below the frame */}
        <div className="absolute inset-x-0 bottom-8 z-20 flex flex-col items-center gap-3 px-4 text-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={`caption-${i}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35 }}
              className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-ink"
            >
              <span>{current.n}</span>
              <span className="mx-2 text-ink/40">·</span>
              <span className="text-green">{current.name.toUpperCase()}</span>
              <span className="mx-2 text-ink/40">·</span>
              <span className="text-ink/70">{current.place}</span>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center gap-3">
            {stages.map((s, idx) => {
              const active = idx === i
              return (
                <button
                  key={s.name}
                  onClick={() => setI(idx)}
                  aria-label={`Show ${s.name}`}
                  className="group flex items-center gap-3"
                >
                  <span
                    className="block rounded-full border-2 transition-all duration-300"
                    style={{
                      width: active ? 12 : 10,
                      height: active ? 12 : 10,
                      background: active ? 'var(--color-green)' : 'transparent',
                      borderColor: active ? 'var(--color-green)' : 'rgba(25,21,18,0.35)',
                    }}
                  />
                  {idx < stages.length - 1 && (
                    <span className="h-px w-3 bg-ink/25" aria-hidden />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* RIGHT / BOTTOM — Wordmark + editorial copy */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-14 md:flex-[1_1_0%] md:px-12">
        <div className="mx-auto max-w-[520px] text-center md:text-left">
          {/* Journey kicker */}
          <div className="font-mono flex items-center justify-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.28em] md:justify-start" style={{ color: 'var(--color-fuel)' }}>
            <span>★</span>
            <span>The Journey</span>
            <span>★</span>
          </div>

          {/* HIGH OCTANE COFFEE */}
          <h1 className="font-display display-tight ink-rough misreg mt-5 uppercase leading-[0.95] text-green text-[clamp(2.6rem,7.5vw,5.5rem)]">
            High Octane
            <br />
            Coffee
          </h1>

          {/* Divider with bean */}
          <div className="mt-6 flex items-center justify-center gap-3 text-ink/50 md:justify-start">
            <span className="h-px w-16 bg-current opacity-60" />
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden>
              <ellipse cx="12" cy="12" rx="6" ry="9" transform="rotate(-25 12 12)" />
              <path d="M9 6 Q12 12 9 18" fill="none" stroke="var(--color-white-cool)" strokeWidth="1" transform="rotate(-25 12 12)" />
            </svg>
            <span className="h-px w-16 bg-current opacity-60" />
          </div>

          {/* Colombia · Monroe */}
          <div className="font-mono mt-5 text-[0.9rem] font-semibold uppercase tracking-[0.24em] text-green">
            Colombia&nbsp;·&nbsp;Monroe, N.C.
          </div>

          <div className="mx-auto mt-6 h-px w-24 bg-ink/25 md:mx-0" />

          {/* Script tagline */}
          <div className="font-script mt-6 text-[clamp(1.4rem,2.6vw,1.9rem)] text-ink/85">
            From cherry to cup
          </div>

          {/* Body copy */}
          <p className="mx-auto mt-4 max-w-md text-[0.95rem] leading-relaxed text-ink/70 md:mx-0">
            Every bag of High Octane Coffee begins on a mountainside in Salento. Follow the journey — harvested by hand,
            dried by the sun, roasted with intention, brewed with care.
          </p>

          {/* CTA */}
          <div className="mt-8">
            <Link
              to="/coffee"
              className="font-mono inline-flex items-center gap-2 rounded-sm bg-green px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white-cool shadow-[0_6px_0_-1px_rgba(14,61,27,0.5)] transition-transform hover:-translate-y-0.5"
            >
              Explore Our Coffees →
            </Link>
          </div>

          {/* Bottom footer */}
          <div className="font-mono mt-10 text-[0.6rem] uppercase tracking-[0.24em] text-ink/40">
            High Octane Coffee Company · Monroe, NC · Est. 2023
          </div>
        </div>
      </div>
    </section>
  )
}
