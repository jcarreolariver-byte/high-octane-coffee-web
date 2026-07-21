import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/* ── Scroll reveal (fade + rise) ── */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
}: {
  children: ReactNode
  className?: string
  delay?: number
  y?: number
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay }}
    >
      {children}
    </motion.div>
  )
}

/* ── Star ── */
export function Star({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2l2.9 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77 5.82 21l1.18-6.88-5-4.87 7.1-1.01L12 2z" />
    </svg>
  )
}

/* ── Star divider row ── */
export function StarRule({ className, color = 'var(--color-green)' }: { className?: string; color?: string }) {
  return (
    <div className={cn('flex items-center justify-center gap-3', className)} style={{ color }}>
      <span className="h-px w-16 bg-current opacity-60" />
      <Star className="h-3.5 w-3.5" />
      <span className="h-px w-16 bg-current opacity-60" />
    </div>
  )
}

/* ── Menu-style green banner with notched ends + stars ── */
export function Banner({
  children,
  className,
  color = 'var(--color-green)',
}: {
  children: ReactNode
  className?: string
  color?: string
}) {
  return (
    <span
      className={cn(
        'font-mono ink-rough inline-flex items-center gap-3 px-6 py-2 text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-white-cool',
        className,
      )}
      style={{
        background: color,
        clipPath: 'polygon(0 0, 100% 0, calc(100% - 12px) 50%, 100% 100%, 0 100%, 12px 50%)',
      }}
    >
      <Star className="h-2.5 w-2.5 opacity-80" />
      {children}
      <Star className="h-2.5 w-2.5 opacity-80" />
    </span>
  )
}

/* ── Eyebrow / data label with tick ── */
export function Eyebrow({
  children,
  className,
  light,
}: {
  children: ReactNode
  className?: string
  light?: boolean
}) {
  return (
    <span
      className={cn('data-label inline-flex items-center gap-3', className)}
      style={light ? { color: 'var(--color-green-deep)' } : undefined}
    >
      <span className="h-px w-8" style={{ background: light ? 'var(--color-green-deep)' : 'var(--color-green)' }} />
      {children}
    </span>
  )
}

/* ── Octane gauge (fuel-instrument motif) ── */
export function OctaneGauge({ value, size = 84 }: { value: number; size?: number }) {
  const min = 80
  const max = 96
  const t = Math.max(0, Math.min(1, (value - min) / (max - min)))
  const ang = -90 + 180 * t
  const rad = (ang * Math.PI) / 180
  const cx = 50
  const cy = 54
  const r = 34
  const nx = cx + Math.sin(rad) * r
  const ny = cy - Math.cos(rad) * r
  const arcLen = 110 // approx half-circle path length for dash
  return (
    <svg viewBox="0 0 100 68" width={size} height={(size * 68) / 100} aria-label={`Octane ${value}`}>
      {/* ticks */}
      {Array.from({ length: 11 }).map((_, i) => {
        const a = (-90 + (180 * i) / 10) * (Math.PI / 180)
        const r1 = 40
        const r2 = i % 5 === 0 ? 33 : 36
        return (
          <line
            key={i}
            x1={cx + Math.sin(a) * r1}
            y1={cy - Math.cos(a) * r1}
            x2={cx + Math.sin(a) * r2}
            y2={cy - Math.cos(a) * r2}
            stroke="rgba(199,207,201,0.35)"
            strokeWidth={i % 5 === 0 ? 1.4 : 0.8}
          />
        )
      })}
      <path d="M12 54 A38 38 0 0 1 88 54" fill="none" stroke="rgba(199,207,201,0.18)" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M12 54 A38 38 0 0 1 88 54"
        fill="none"
        stroke="var(--color-green-lit)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={`${t * arcLen} 300`}
      />
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#F3F6F2" strokeWidth="2" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="3.4" fill="#F3F6F2" />
      <text x="50" y="66" textAnchor="middle" className="font-mono" fontSize="10" fill="rgba(199,207,201,0.85)" letterSpacing="1">
        OCT {value}
      </text>
    </svg>
  )
}

/* ── Horizontal instrument meter ── */
export function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono w-20 shrink-0 text-[0.6rem] uppercase tracking-[0.18em] text-chrome-dim">{label}</span>
      <div className="relative h-[6px] flex-1 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-green-deep to-green-lit"
          initial={{ width: 0 }}
          whileInView={{ width: `${value}%` }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
      <span className="font-mono w-7 shrink-0 text-right text-[0.62rem] text-chrome">{value}</span>
    </div>
  )
}

/* ── Marquee ── */
export function Marquee({ items }: { items: string[] }) {
  const row = (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {items.map((s, i) => (
        <span key={i} className="flex items-center gap-10 font-display text-lg uppercase tracking-tight text-white-cool">
          {s}
          <span className="text-white-cool/50">✦</span>
        </span>
      ))}
    </div>
  )
  return (
    <div className="relative flex overflow-hidden border-y-2 border-blackbrand bg-green py-3">
      <div className="flex animate-[marquee_28s_linear_infinite] whitespace-nowrap will-change-transform">
        {row}
        {row}
      </div>
      <style>{`@keyframes marquee{to{transform:translateX(-50%)}}`}</style>
    </div>
  )
}

/* ── Note pill ── */
export function Note({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <span
      className={cn(
        'font-mono rounded-full border px-2.5 py-1 text-[0.6rem] uppercase tracking-[0.12em]',
        dark ? 'border-white/15 bg-white/[0.04] text-white-cool' : 'border-black/15 text-ink',
      )}
    >
      {children}
    </span>
  )
}

/* ── Icons ── */
export function IconInstagram({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}
export function IconFacebook({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}
export function IconTikTok({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M16 3a5 5 0 0 0 5 5v3a8 8 0 0 1-5-1.8V15a6 6 0 1 1-6-6v3a3 3 0 1 0 3 3V3z" />
    </svg>
  )
}
