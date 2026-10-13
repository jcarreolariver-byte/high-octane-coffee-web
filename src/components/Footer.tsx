import { Link } from 'react-router-dom'
import { IconInstagram, IconFacebook, IconTikTok } from './ui'
import { CONTACT } from '@/data'

const LEGAL_LINKS = [
  { to: '/shipping-returns', label: 'Shipping & Returns' },
  { to: '/privacy', label: 'Privacy Policy' },
  { to: '/terms', label: 'Terms of Service' },
]

export default function Footer() {
  return (
    <footer className="bg-blackbrand py-14 text-white-cool">
      <div className="mx-auto grid w-[90vw] max-w-6xl grid-cols-1 gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <img src="/img/logo.webp" alt="High Octane Coffee" className="h-24 w-auto" />
          <p className="mt-4 max-w-xs text-base text-white-cool/70">
            Real Colombian Coffee Grown by Real Colombians. Coffee & community in Monroe, NC.
          </p>
          <div className="mt-6 flex gap-3">
            {[
              { href: CONTACT.instagram, icon: <IconInstagram className="h-4 w-4" /> },
              { href: CONTACT.facebook, icon: <IconFacebook className="h-4 w-4" /> },
              { href: CONTACT.tiktok, icon: <IconTikTok className="h-4 w-4" /> },
            ].map((s, i) => (
              <a
                key={i}
                href={s.href}
                target="_blank"
                rel="noopener"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white-cool/80 transition-colors hover:border-green hover:text-green-lit"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h4 className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-green-lit">Coffee</h4>
          <ul className="mt-4 space-y-2 text-sm text-white-cool/70">
            <li><a href="#lineup" className="hover:text-green-lit">Single Origin</a></li>
            <li><a href="#blends" className="hover:text-green-lit">Signature Blends</a></li>
            <li><a href="#origin" className="hover:text-green-lit">Our Origin</a></li>
            <li><a href="#merch" className="hover:text-green-lit">Gear &amp; Gifts</a></li>
          </ul>
        </div>

        <div>
          <h4 className="font-mono text-[0.68rem] uppercase tracking-[0.2em] text-green-lit">Visit</h4>
          <ul className="mt-4 space-y-2 text-sm text-white-cool/70">
            <li><a href={CONTACT.mapsQuery} target="_blank" rel="noopener" className="hover:text-green-lit">{CONTACT.address}</a></li>
            <li><a href={CONTACT.phoneHref} className="hover:text-green-lit">{CONTACT.phone}</a></li>
            <li><a href="#cafe" className="hover:text-green-lit">The Spot</a></li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-12 flex w-[90vw] max-w-6xl flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-[0.72rem] text-white-cool/45 md:flex-row">
        <span className="font-mono">© {new Date().getFullYear()} High Octane Coffee · Monroe, NC · Since 2023</span>
        <span className="font-mono">Fuel your day ✦ Real Colombian Coffee</span>
        <span className="font-mono">
          Developed by{' '}
          <a
            href="https://73solutions.com"
            target="_blank"
            rel="noopener"
            className="text-white-cool/70 hover:text-green-lit transition-colors"
          >
            73 Solutions
          </a>
        </span>
      </div>

      <nav
        aria-label="Store policies"
        className="font-mono mx-auto mt-4 flex w-[90vw] max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-1 text-[0.72rem] text-white-cool/45 md:justify-start"
      >
        {LEGAL_LINKS.map((l) => (
          <Link key={l.to} to={l.to} className="py-1 transition-colors hover:text-green-lit">
            {l.label}
          </Link>
        ))}
      </nav>
    </footer>
  )
}
