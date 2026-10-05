import { useEffect } from 'react'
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
import Checkout from './pages/Checkout'
import OrderSuccess from './pages/OrderSuccess'
import SubscriptionConfirmed from './pages/SubscriptionConfirmed'
import HeroPreview from './pages/HeroPreview'
import HeroPreviewJourney from './pages/HeroPreviewJourney'
import MenuPage from './pages/Menu'
import { CartProvider } from './lib/cart'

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
        <Preloader />
        <Nav />
        <SmoothScrollLinks />
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/coffee" element={<CoffeeShop />} />
          <Route path="/coffee/:slug" element={<CoffeeProduct />} />
          <Route path="/merch" element={<MerchShop />} />
          <Route path="/merch/:slug" element={<MerchProduct />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order/success/:id" element={<OrderSuccess />} />
          <Route path="/subscription-confirmed" element={<SubscriptionConfirmed />} />
          <Route path="/preview/hero-magazine" element={<HeroPreview />} />
          <Route path="/preview/hero-journey" element={<HeroPreviewJourney />} />
          <Route path="*" element={<Home />} />
        </Routes>
        <Footer />
      </CartProvider>
    </BrowserRouter>
  )
}
