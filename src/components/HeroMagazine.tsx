import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { coffees } from '@/lib/catalog'

/**
 * Editorial "1955 magazine spread" hero:
 * - Left panel (desktop) / top panel (mobile): coffee bag rotating on a subtle color wash
 * - Right panel (desktop) / bottom panel (mobile): fixed HIGH OCTANE COFFEE wordmark +
 *   reactive tasting notes that change with the active bag
 * - 6 coffees auto-rotate every 5s, pause on hover, click a dot to jump
 * - Crossfade + micro-zoom between bags
 */
export default function HeroMagazine() {
  const items = useMemo(
    () =>
      coffees.map((c) => ({
        slug: c.slug,
        name: c.name,
        color: c.color,
        img: `/img/bags-hero/${c.slug === 'honey-process' ? 'honey' : c.slug === 'fuel-blend' ? 'fuel' : c.slug === 'turbo-blend' ? 'turbo' : c.slug}.png`,
        type: c.type,
        notes: c.notes,
      })),
    [],
  )

  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = window.setInterval(() => setI((v) => (v + 1) % items.length), 5000)
    return () => window.clearInterval(t)
  }, [paused, items.length])

  const current = items[i]

  return (
    <section
      id="top"
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-white-cool text-ink md:flex-row"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Paper texture layer over the whole hero */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-70"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.55' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23p)' opacity='0.08'/%3E%3C/svg%3E\")",
          mixBlendMode: 'multiply',
        }}
      />
      {/* Halftone dot pattern */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(25,21,18,0.9) 1px, transparent 1.4px)',
          backgroundSize: '5px 5px',
        }}
      />

      {/* LEFT / TOP — Bag stage */}
      <div className="relative flex min-h-[62vh] flex-1 items-center justify-center overflow-hidden md:min-h-[100dvh] md:flex-[1.15_1_0%]">
        {/* per-coffee color wash — crossfades between bags */}
        <AnimatePresence mode="sync">
          <motion.div
            key={`wash-${current.slug}`}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeInOut' }}
            style={{
              background: `radial-gradient(120% 100% at 50% 50%, ${current.color}22 0%, ${current.color}0a 55%, transparent 80%)`,
            }}
          />
        </AnimatePresence>
        {/* corner vignette */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(100% 80% at 50% 55%, transparent 60%, rgba(25,21,18,0.14) 100%)',
          }}
        />

        {/* Rotating bag */}
        <div className="relative z-10 flex h-[62vh] w-full max-w-[520px] items-center justify-center px-6 md:h-[70vh]">
          <AnimatePresence mode="wait">
            <motion.img
              key={current.slug}
              src={current.img}
              alt={`${current.name} coffee bag`}
              className="max-h-full w-auto object-contain drop-shadow-[0_28px_38px_rgba(25,21,18,0.28)]"
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: -6 }}
              transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            />
          </AnimatePresence>
        </div>

        {/* Carousel dots */}
        <div className="absolute bottom-8 left-1/2 z-20 -translate-x-1/2">
          <div className="flex items-center gap-3">
            {items.map((it, idx) => {
              const active = idx === i
              return (
                <button
                  key={it.slug}
                  onClick={() => setI(idx)}
                  aria-label={`Show ${it.name}`}
                  className="group flex items-center gap-3"
                >
                  <span
                    className="block rounded-full border-2 transition-all duration-300"
                    style={{
                      width: active ? 12 : 10,
                      height: active ? 12 : 10,
                      background: active ? it.color : 'transparent',
                      borderColor: active ? it.color : 'rgba(25,21,18,0.35)',
                    }}
                  />
                  {idx < items.length - 1 && (
                    <span className="h-px w-3 bg-ink/25" aria-hidden />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* RIGHT / BOTTOM — Typographic block */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-14 md:flex-[1_1_0%] md:px-12">
        <div className="mx-auto max-w-[520px] text-center md:text-left">
          {/* SINCE 2023 kicker */}
          <div className="font-mono flex items-center justify-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.28em] md:justify-start" style={{ color: 'var(--color-fuel)' }}>
            <span>★</span>
            <span>Since 2023</span>
            <span>★</span>
          </div>

          {/* HIGH OCTANE COFFEE — fixed brand anchor */}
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

          {/* Reactive tasting notes — the ONLY thing that changes with the bag */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`notes-${current.slug}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="mt-5"
            >
              <div className="font-mono text-[0.66rem] uppercase tracking-[0.24em] text-ink/55">
                ── {current.type} ──
              </div>
              <div className="font-script mt-2 text-[clamp(1.2rem,2.4vw,1.6rem)] leading-tight text-ink/85">
                {current.notes.join(' · ')}
              </div>
              <div className="font-display mt-3 text-lg uppercase" style={{ color: current.color }}>
                {current.name}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* CTA */}
          <div className="mt-8">
            <Link
              to={`/coffee/${current.slug}`}
              className="font-mono inline-flex items-center gap-2 rounded-sm px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white-cool shadow-[0_6px_0_-1px_rgba(14,61,27,0.5)] transition-transform hover:-translate-y-0.5"
              style={{ background: current.color }}
            >
              Shop {current.name} →
            </Link>
          </div>

          {/* Bottom footer */}
          <div className="font-mono mt-10 text-[0.6rem] uppercase tracking-[0.24em] text-ink/40">
            High Octane Coffee Company · Monroe, NC
          </div>
        </div>
      </div>
    </section>
  )
}
