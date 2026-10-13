import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, MapPin, Navigation, Phone, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { Banner, IconFacebook, IconInstagram, IconTikTok, Star, StarRule } from '@/components/ui'
import { BRAND_LINE, CONTACT, HOURS, TIMEZONE } from '@/data'
import { getOpenStatus, nowIn, parseHours, type OpenStatus } from '@/lib/hours'
import { INTRO_KEY } from '@/lib/intro'
import { cn } from '@/lib/utils'

/**
 * /links — la tarjeta digital. Es lo que abren el QR impreso y la tarjeta NFC.
 * Página suelta: App.tsx no le pone intro, nav ni footer, y tampoco carga
 * Stripe.js aquí. Móvil primero (casi todos llegan escaneando).
 */

type Lang = 'en' | 'es'
const LANG_KEY = 'hoc_links_lang'
const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://highoctaneco.com').replace(/\/+$/, '')
const WEEK = HOURS.map((row) => parseHours(row.h))

function timeLabel(min: number, lang: Lang) {
  const h24 = Math.floor(min / 60) % 24
  const m = min % 60
  const h12 = h24 % 12 || 12
  const mm = m ? `:${String(m).padStart(2, '0')}` : ''
  const am = h24 < 12
  // espacio duro: "7 PM" nunca se parte en dos renglones
  return `${h12}${mm} ${lang === 'en' ? (am ? 'AM' : 'PM') : am ? 'a.m.' : 'p.m.'}`
}

// "a las 7 p.m." pero "a la 1 p.m."
const esAt = (min: number) => `${(Math.floor(min / 60) % 12 || 12) === 1 ? 'a la' : 'a las'} ${timeLabel(min, 'es')}`

const COPY = {
  en: {
    title: 'High Octane Coffee | Menu, Hours & Directions · Monroe, NC',
    description:
      "Order Real Colombian coffee online, see the café menu, call us, get directions and check today's hours. 114 Lancaster Ave, Monroe, NC.",
    language: 'Language',
    links: 'Links',
    order: ['Order coffee online', 'Whole bean or ground, shipped to your door'],
    menu: ['See the menu', 'Coffee, waffles, sandwiches and ice cream'],
    call: 'Call us',
    directions: 'Directions',
    review: ['Leave us a Google review', 'It takes a minute and helps us a lot'],
    newTab: '(opens in a new tab)',
    hours: 'Hours',
    today: 'Today',
    closedDay: 'Closed',
    days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    openNow: 'Open now',
    closingSoon: 'Closing soon',
    closed: 'Closed',
    closesAt: (m: number) => `Closes at ${timeLabel(m, 'en')}`,
    opensToday: (m: number) => `Opens today at ${timeLabel(m, 'en')}`,
    opensTomorrow: (m: number) => `Opens tomorrow at ${timeLabel(m, 'en')}`,
    opensOn: (day: string, m: number) => `Opens ${day} at ${timeLabel(m, 'en')}`,
  },
  es: {
    title: 'High Octane Coffee | Menú, horario y cómo llegar · Monroe, NC',
    description:
      'Compra café colombiano en línea, mira el menú de la cafetería, llámanos, encuentra cómo llegar y revisa el horario de hoy. 114 Lancaster Ave, Monroe, NC.',
    language: 'Idioma',
    links: 'Enlaces',
    order: ['Compra café en línea', 'En grano o molido, te lo enviamos a casa'],
    menu: ['Mira el menú', 'Café, waffles, sándwiches y helados'],
    call: 'Llámanos',
    directions: 'Cómo llegar',
    review: ['Déjanos una reseña en Google', 'Te toma un minuto y nos ayuda muchísimo'],
    newTab: '(se abre en otra pestaña)',
    hours: 'Horario',
    today: 'Hoy',
    closedDay: 'Cerrado',
    days: ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'],
    openNow: 'Abierto ahora',
    closingSoon: 'Cierra pronto',
    closed: 'Cerrado',
    closesAt: (m: number) => `Cierra ${esAt(m)}`,
    opensToday: (m: number) => `Abre hoy ${esAt(m)}`,
    opensTomorrow: (m: number) => `Abre mañana ${esAt(m)}`,
    opensOn: (day: string, m: number) => `Abre el ${day.toLowerCase()} ${esAt(m)}`,
  },
}
type Copy = (typeof COPY)[Lang]

