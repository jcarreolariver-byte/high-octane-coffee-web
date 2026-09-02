import { useState } from 'react'
import { Link } from 'react-router-dom'
import { cafeItems } from '@/data'

/**
 * Interactive image accordion — adapted from 21st.dev "Interactive Image Accordion"
 * by @thanh (minhxthanh). Restyled for High Octane + descriptions + responsive fallback.
 * Cada tile hace click a la sección correspondiente de /menu, con highlight
 * del item específico cuando aplica.
 */
export default function CafeAccordion() {
  const [active, setActive] = useState(0)

  function menuHref(item: (typeof cafeItems)[number]): string {
    const params = new URLSearchParams()
    if (item.item) params.set('item', item.item)
    const qs = params.toString() ? `?${params.toString()}` : ''
    return `/menu${qs}#${item.menuSection}`
  }

  return (
    <>
      {/* md+ : interactive accordion */}
      <div className="hidden gap-3 md:flex" style={{ height: 480 }}>
        {cafeItems.map((item, i) => {
          const isActive = i === active
          return (
            <Link
              key={item.name}
              to={menuHref(item)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-label={`View ${item.name} on menu`}
              className="group relative min-w-0 cursor-pointer overflow-hidden rounded-2xl ring-1 ring-black/10 transition-[flex-grow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ flexGrow: isActive ? 6 : 1, flexBasis: 0 }}
            >
              <img src={item.img} alt={item.name} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
              <div
                className={`absolute inset-0 transition-opacity duration-500 ${
                  isActive
                    ? 'bg-gradient-to-t from-ink/85 via-ink/10 to-transparent'
                    : 'bg-ink/30'
                }`}
              />

              {/* inactive: vertical label, centered so the full name always fits */}
              <span
                className={`font-mono absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90 whitespace-nowrap text-[0.68rem] uppercase tracking-[0.2em] text-white-cool [text-shadow:0_2px_8px_rgba(0,0,0,0.8)] transition-opacity duration-300 ${
                  isActive ? 'opacity-0' : 'opacity-95'
                }`}
              >
                {item.name}
              </span>

              {/* active: full caption + CTA */}
              <div
                className={`absolute inset-x-0 bottom-0 p-6 text-left transition-all duration-500 ${
                  isActive ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
                }`}
              >
                <div className="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-green-lit">{item.tag}</div>
                <div className="mt-1 font-display text-2xl text-white-cool">{item.name}</div>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-white-cool/70">{item.desc}</p>
                <span className="font-mono mt-3 inline-flex items-center gap-1 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-green-lit">
                  View on menu →
                </span>
              </div>
            </Link>
          )
        })}
      </div>

      {/* mobile : horizontal snap scroll — cada card enlaza al menú */}
      <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 md:hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {cafeItems.map((item) => (
          <Link
            key={item.name}
            to={menuHref(item)}
            className="w-[80%] shrink-0 snap-center overflow-hidden rounded-2xl bg-ink text-white-cool"
          >
            <div className="relative aspect-[4/5] overflow-hidden">
              <img src={item.img} alt={item.name} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 to-transparent" />
            </div>
            <div className="p-5">
              <div className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-green-lit">{item.tag}</div>
              <h3 className="mt-1 font-display text-lg">{item.name}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-white-cool/60">{item.desc}</p>
              <span className="font-mono mt-3 inline-flex items-center gap-1 text-[0.6rem] font-bold uppercase tracking-[0.14em] text-green-lit">
                View on menu →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}
