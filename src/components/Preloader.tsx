import { useEffect, useRef, useState } from 'react'
import { animate } from 'framer-motion'
import { INTRO_KEY, INTRO_HANDOFF, introWillRun } from '@/lib/intro'

export default function Preloader() {
  const [show, setShow] = useState(introWillRun())
  const [progress, setProgress] = useState(0)

  const logoRef = useRef<HTMLImageElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const uiRef = useRef<HTMLDivElement>(null)
  const progRef = useRef<ReturnType<typeof animate> | null>(null)
  const dismissed = useRef(false)

  useEffect(() => {
    if (!show) return
    document.body.style.overflow = 'hidden'

    if (logoRef.current) {
      animate(
        logoRef.current,
        { opacity: [0, 1], scale: [0.92, 1], y: [8, 0] },
        { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
      )
    }

    const prog = animate(0, 1, {
      duration: 1.5,
      ease: [0.4, 0, 0.15, 1],
      onUpdate: (v) => setProgress(v),
      onComplete: () => window.setTimeout(dismiss, 300),
    })
    progRef.current = prog

    const skip = () => dismiss()
    window.addEventListener('wheel', skip, { passive: true })
    window.addEventListener('touchstart', skip, { passive: true })
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      prog.stop()
      document.body.style.overflow = ''
      window.removeEventListener('wheel', skip)
      window.removeEventListener('touchstart', skip)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [show])

  function finish() {
    window.dispatchEvent(new Event(INTRO_HANDOFF))
    document.body.style.overflow = ''
    window.scrollTo(0, 0)
    requestAnimationFrame(() => setShow(false))
  }

  function dismiss() {
    if (dismissed.current) return
    dismissed.current = true
    progRef.current?.stop()
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* ignore */
    }
    if (bgRef.current) animate(bgRef.current, { opacity: 0 }, { duration: 0.5, ease: 'easeInOut' })
    if (uiRef.current) animate(uiRef.current, { opacity: 0, y: 12 }, { duration: 0.3 })

    const logo = logoRef.current
    const target = document.getElementById('navLogo')
    if (logo && target) {
      const lr = logo.getBoundingClientRect()
      const tr = target.getBoundingClientRect()
      const scale = tr.width / lr.width
      const dx = tr.left + tr.width / 2 - (lr.left + lr.width / 2)
      const dy = tr.top + tr.height / 2 - (lr.top + lr.height / 2)
      animate(logo, { x: dx, y: dy, scale }, { duration: 1, ease: [0.16, 1, 0.3, 1], onComplete: finish })
    } else {
      finish()
    }
  }

  if (!show) return null

  const pct = Math.round(progress * 100)

  return (
    <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden">
      <div ref={bgRef} className="absolute inset-0 bg-ink">
        <div className="pointer-events-none absolute left-1/2 top-1/2 h-[60vmin] w-[60vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-green/20 blur-[120px]" />
        <div className="grain pointer-events-none absolute inset-0" />
      </div>

      <img
        ref={logoRef}
        src="/img/logo.webp"
        alt="High Octane Coffee"
        style={{ opacity: 0, willChange: 'transform' }}
        className="relative z-10 w-[clamp(200px,30vw,320px)] drop-shadow-[0_20px_50px_rgba(0,0,0,0.6)]"
      />

      <div ref={uiRef} className="relative z-10 mt-8 flex w-[240px] flex-col items-center">
        <div className="relative h-3 w-full overflow-hidden rounded-full border border-white/20 bg-white/5">
          <div className="absolute inset-y-0 left-0 bg-green-lit" style={{ width: `${pct}%` }} />
        </div>
        <div className="font-mono mt-3 text-[0.7rem] uppercase tracking-[0.3em] text-white-cool/80">
          {pct >= 100 ? 'Fueled Up' : `Fueling · ${pct}%`}
        </div>
      </div>

      <div className="font-mono absolute bottom-8 text-[0.6rem] uppercase tracking-[0.28em] text-white-cool/35">
        Scroll to skip
      </div>
    </div>
  )
}
