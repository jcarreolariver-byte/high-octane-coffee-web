import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Reveal, Banner, StarRule } from '@/components/ui'

/**
 * 404 del SPA. El server sigue respondiendo /* → /index.html 200 (Netlify),
 * así que aquí marcamos noindex para que Google no guarde URLs inventadas
 * como si fueran páginas reales. Se quita al salir de la ruta.
 */
export default function NotFound() {
  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Page Not Found — High Octane Coffee'
    const robots = document.createElement('meta')
    robots.name = 'robots'
    robots.content = 'noindex'
    document.head.appendChild(robots)
    return () => {
      document.title = prevTitle
      robots.remove()
    }
  }, [])

  return (
    <main className="grain relative min-h-screen bg-white-cool pb-24 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-2xl text-center">
        <Reveal>
          <Banner>Page Not Found</Banner>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.4rem,5.5vw,4rem)] uppercase text-ink">
            Wrong Turn
          </h1>
        </Reveal>
        <Reveal delay={0.1}>
          <StarRule className="mx-auto mt-5 max-w-xs" />
        </Reveal>

        <Reveal delay={0.15}>
          <p className="mt-10 text-lg leading-relaxed text-ink/80">
            We couldn't find that page. It may have moved, or the link has a typo.
            The coffee is right where we left it, though.
          </p>
        </Reveal>

        <Reveal delay={0.22}>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              to="/"
              className="font-mono inline-flex items-center gap-2 border-2 border-ink px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-ink transition-transform hover:-translate-y-0.5"
            >
              ← Back to Home
            </Link>
            <Link
              to="/coffee"
              className="font-mono inline-flex items-center gap-2 bg-green px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white-cool transition-transform hover:-translate-y-0.5"
            >
              Shop Coffee →
            </Link>
          </div>
        </Reveal>
      </div>
    </main>
  )
}
