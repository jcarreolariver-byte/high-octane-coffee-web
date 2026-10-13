import { useEffect, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { Reveal, Banner, StarRule } from './ui'
import { CONTACT } from '@/data'

/**
 * Plantilla de las páginas legales (/shipping-returns, /privacy, /terms):
 * encabezado de la marca, índice corto, secciones numeradas y bloque de
 * contacto al final. El texto vive en cada página; aquí sólo el formato.
 *
 * Ancho de lectura: la columna de texto mide 33rem para quedar en 65–75
 * caracteres por línea con Barlow a 17px.
 */

export type LegalSection = { id: string; title: string; body: ReactNode }

// Estilos de texto largo (no hay @tailwindcss/typography en el proyecto).
const PROSE = [
  'marker:text-green',
  '[&_p]:mt-4 [&_p:first-child]:mt-0',
  '[&_ul]:mt-4 [&_ul]:list-disc [&_ul]:space-y-2.5 [&_ul]:pl-5 [&_li]:pl-1',
  '[&_strong]:font-semibold [&_strong]:text-ink',
  '[&_a]:font-medium [&_a]:text-green-deep [&_a]:underline [&_a]:decoration-green/40 [&_a]:underline-offset-[3px]',
  '[&_a:hover]:text-green [&_a:hover]:decoration-green',
].join(' ')

/** Correo del negocio, con mailto. */
export function EmailLink() {
  return <a href={CONTACT.emailHref}>{CONTACT.email}</a>
}

/** Título y descripción propios mientras se está en la página; se restauran al salir. */
function usePageMeta(title: string, description: string) {
  useEffect(() => {
    const prevTitle = document.title
    const meta = document.head.querySelector<HTMLMetaElement>('meta[name="description"]')
    const prevDesc = meta?.getAttribute('content') ?? null
    document.title = `${title} — High Octane Coffee`
    meta?.setAttribute('content', description)
    return () => {
      document.title = prevTitle
      if (meta && prevDesc !== null) meta.setAttribute('content', prevDesc)
    }
  }, [title, description])
}

/** Entrar directo a /privacy#cookies: el ancla no existe hasta que React pinta. */
function useScrollToHash() {
  const { hash } = useLocation()
  useEffect(() => {
    const id = decodeURIComponent(hash.replace(/^#/, ''))
    if (!id) return
    const t = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start' }), 60)
    return () => window.clearTimeout(t)
  }, [hash])
}

export default function LegalPage({
  title,
  description,
  updated,
  intro,
  sections,
  contactNote,
}: {
  title: string
  description: string
  updated: string
  intro: ReactNode
  sections: LegalSection[]
  contactNote: string
}) {
  usePageMeta(title, description)
  useScrollToHash()

  const all: LegalSection[] = [
    ...sections,
    {
      id: 'contact',
      title: 'Contact Us',
      body: (
        <>
          <p>{contactNote}</p>
          <dl className="mt-5 grid grid-cols-[4.5rem_1fr] items-baseline gap-x-4 gap-y-3 border-2 border-ink/15 bg-white-2 p-5">
            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-ink/50">Email</dt>
            <dd>
              <EmailLink />
            </dd>
            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-ink/50">Phone</dt>
            <dd>
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
            </dd>
            <dt className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-ink/50">Mail</dt>
            <dd>
              High Octane Coffee
              <br />
              {CONTACT.address}
            </dd>
          </dl>
        </>
      ),
    },
  ]

  return (
    <main className="grain relative min-h-screen bg-white-cool pb-24 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-[33rem]">
        <Reveal className="flex flex-col items-center text-center">
          <Banner>Store Policy</Banner>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.1rem,6.5vw,4rem)] uppercase text-ink">
            {title}
          </h1>
          <p className="font-mono mt-4 text-[0.72rem] uppercase tracking-[0.2em] text-ink/55">
            Last updated: {updated}
          </p>
          <StarRule className="mt-5 w-full max-w-xs" />
        </Reveal>

        <div className={PROSE + ' mt-10 text-[1.125rem] leading-[1.65] text-ink/85'}>{intro}</div>

        <nav aria-label="On this page" className="mt-10 border-2 border-ink/15 bg-white-2 px-5 py-5">
          <div className="font-mono text-[0.66rem] font-semibold uppercase tracking-[0.2em] text-ink/55">
            On this page
          </div>
          <ol className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {all.map((s, i) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="group flex items-baseline gap-3 py-1.5 text-[0.98rem] leading-snug text-ink/80 transition-colors hover:text-green"
                >
                  <span className="font-mono w-5 shrink-0 text-[0.7rem] tracking-[0.1em] text-green">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="underline decoration-transparent underline-offset-[3px] transition-colors group-hover:decoration-green/50">
                    {s.title}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-14">
          {all.map((s, i) => (
            <section
              key={s.id}
              id={s.id}
              aria-labelledby={`${s.id}-title`}
              className="mt-12 scroll-mt-28 border-t border-dashed border-ink/20 pt-10 first:mt-0 first:border-0 first:pt-0"
            >
              <div className="font-mono text-[0.7rem] font-semibold tracking-[0.22em] text-green">
                {String(i + 1).padStart(2, '0')}
              </div>
              <h2
                id={`${s.id}-title`}
                className="font-display mt-1.5 text-[clamp(1.3rem,3.4vw,1.65rem)] uppercase leading-[1.15] text-ink"
              >
                {s.title}
              </h2>
              <div className={PROSE + ' mt-4 text-[1.0625rem] leading-[1.7] text-ink/80'}>{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
