import { MapPin, Phone, Navigation, ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Reveal, IconInstagram, IconFacebook, IconTikTok } from './ui'
import CafeAccordion from './CafeAccordion'
import { HOURS, CONTACT } from '@/data'

export default function CafeVisit() {
  const today = new Date().getDay()

  return (
    <>
      {/* ── Café gallery (light) ── */}
      <section id="cafe" className="relative overflow-hidden bg-white-cool py-24 text-ink md:py-32">
        <div className="mx-auto w-[90vw] max-w-6xl">
          <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <Reveal>
                <h2 className="font-display display-tight text-[clamp(2.2rem,5.5vw,4.5rem)] text-ink">
                  MORE THAN <span className="text-green-deep">BEANS</span>
                </h2>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <p className="font-mono hidden text-[0.66rem] uppercase tracking-[0.2em] text-ink/40 md:block">
                Hover · Click to view on menu →
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <CafeAccordion />
          </Reveal>

          <Reveal delay={0.15}>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              {/* CTA principal — Ver menú completo */}
              <Link
                to="/menu"
                className="font-mono inline-flex items-center gap-2 rounded-sm bg-green px-8 py-3.5 text-[0.78rem] font-bold uppercase tracking-[0.14em] text-white-cool shadow-[0_8px_0_-2px_rgba(14,61,27,0.35)] transition-transform hover:-translate-y-0.5"
              >
                See Full Menu <ArrowRight className="h-4 w-4" />
              </Link>
              {/* CTA secundario — visitar la cafetería */}
              <a
                href="#visit"
                className="font-mono inline-flex items-center gap-2 rounded-sm border-2 border-ink bg-transparent px-7 py-3 text-[0.76rem] font-bold uppercase tracking-[0.14em] text-ink transition-transform hover:-translate-y-0.5"
              >
                Visit Us <Navigation className="h-4 w-4 text-green" />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ── Visit / map (green) ── */}
      <section id="visit" className="relative overflow-hidden bg-green-deep py-14 md:py-22">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[60%] w-[60%] rounded-full bg-green/15 blur-[120px]" />
        <div className="relative mx-auto grid w-[90vw] max-w-6xl grid-cols-1 items-stretch gap-12 md:grid-cols-2">
          <div>
            <Reveal>
              {/* Custom eyebrow con máximo contraste sobre bg-green-deep */}
              <div className="font-mono inline-flex items-center gap-3 text-[0.75rem] font-bold uppercase tracking-[0.22em] text-white-cool">
                <span className="h-[2px] w-10 bg-white-cool/70" />
                Find Us
              </div>
            </Reveal>
            <Reveal delay={0.05}>
              <h2 className="font-display display-tight mt-5 text-[clamp(2.2rem,5vw,4rem)] text-white-cool">
                GET YOUR <span className="text-green-lit">TUNE UP</span> AT THE SHOP
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-5 flex items-start gap-2 text-lg text-white-cool/80">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-green-lit" />
                {CONTACT.address}
              </p>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="mt-8 border-t border-white/15">
                {HOURS.map((row, i) => (
                  <div
                    key={row.d}
                    className={`font-mono flex items-center justify-between border-b border-white/10 py-2.5 text-sm tracking-wide ${
                      i === today ? 'text-green-lit' : 'text-white-cool/75'
                    }`}
                  >
                    <span className="uppercase tracking-[0.12em]">
                      {row.d}
                      {i === today && <span className="ml-2 text-[0.6rem] opacity-80">● open today</span>}
                    </span>
                    <span>{row.h}</span>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a href={CONTACT.phoneHref} className="font-mono flex items-center gap-2 text-white-cool">
                  <Phone className="h-5 w-5 text-green-lit" />
                  {CONTACT.phone}
                </a>
                <a href={CONTACT.mapsQuery} target="_blank" rel="noopener" className="font-mono flex items-center gap-2 text-white-cool">
                  <Navigation className="h-5 w-5 text-green-lit" />
                  Get directions
                </a>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="mt-7 flex gap-3">
                {[
                  { href: CONTACT.instagram, icon: <IconInstagram />, label: 'Instagram' },
                  { href: CONTACT.facebook, icon: <IconFacebook />, label: 'Facebook' },
                  { href: CONTACT.tiktok, icon: <IconTikTok />, label: 'TikTok' },
                ].map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={s.label}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white-cool transition-all hover:-translate-y-0.5 hover:border-green hover:bg-green hover:text-white-cool"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="h-full min-h-[360px] overflow-hidden rounded-2xl border border-white/15 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)]">
              <iframe
                title="High Octane Coffee location"
                src={CONTACT.mapEmbed}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-full min-h-[360px] w-full border-0 grayscale-[0.2] contrast-[1.05]"
              />
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