function readLang(): Lang {
  try {
    return localStorage.getItem(LANG_KEY) === 'es' ? 'es' : 'en'
  } catch {
    return 'en'
  }
}

/** Hora de la tienda; se refresca sola y al volver a la pestaña. */
function useStoreClock() {
  const [now, setNow] = useState(() => nowIn(TIMEZONE))
  useEffect(() => {
    const tick = () => setNow(nowIn(TIMEZONE))
    const id = window.setInterval(tick, 30_000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return now
}

/** Título, descripción y OG propios mientras se está en /links; se restauran al salir. */
function usePageMeta(t: Copy, lang: Lang) {
  useEffect(() => {
    const prevTitle = document.title
    const prevLang = document.documentElement.lang
    const restore: Array<() => void> = []
    const set = (attr: 'name' | 'property', key: string, value: string) => {
      let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
      if (el) {
        const prev = el.getAttribute('content')
        restore.push(() => (prev === null ? el!.removeAttribute('content') : el!.setAttribute('content', prev)))
      } else {
        el = document.createElement('meta')
        el.setAttribute(attr, key)
        document.head.appendChild(el)
        const created = el
        restore.push(() => created.remove())
      }
      el.setAttribute('content', value)
    }

    document.title = t.title
    document.documentElement.lang = lang
    set('name', 'description', t.description)
    set('property', 'og:title', t.title)
    set('property', 'og:description', t.description)
    set('property', 'og:url', `${SITE_URL}/links`)
    set('property', 'og:image', `${SITE_URL}/img/og-image.jpg`)
    set('property', 'og:locale', lang === 'es' ? 'es_US' : 'en_US')
    set('name', 'twitter:title', t.title)
    set('name', 'twitter:description', t.description)
    set('name', 'twitter:image', `${SITE_URL}/img/og-image.jpg`)

    return () => {
      document.title = prevTitle
      document.documentElement.lang = prevLang
      restore.reverse().forEach((fn) => fn())
    }
  }, [t, lang])
}

export default function Links() {
  const [lang, setLang] = useState<Lang>(readLang)
  const t = COPY[lang]
  const now = useStoreClock()
  const status = getOpenStatus(WEEK, now)
  usePageMeta(t, lang)

  // Quien llega por el QR ya vio la marca: si de aquí pasa al sitio, que no
  // le toque la intro de carga de la portada.
  useEffect(() => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* ignore */
    }
  }, [])

  const choose = (l: Lang) => {
    setLang(l)
    try {
      localStorage.setItem(LANG_KEY, l)
    } catch {
      /* ignore */
    }
  }

  return (
    <main className="min-h-svh bg-white-cool text-ink [-webkit-tap-highlight-color:transparent] md:bg-white-2 md:px-6 md:py-14">
      <style>{`
        @keyframes lk-rise { from { opacity: 0; transform: translateY(10px); } }
        @media (prefers-reduced-motion: no-preference) {
          .lk-rise { animation: lk-rise 560ms cubic-bezier(0.16, 1, 0.3, 1) 80ms both; }
        }
      `}</style>

      <div className="mx-auto w-full max-w-[460px] bg-white-cool md:rounded-sm md:border-2 md:border-ink md:shadow-[0_6px_0_0_var(--color-ink)]">
        {/* ── Cabecera: la franja verde de la bolsa ── */}
        <header className="ink-fill bg-green-deep px-5 pb-8 text-center text-white-cool">
          <div className="flex justify-end pt-[max(0.75rem,env(safe-area-inset-top))]">
            <LangToggle lang={lang} label={t.language} onChange={choose} />
          </div>

          {/* El logo (1000×1000) trae mucho margen transparente; el sello ocupa
              ~x 183–842, y 224–776. La caja recorta a ese sello + un respiro. */}
          <div className="mx-auto aspect-[699/592] w-[min(200px,54vw)] overflow-hidden drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)]">
            <picture className="block">
              <source type="image/webp" srcSet="/img/logo.webp" />
              <img
                src="/img/logo.png"
                alt=""
                width={1000}
                height={1000}
                fetchPriority="high"
                // maxWidth en línea: el "img { max-width: 100% }" global le gana a las utilidades
                style={{ maxWidth: 'none' }}
                className="ml-[-23.32%] mt-[-29.18%] h-auto w-[143.06%]"
              />
            </picture>
          </div>

          <h1 className="font-display ink-rough misreg mt-3 text-balance text-[clamp(1.45rem,6.6vw,1.8rem)] uppercase leading-[1.05]">
            High Octane Coffee
          </h1>

          <Banner
            color="var(--color-white-cool)"
            className="mt-4 max-w-full px-7 text-[0.74rem] leading-[1.35] text-green-deep"
          >
            <span className="text-balance">{BRAND_LINE}</span>
          </Banner>

          <div className="mt-5">
            <StatusStamp status={status} t={t} />
          </div>
        </header>

        <div className="lk-rise px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-7">
          {/* ── Acciones, en el orden que pidió el cliente ── */}
          <nav aria-label={t.links}>
            <ul className="space-y-3">
              <li>
                <Action to="/coffee" primary icon={<ShoppingBag />} label={t.order[0]} sub={t.order[1]} />
              </li>
              <li>
                <Action to="/menu" icon={<UtensilsCrossed />} label={t.menu[0]} sub={t.menu[1]} />
              </li>
              <li>
                <Action href={CONTACT.phoneHref} icon={<Phone />} label={t.call} sub={CONTACT.phone} />
              </li>
              <li>
                <Action
                  href={CONTACT.directions}
                  external={t.newTab}
                  icon={<Navigation />}
                  label={t.directions}
                  sub={CONTACT.address}
                />
              </li>
              <li>
                <ul className="grid grid-cols-3 gap-3">
                  {[
                    { name: 'Instagram', href: CONTACT.instagram, icon: <IconInstagram /> },
                    { name: 'Facebook', href: CONTACT.facebook, icon: <IconFacebook /> },
                    { name: 'TikTok', href: CONTACT.tiktok, icon: <IconTikTok /> },
                  ].map((s) => (
                    <li key={s.name}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener"
                        className={cn(PRESSABLE, SECONDARY, 'min-h-[72px] flex-col justify-center gap-1.5 px-1')}
                      >
                        <span className="text-green">{s.icon}</span>
                        <span className="font-mono text-[0.8rem] font-semibold uppercase tracking-[0.1em]">{s.name}</span>
                        <span className="sr-only"> {t.newTab}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
              <li>
                <Action
                  href={CONTACT.googleReview}
                  external={t.newTab}
                  icon={<Star className="h-5 w-5 text-honey" />}
                  label={t.review[0]}
                  sub={t.review[1]}
                />
              </li>
            </ul>
          </nav>

          <StarRule className="mt-12" />

          {/* ── Horario + dirección ── */}
          <section aria-labelledby="lk-hours" className="mt-8">
            <h2 id="lk-hours" className="font-display text-[1.5rem] uppercase leading-none">
              {t.hours}
            </h2>
            <table className="font-mono mt-4 w-full border-t-2 border-ink text-[1rem]">
              <tbody>
                {HOURS.map((row, i) => {
                  const isToday = i === now.day
                  const h = WEEK[i]
                  return (
                    <tr
                      key={row.d}
                      aria-current={isToday ? 'date' : undefined}
                      className={cn('border-b border-ink/15', isToday ? 'bg-green/[0.08] text-green-deep' : 'text-ink/80')}
                    >
                      <th scope="row" className={cn('py-3 pl-3 text-left uppercase tracking-[0.1em]', isToday ? 'font-semibold' : 'font-medium')}>
                        {t.days[i]}
                        {isToday && (
                          <span className="ml-2 rounded-sm bg-green px-1.5 py-0.5 align-[2px] text-[0.7rem] tracking-[0.14em] text-white-cool">
                            {t.today}
                          </span>
                        )}
                      </th>
                      <td className={cn('py-3 pr-3 text-right tabular-nums', isToday && 'font-semibold')}>
                        {h ? `${timeLabel(h.open, lang)} – ${timeLabel(h.close, lang)}` : t.closedDay}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <address className="mt-6 space-y-3 text-[1.02rem] not-italic">
              <p className="flex items-start gap-3">
                <MapPin aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-green" />
                <span className="select-text">{CONTACT.address}</span>
              </p>
              <p className="flex items-start gap-3">
                <Phone aria-hidden className="mt-0.5 h-5 w-5 shrink-0 text-green" />
                <span className="select-all tabular-nums">{CONTACT.phone}</span>
              </p>
            </address>
          </section>

          <footer className="mt-10 flex justify-center">
            <Link
              to="/"
              className="font-mono inline-flex min-h-12 items-center px-4 text-[0.85rem] font-semibold uppercase tracking-[0.18em] text-green underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green"
            >
              highoctaneco.com
            </Link>
          </footer>
        </div>
      </div>
    </main>
  )
}

/* ── Piezas ── */

// Bloque impreso que se hunde al tocarlo (la sombra dura baja con él).
const PRESSABLE =
  'flex w-full items-center rounded-sm border-2 select-none touch-manipulation [-webkit-touch-callout:none] transition-[transform,box-shadow,background-color] duration-100 ease-out active:translate-y-[3px] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-green'
const PRIMARY =
  'border-green-deep bg-green text-white-cool shadow-[0_4px_0_0_var(--color-green-deep)] hover:bg-green-lit active:shadow-[0_1px_0_0_var(--color-green-deep)]'
const SECONDARY =
  'border-ink bg-white-cool text-ink shadow-[0_4px_0_0_var(--color-ink)] hover:bg-white-2 active:shadow-[0_1px_0_0_var(--color-ink)]'

function Action({
  to,
  href,
  external,
  primary,
  icon,
  label,
  sub,
}: {
  to?: string
  href?: string
  external?: string // texto para lectores de pantalla: "(se abre en otra pestaña)"
  primary?: boolean
  icon: ReactNode
  label: string
  sub: string
}) {
  const className = cn(PRESSABLE, primary ? PRIMARY : SECONDARY, 'min-h-[72px] gap-4 px-4 py-3 text-left')
  const body = (
    <>
      <span className={cn('grid shrink-0 place-items-center [&>svg]:h-6 [&>svg]:w-6', primary ? 'text-white-cool' : 'text-green')} aria-hidden>
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="font-display block text-[1.08rem] uppercase leading-[1.15]">{label}</span>
        <span className={cn('mt-1 block text-[0.94rem] leading-snug', primary ? 'text-white-cool/85' : 'text-ink/65')}>{sub}</span>
      </span>
      {external && <ArrowUpRight aria-hidden className="h-5 w-5 shrink-0 opacity-45" />}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={className}>
        {body}
      </Link>
    )
  }
  return (
    <a href={href} className={className} {...(external ? { target: '_blank', rel: 'noopener' } : {})}>
      {body}
      {external && <span className="sr-only"> {external}</span>}
    </a>
  )
}

function StatusStamp({ status, t }: { status: OpenStatus; t: Copy }) {
  let label = t.closed
  let detail = ''
  if (status.open) {
    label = status.closingSoon ? t.closingSoon : t.openNow
    detail = t.closesAt(status.closesAt)
  } else if (status.opensAt !== null) {
    detail =
      status.inDays === 0
        ? t.opensToday(status.opensAt)
        : status.inDays === 1
          ? t.opensTomorrow(status.opensAt)
          : t.opensOn(t.days[status.day], status.opensAt)
  }

  return (
    <p
      role="status"
      className={cn(
        'inline-flex min-h-11 flex-wrap items-center justify-center gap-x-3 gap-y-0.5 rounded-[1.4rem] px-5 py-2',
        status.open ? 'bg-white-cool text-green-deep' : 'border border-white-cool/50 text-white-cool',
      )}
    >
      <span
        aria-hidden
        className={cn('h-2.5 w-2.5 shrink-0 rounded-full', status.open ? 'bg-green-lit' : 'border-2 border-white-cool/80')}
      />
      <span className="font-mono text-[0.84rem] font-semibold uppercase tracking-[0.16em]">{label}</span>
      {detail && <span className="text-[0.96rem]">{detail}</span>}
    </p>
  )
}

function LangToggle({ lang, label, onChange }: { lang: Lang; label: string; onChange: (l: Lang) => void }) {
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-full border border-white-cool/40 p-1">
      {(['en', 'es'] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => onChange(l)}
          className={cn(
            // 40 px visibles; el ::before lo lleva a 48 px de alto para el dedo
            'font-mono relative h-10 min-w-12 rounded-full px-3 text-[0.8rem] font-semibold uppercase tracking-[0.16em] select-none touch-manipulation transition-colors duration-150 before:absolute before:inset-x-0 before:-inset-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white-cool',
            lang === l ? 'bg-white-cool text-green-deep' : 'text-white-cool/80 hover:text-white-cool',
          )}
        >
          <span aria-hidden>{l.toUpperCase()}</span>
          <span className="sr-only">{l === 'en' ? 'English' : 'Español'}</span>
        </button>
      ))}
    </div>
  )
}
