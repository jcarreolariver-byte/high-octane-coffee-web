import type { CoffeeProduct } from '@/lib/catalog'

/**
 * Coffee ficha técnica — mirrors the boxed "spec table" printed on the new
 * bag design. Roast Level is shown as a 4-dot intensity meter — Medium sits
 * at 2/4 (●●○○), matching how the client wants the medium roast to read
 * visually (half-filled instead of majority-filled).
 */

const ROAST_LEVEL: Record<CoffeeProduct['roast'], number> = {
  Light: 1,
  Medium: 2,
  'Medium-Dark': 3,
  Dark: 4,
}

function RoastMeter({ level }: { level: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`Roast intensity ${level} of 4`}>
      {[1, 2, 3, 4].map((n) => {
        const filled = n <= level
        return (
          <span
            key={n}
            className="inline-block h-2 w-2 rounded-full transition-colors"
            style={{
              background: filled ? 'var(--color-green)' : 'transparent',
              border: '1.5px solid var(--color-green)',
            }}
          />
        )
      })}
    </div>
  )
}

type Row = { label: string; value: string; meter?: number }

export default function SpecSheet({ product }: { product: CoffeeProduct }) {
  const rows: Row[] = [
    { label: 'Roast Level', value: product.roast, meter: ROAST_LEVEL[product.roast] },
    { label: 'Origin', value: 'Quindío, Colombia' },
    { label: 'Process', value: product.process },
    { label: 'Altitude', value: product.altitude },
  ]

  return (
    <div className="border-2 border-ink/15 bg-white-2/40 p-4">
      <div className="font-mono mb-3 text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-ink/50">
        Spec Sheet
      </div>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between border-b border-dashed border-ink/15 pb-2">
            <dt className="font-mono text-[0.62rem] font-semibold uppercase tracking-[0.16em] text-ink/60">
              {r.label}
            </dt>
            <dd className="flex items-center gap-2">
              {r.meter !== undefined && <RoastMeter level={r.meter} />}
              <span className="font-mono text-[0.72rem] font-semibold uppercase tracking-[0.1em] text-ink">
                {r.value}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
