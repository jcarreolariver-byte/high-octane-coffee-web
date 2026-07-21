import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export type SwitcherItem = {
  slug: string
  name: string
  color?: string
}

type Props = {
  items: SwitcherItem[]
  activeSlug: string
  baseRoute: string // '/coffee' or '/merch'
  label?: string
}

/**
 * Horizontal chip rail to jump between products on the same category
 * without going back to the listing. Active item shows in its brand color.
 * Scrolls horizontally on mobile if it doesn't fit.
 */
export default function ProductSwitcher({ items, activeSlug, baseRoute, label = 'Jump to' }: Props) {
  return (
    <div className="mb-6 border-y-2 border-dashed border-ink/15 py-3">
      <div className="flex items-center gap-3 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <span className="font-mono shrink-0 text-[0.6rem] uppercase tracking-[0.2em] text-ink/45">
          {label}
        </span>
        <div className="flex items-center gap-2">
          {items.map((it) => {
            const active = it.slug === activeSlug
            const color = it.color || 'var(--color-ink)'
            return (
              <Link
                key={it.slug}
                to={`${baseRoute}/${it.slug}`}
                className={cn(
                  'font-mono shrink-0 whitespace-nowrap border-2 px-3 py-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.14em] transition-all',
                  active
                    ? 'border-transparent text-white-cool'
                    : 'border-ink/15 text-ink/70 hover:border-ink/40 hover:text-ink',
                )}
                style={active ? { background: color } : undefined}
              >
                {it.name}
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
