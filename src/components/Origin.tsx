import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Reveal, Eyebrow } from './ui'

const STATS = [
  { n: '100%', l: 'Colombian' },
  { n: '1,900', l: 'masl peak' },
  { n: 'Weekly', l: 'Fresh imports' },
  { n: '2023', l: 'Est. Monroe NC' },
]

export default function Origin() {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const y2 = useTransform(scrollYProgress, [0, 1], ['12%', '-12%'])

  return (
    <section id="origin" ref={ref} className="relative overflow-hidden bg-white-cool py-14 text-ink md:py-22">
      <div className="mx-auto grid w-[90vw] max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-2 md:gap-16">
        {/* image stack */}
        <div className="relative h-[420px] md:h-[560px]">
          <motion.div
            style={{ y: y1 }}
            className="absolute left-0 top-0 h-[78%] w-[72%] overflow-hidden rounded-2xl shadow-[0_40px_70px_-34px_rgba(0,0,0,0.55)]"
          >
            <img src="/img/origin-cherries.webp" alt="Freshly picked Colombian coffee cherries" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </motion.div>
          <motion.div
            style={{ y: y2 }}
            className="absolute bottom-0 right-0 h-[52%] w-[52%] overflow-hidden rounded-2xl border-4 border-white-cool shadow-[0_30px_60px_-30px_rgba(0,0,0,0.5)]"
          >
            <img src="/img/farmers.webp" alt="Coffee farmers in Colombia" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </motion.div>
          <div className="font-mono absolute -bottom-3 left-2 rounded-sm bg-green px-3 py-1.5 text-[0.62rem] font-bold uppercase tracking-[0.12em] text-white-cool shadow-lg">
            Direct from the source
          </div>
        </div>

        {/* text */}
        <div>
          <Reveal>
            <Eyebrow light>File 004 — Origin</Eyebrow>
          </Reveal>
          <Reveal delay={0.05}>
            <h2 className="font-display display-tight mt-5 text-[clamp(2.2rem,5vw,4rem)] text-ink">
              GROWN AT ALTITUDE,<br />
              <span className="text-green-deep">BREWED WITH PURPOSE</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/70">
              High Octane Coffee began with a simple belief: some of the finest coffee on earth grows in Colombia — and
              it deserves to be tasted at its freshest.
            </p>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-4 max-w-lg text-ink/55">
              We partner directly with family-owned farms in Salento, importing green coffee weekly and roasting it
              fresh in Monroe. Every bag carries a story that starts thousands of feet above sea level and ends in
              your cup.
            </p>
          </Reveal>

          <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-7">
            {STATS.map((s, i) => (
              <Reveal key={s.l} delay={i * 0.05}>
                <div className="min-w-0 border-l-2 border-green pl-3 pr-2">
                  <div className="font-display leading-none text-green-deep text-[clamp(1.4rem,3.2vw,2rem)]">{s.n}</div>
                  <div className="font-mono mt-1.5 text-[0.6rem] uppercase tracking-[0.16em] text-ink/50">{s.l}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
