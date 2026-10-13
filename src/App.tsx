import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import Preloader from './components/Preloader'
import Nav from './components/Nav'
import Footer from './components/Footer'
import Home from './pages/Home'
import CoffeeShop from './pages/CoffeeShop'
import CoffeeProduct from './pages/CoffeeProduct'
import MerchShop from './pages/MerchShop'
import MerchProduct from './pages/MerchProduct'
import Cart from './pages/Cart'
import OrderSuccess from './pages/OrderSuccess'
import SubscriptionConfirmed from './pages/SubscriptionConfirmed'
import MenuPage from './pages/Menu'
import Links from './pages/Links'
import ShippingReturns from './pages/ShippingReturns'
import Privacy from './pages/Privacy'
import Terms from './pages/Terms'
import NotFound from './pages/NotFound'
import { CartProvider } from './lib/cart'

// Checkout va en su propio chunk: importa @stripe/stripe-js, que inyecta
// Stripe.js (y su iframe antifraude) en cuanto se evalúa. Sólo se precarga en
// /cart (WarmCheckout), donde el siguiente paso es pagar; el resto del sitio
// no pide Stripe.
const loadCheckout = () => import('./pages/Checkout')
const Checkout = lazy(loadCheckout)

// /links es la tarjeta digital (QR + NFC): página suelta, sin intro, nav ni footer.
function useIsLinksCard() {
  const { pathname } = useLocation()
  return pathname.replace(/\/+$/, '').toLowerCase() === '/links'
}

function SiteChrome({ children }: { children: ReactNode }) {
  return useIsLinksCard() ? null : <>{children}</>
}

function WarmCheckout() {
  useEffect(() => {
    loadCheckout().catch(() => {})
  }, [])
  return null
}

// Si el chunk del checkout no carga (deploy nuevo, red caída), mensaje en la
// marca con "Reload" en vez de una página vacía. Recargar es lo único útil:
// React.lazy se queda con el import fallido.
class CheckoutBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="grain relative min-h-screen bg-white-cool pb-24 pt-32 text-ink md:pt-36">
        <div className="mx-auto w-[92vw] max-w-xl text-center">
          <h1 className="font-display display-tight ink-rough misreg text-[clamp(1.9rem,4.5vw,3rem)] uppercase text-ink">
            Something went wrong loading checkout
          </h1>
          <p className="mt-5 text-lg text-ink/75">Your cart is saved. Reload the page to try again.</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="font-mono mt-8 inline-flex items-center rounded-sm bg-green px-8 py-3.5 text-[0.78rem] font-bold uppercase tracking-[0.14em] text-white-cool shadow-[0_6px_0_-1px_rgba(14,61,27,0.5)] transition-transform hover:-translate-y-0.5"
          >
            Reload
          </button>
        </div>
      </main>
    )
  }
}

// Smooth-scroll for in-page hash links. Only intercept links to the CURRENT route.
function SmoothScrollLinks() {
  const location = useLocation()
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest('a[href*="#"]') as HTMLAnchorElement | null
      if (!a) return
      const url = new URL(a.href, window.location.href)
      // only intercept: (1) pure "#foo" on current page, or (2) "/#foo" while on "/"
      const samePath = url.pathname === location.pathname || (url.pathname === '/' && location.pathname === '/')
      if (!samePath) return
      const id = url.hash.replace(/^#/, '')
      if (!id) return
      const el = document.getElementById(id)
      if (!el) return
      e.preventDefault()
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [location.pathname])
  return null
}

// Canonical por ruta (https://highoctaneco.com/coffee/bourbon, etc.). Va aquí y
// no en index.html porque el SPA sirve el mismo HTML en todas las URLs: uno
// fijo a "/" le diría a Google que cada página es copia de la portada.
const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://highoctaneco.com').replace(/\/+$/, '')
function CanonicalLink() {
  const { pathname } = useLocation()
  useEffect(() => {
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.rel = 'canonical'
      document.head.appendChild(link)
    }
    link.href = SITE_URL + (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''))
  }, [pathname])
  return null
}

// Reset scroll to top on route change (unless it's a hash link)
function ScrollToTop() {
  const location = useLocation()
  useEffect(() => {
    if (!location.hash) window.scrollTo(0, 0)
  }, [location.pathname, location.hash])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        {/* letterpress rough-ink edge filter */}
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <filter id="inkRough" x="-6%" y="-6%" width="112%" height="112%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
        <SiteChrome>
          <Preloader />
          <Nav />
        </SiteChrome>
        <SmoothScrollLinks />
        <ScrollToTop />
        <CanonicalLink />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/coffee" element={<CoffeeShop />} />
          <Route path="/coffee/:slug" element={<CoffeeProduct />} />
          <Route path="/merch" element={<MerchShop />} />
          <Route path="/merch/:slug" element={<MerchProduct />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/links" element={<Links />} />
          <Route path="/shipping-returns" element={<ShippingReturns />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route
            path="/cart"
            element={
              <>
                <Cart />
                <WarmCheckout />
              </>
            }
          />
          <Route
            path="/checkout"
            element={
              <CheckoutBoundary>
                <Suspense fallback={<main className="min-h-screen bg-white-cool" />}>
                  <Checkout />
                </Suspense>
              </CheckoutBoundary>
            }
          />
          <Route path="/order/success/:id" element={<OrderSuccess />} />
          <Route path="/subscription-confirmed" element={<SubscriptionConfirmed />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <SiteChrome>
          <Footer />
        </SiteChrome>
      </CartProvider>
    </BrowserRouter>
  )
}
