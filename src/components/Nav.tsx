import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X, Phone, ShoppingBag, ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { CONTACT } from '@/data'
import { INTRO_HANDOFF, introWillRun } from '@/lib/intro'
import { formatUSD, useCart } from '@/lib/cart'

const HOME_LINKS = [
  ['Coffee', '/coffee'],
  ['Menu', '/menu'],
  ['Merch', '/merch'],
  ['Origin', '/#origin'],
  ['Visit Us', '/#cafe'],
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [miniOpen, setMiniOpen] = useState(false)
  const [logoReady, setLogoReady] = useState(() => !introWillRun())
  const [activeSection, setActiveSection] = useState<string>('')
  const { count, subtotal, lines } = useCart()
  const location = useLocation()

  // treat any non-home route (or scrolled on home) as "solid nav"
  const solid = scrolled || location.pathname !== '/'

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    const onHandoff = () => setLogoReady(true)
    window.addEventListener(INTRO_HANDOFF, onHandoff)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener(INTRO_HANDOFF, onHandoff)
    }
  }, [])

  /* Scroll-spy: en la home track cuál sección (#origin, #cafe, #coffee,
     #merch) está actualmente en el viewport para marcar el link
     correspondiente en la nav. IntersectionObserver es eficiente y
     no impacta scroll performance. */
  useEffect(() => {
    if (location.pathname !== '/') { setActiveSection(''); return }
    const ids = ['coffee', 'origin', 'merch', 'cafe']
    const observer = new IntersectionObserver(
      (entries) => {
        // Escoger la sección con mayor intersección visible
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length === 0) return
        const top = visible.reduce((a, b) =>
          a.intersectionRatio > b.intersectionRatio ? a : b,
        )
        setActiveSection(top.target.id)
      },
      // rootMargin negativo arriba: activamos la sección cuando su
      // parte superior ya cruzó el 30% del viewport (evita flicker).
      { threshold: [0.15, 0.35, 0.55], rootMargin: '-30% 0px -30% 0px' },
    )
    const seen: Element[] = []
    ids.forEach((id) => {
      const el = document.getElementById(id)
      if (el) { observer.observe(el); seen.push(el) }
    })
    return () => seen.forEach((el) => observer.unobserve(el))
  }, [location.pathname])

  /* Compute active state per link */
  const isActive = (href: string): boolean => {
    // routes
    if (href.startsWith('/coffee')) return location.pathname.startsWith('/coffee')
    if (href.startsWith('/merch'))  return location.pathname.startsWith('/merch')
    // hash anchors — only active on the home page
    if (href === '/#origin') return location.pathname === '/' && activeSection === 'origin'
    if (href === '/#cafe')   return location.pathname === '/' && activeSection === 'cafe'
    return false
  }

  return (
    <>
      <nav
        className={cn(
          'fixed inset-x-0 top-0 z-[100] flex h-[88px] items-center justify-between px-[5vw] transition-all duration-500',
          // overflow-visible permite que el logo (medallón circular) se
          // desborde hacia abajo sin agrandar la barra oscura — el efecto
          // "broche" que usan marcas premium, mantiene el nav compacto.
          'overflow-visible',
          solid ? 'bg-ink/92 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.8)] backdrop-blur-xl' : 'bg-transparent',
        )}
      >
        <Link to="/" aria-label="High Octane Coffee — home" className="group flex items-center">
          <img
            id="navLogo"
            src="/img/logo.webp"
            alt="High Octane Coffee"
            className={cn(
              // Logo agrandado: 96px móvil / 128px desktop. Como el nav
              // sigue a 88px, el logo se derrama ~4px arriba y 8-40px
              // abajo del strip, quedando como un medallón montado.
              'h-24 w-auto drop-shadow-[0_4px_12px_rgba(0,0,0,0.65)] transition-[opacity,transform] duration-200 group-hover:scale-105 md:h-32',
              logoReady ? 'opacity-100' : 'opacity-0',
            )}
          />
        </Link>

        <ul className="hidden items-center gap-8 lg:flex">
          {HOME_LINKS.map(([label, href]) => (
            <li key={href}>
              <NavLink href={href} active={isActive(href)}>{label}</NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-4">
          <a
            href={CONTACT.phoneHref}
            aria-label={`Main shop phone ${CONTACT.phone}`}
            className="font-mono hidden flex-col items-end leading-tight md:flex"
          >
            <span className="text-[0.66rem] font-semibold uppercase tracking-[0.22em] text-white-cool/55 [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">
              Main Shop
            </span>
            <span className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[0.85rem] font-semibold tracking-wide text-green-lit [text-shadow:0_1px_3px_rgba(0,0,0,0.5)]">
              <Phone className="h-3.5 w-3.5" />
              {CONTACT.phone}
            </span>
          </a>

          {/* cart */}
          <div
            className="relative"
            onMouseEnter={() => count > 0 && setMiniOpen(true)}
            onMouseLeave={() => setMiniOpen(false)}
          >
            <Link
              to="/cart"
              aria-label={`Your cart with ${count} items`}
              className="relative flex items-center gap-2 rounded-full px-3 py-2 text-white-cool transition-colors hover:bg-white-cool/10"
            >
              <div className="relative">
                <ShoppingBag className="h-5 w-5" />
                {count > 0 && (
                  <span className="font-mono absolute -right-2 -top-1.5 grid h-4 min-w-[18px] place-items-center rounded-full bg-green px-1 text-[0.6rem] font-bold text-white-cool">
                    {count}
                  </span>
                )}
              </div>
              <span className="font-mono whitespace-nowrap text-[0.6rem] font-semibold uppercase tracking-[0.14em] [text-shadow:0_1px_3px_rgba(0,0,0,0.5)] md:text-[0.72rem] md:tracking-[0.16em]">
                Your Cart
              </span>
            </Link>

            {/* hover mini-cart */}
            <AnimatePresence>
              {miniOpen && count > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute right-0 top-full mt-2 hidden w-[320px] border-2 border-ink/15 bg-white-cool p-4 text-ink shadow-xl md:block"
                >
                  <div className="font-mono text-[0.62rem] uppercase tracking-[0.18em] text-ink/50">
                    {count} item{count === 1 ? '' : 's'} in your cart
                  </div>
                  <div className="mt-3 max-h-[260px] space-y-3 overflow-y-auto">
                    {lines.slice(0, 4).map((l) => (
                      <div key={l.id} className="flex items-start gap-3">
                        <img src={l.img} alt="" className="h-14 w-12 shrink-0 object-contain" />
                        <div className="min-w-0 flex-1">
                          <div className="font-display truncate text-sm uppercase leading-tight">{l.name}</div>
                          <div className="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-ink/55">
                            {l.variant}
                          </div>
                          <div className="font-mono mt-0.5 text-[0.68rem] text-ink/60">
                            {l.qty} × {formatUSD(l.unitPrice)}
                          </div>
                        </div>
                      </div>
                    ))}
                    {lines.length > 4 && (
                      <div className="font-mono text-center text-[0.62rem] uppercase tracking-[0.16em] text-ink/40">
                        + {lines.length - 4} more
                      </div>
                    )}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-ink/15 pt-3">
                    <span className="font-mono text-[0.66rem] uppercase tracking-[0.16em]">Subtotal</span>
                    <span className="font-display text-lg text-green">{formatUSD(subtotal)}</span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Link
                      to="/cart"
                      className="font-mono border-2 border-ink px-3 py-2 text-center text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink"
                    >
                      View
                    </Link>
                    <Link
                      to="/checkout"
                      className="font-mono flex items-center justify-center gap-1 bg-green px-3 py-2 text-center text-[0.66rem] font-bold uppercase tracking-[0.14em] text-white-cool"
                    >
                      Checkout <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/coffee"
            className="font-mono hidden whitespace-nowrap rounded-sm bg-green px-5 py-2.5 text-[0.78rem] font-bold uppercase tracking-[0.13em] text-white-cool shadow-[0_6px_0_-1px_rgba(14,61,27,0.6)] transition-transform hover:-translate-y-0.5 sm:inline-block"
          >
            Shop Coffee Varieties
          </Link>

          <button
            className="text-white-cool lg:hidden"
            aria-label="Menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[99] flex flex-col items-center justify-center gap-6 bg-ink lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {HOME_LINKS.map(([label, href]) => (
              <NavLink key={href} href={href} large onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
            <Link
              to="/cart"
              onClick={() => setOpen(false)}
              className="font-display text-3xl text-white-cool"
            >
              Your Cart {count > 0 && <span className="text-green">({count})</span>}
            </Link>
            <a
              href={CONTACT.phoneHref}
              onClick={() => setOpen(false)}
              className="mt-6 flex flex-col items-center"
              aria-label={`Main shop phone ${CONTACT.phone}`}
            >
              <span className="font-mono text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-white-cool/55">
                Main Shop
              </span>
              <span className="mt-1.5 inline-flex items-center gap-2 rounded-sm bg-green px-6 py-3 text-base font-bold tracking-wide text-white-cool">
                <Phone className="h-4 w-4" />
                {CONTACT.phone}
              </span>
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

function NavLink({
  href,
  children,
  large,
  active,
  onClick,
}: {
  href: string
  children: React.ReactNode
  large?: boolean
  active?: boolean
  onClick?: () => void
}) {
  // Route (/coffee, /merch) → RouterLink. Anchor (#origin, /#cafe) → plain <a>.
  // External URL (https://…) → <a target="_blank"> — usado por Food Menu que abre PDF externo.
  const isExternal = /^https?:\/\//.test(href)
  const isRoute = !isExternal && href.startsWith('/') && !href.includes('#')
  const cls = large
    ? cn(
        'font-display text-3xl transition-colors',
        active ? 'text-green-lit' : 'text-white-cool',
      )
    : cn(
        // Cliente pidió cambiar de font-mono (Oswald condensed uppercase)
        // a font-display (Alfa Slab One) — la misma tipografía chunky del
        // menú mobile. Sin uppercase, tracking normal, whitespace-nowrap
        // para evitar wraps ("Visit Us" es 2 palabras).
        'font-display group relative whitespace-nowrap text-[1.05rem] leading-none transition-colors [text-shadow:0_2px_6px_rgba(0,0,0,0.55)]',
        active ? 'text-green-lit' : 'text-white-cool/95 hover:text-white-cool',
      )
  const underline = !large ? (
    <span className={cn(
      'absolute -bottom-1.5 left-0 h-[2px] bg-green-lit transition-all duration-300',
      active ? 'w-full' : 'w-0 group-hover:w-full',
    )} />
  ) : null

  if (isRoute)
    return (
      <Link to={href} onClick={onClick} className={cls}>
        {children}
        {underline}
      </Link>
    )
  return (
    <a
      href={href}
      onClick={onClick}
      className={cls}
      {...(isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {children}
      {underline}
    </a>
  )
}
