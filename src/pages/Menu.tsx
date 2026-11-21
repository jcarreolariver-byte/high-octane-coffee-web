import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Star } from 'lucide-react'
import { Reveal, Banner, StarRule } from '@/components/ui'
import { MENU, sectionSlug, findGroupBySection } from '@/lib/menu'
import { formatUSD } from '@/lib/cart'

/**
 * /menu — Food menu de la cafetería. Layout editorial 2 columnas por sección.
 * Tabs superior alterna entre "Eatery" y "Coffee & Drinks". Cada item respeta
 * la estética letterpress del sitio: precios grandes en Alfa Slab, nombres
 * en display, descripciones en serif.
 */
export default function Menu() {
  const [activeGroup, setActiveGroup] = useState(0)
  const [highlightedItem, setHighlightedItem] = useState<string | null>(null)
  const location = useLocation()
  const group = MENU[activeGroup]

  // Deep-link: /menu#<section-slug>?item=<item-name> desde otras partes del
  // sitio (ej. CafeAccordion). React Router mete todo lo que viene tras '#'
  // en location.hash, así que el ?item= hay que extraerlo del hash mismo.
  // Deep-link: /menu#<section-slug>?item=<item-name> desde otras partes del
  // sitio (ej. CafeAccordion). React Router mete todo lo que viene tras '#'
  // en location.hash, así que el ?item= hay que extraerlo del hash mismo.
  // El highlight queda activo mientras el usuario esté en esta vista — una
  // CSS animation finita (animate-ping-highlight, ver index.css) corre 3
  // ciclos y luego el estilo se desvanece sólo. Evita el setTimeout anidado
  // que StrictMode doble-invocaba.
  useEffect(() => {
    const raw = location.hash.replace(/^#/, '')
    if (!raw) return
    const [slug, query = ''] = raw.split('?')
    const itemName = new URLSearchParams(query).get('item')

    const groupIdx = findGroupBySection(slug)
    if (groupIdx >= 0) setActiveGroup(groupIdx)

    // Espera un tick para que el tab cambie y renderice antes de scroll.
    const t = setTimeout(() => {
      const itemEl = itemName
        ? document.getElementById(`item-${sectionSlug(slug)}-${sectionSlug(itemName)}`)
        : null
      const target = itemEl ?? document.getElementById(`section-${slug}`)
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' })
      if (itemName) setHighlightedItem(itemName)
    }, 100)

    return () => clearTimeout(t)
  }, [location.hash])

  return (
    <main className="grain relative min-h-screen bg-white-cool pb-24 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-6xl">
        {/* Header */}
        <Reveal className="flex flex-col items-center text-center">
          <Banner>Food Menu</Banner>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.4rem,6vw,4.6rem)] uppercase text-ink">
            Made Fresh <span className="text-green">By Hand</span>
          </h1>
          <p className="font-script mt-1 text-[clamp(1.1rem,2.5vw,1.6rem)] text-ink/70">
            To Order · From Monroe with Love
          </p>
          <StarRule className="mt-5 w-full max-w-xs" />
        </Reveal>

        {/* Group tabs */}
        <Reveal delay={0.1}>
          <div className="mt-10 flex flex-wrap justify-center gap-2">
            {MENU.map((g, i) => (
              <button
                key={g.title}
                onClick={() => setActiveGroup(i)}
                className={
                  'font-mono border-2 px-5 py-2.5 text-[0.7rem] font-bold uppercase tracking-[0.16em] transition-all ' +
                  (i === activeGroup
                    ? 'border-green bg-green text-white-cool shadow-[0_4px_0_-1px_rgba(14,61,27,0.5)]'
                    : 'border-ink/20 bg-white-cool text-ink hover:border-green hover:text-green')
                }
              >
                {g.title}
              </button>
            ))}
          </div>
        </Reveal>

        {/* Tagline */}
        <Reveal delay={0.14}>
          <p className="font-script mt-6 text-center text-[clamp(1.2rem,2vw,1.5rem)] text-green">
            ★ {group.tagline} ★
          </p>
        </Reveal>

        {/* Sections */}
        <div className="mt-14 grid grid-cols-1 gap-x-14 gap-y-14 md:grid-cols-2">
          {group.sections.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.05}>
              <section id={`section-${sectionSlug(s.title)}`} className="scroll-mt-24">
                {/* Section image — decorativa arriba del header cuando hay foto */}
                {s.image && (
                  <div className="mb-5 aspect-[16/9] overflow-hidden rounded-md border-2 border-ink/10">
                    <img
                      src={s.image}
                      alt={s.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                  </div>
                )}
                {/* Section header */}
                <div className="text-center">
                  <div className="font-mono text-[0.7rem] font-bold uppercase tracking-[0.22em] text-green">
                    ★ {s.title} ★
                  </div>
                  {s.subtitle && (
                    <div className="font-mono mt-1.5 text-[0.62rem] uppercase tracking-[0.16em] text-ink/50">
                      {s.subtitle}
                    </div>
                  )}
                  <StarRule className="mx-auto mt-3 max-w-[140px] opacity-60" />
                </div>

                {/* Items */}
                <ul className="mt-5 space-y-4">
                  {s.items.map((it) => {
                    const isHighlighted = highlightedItem === it.name
                    return (
                    <li
                      key={it.name}
                      id={`item-${sectionSlug(s.title)}-${sectionSlug(it.name)}`}
                      className={
                        'scroll-mt-28 border-b border-dashed border-ink/12 pb-4 last:border-0 transition-all duration-500 ' +
                        (isHighlighted
                          ? '-mx-3 rounded-md border border-solid border-green bg-green/10 px-3 py-3 highlight-ping'
                          : '')
                      }
                    >
                      <div className="flex items-baseline gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            {it.favorite && (
                              <span className="font-mono inline-flex items-center gap-1 rounded-sm bg-green px-1.5 py-0.5 text-[0.66rem] font-bold uppercase tracking-[0.14em] text-white-cool">
                                <Star className="h-2.5 w-2.5 fill-current" />
                                Favorite
                              </span>
                            )}
                            <h3 className="font-display ink-rough text-lg uppercase leading-tight text-ink">
                              {it.name}
                            </h3>
                          </div>
                          {it.desc && (
                            <p className="mt-1 text-base leading-snug text-ink/65">{it.desc}</p>
                          )}
                        </div>
                        {it.price !== undefined && (
                          <div className="font-display shrink-0 text-xl text-green-deep">
                            {formatUSD(it.price)}
                          </div>
                        )}
                      </div>
                    </li>
                  )})}
                </ul>

                {s.note && (
                  <p className="font-mono mt-4 rounded-sm bg-ink/5 px-3 py-2 text-[0.66rem] uppercase tracking-[0.14em] text-ink/60">
                    {s.note}
                  </p>
                )}
              </section>
            </Reveal>
          ))}
        </div>

        {/* Footer note */}
        <Reveal delay={0.2}>
          <div className="mt-20 flex flex-col items-center gap-3 text-center">
            <StarRule className="w-full max-w-sm opacity-50" />
            <p className="font-script mt-2 text-2xl text-ink/70">
              Fuel up right, y'all.
            </p>
            <p className="font-mono text-[0.66rem] uppercase tracking-[0.2em] text-ink/45">
              114 Lancaster Ave · Monroe, NC 28112 · (980) 476-5013
            </p>
          </div>
        </Reveal>
      </div>
    </main>
  )
}
