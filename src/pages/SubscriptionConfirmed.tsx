import { Link } from 'react-router-dom'
import { Reveal, Banner, StarRule } from '@/components/ui'

/**
 * Landing branded para cuando el suscriptor hace click en el email
 * de doble-opt-in de MailPoet. Configuramos en MailPoet → Settings →
 * Signup Confirmation → "After confirmation, subscribers will be
 * redirected to" → esta URL.
 */
export default function SubscriptionConfirmed() {
  return (
    <main className="grain relative min-h-screen bg-white-cool pb-24 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-2xl text-center">
        <Reveal>
          <Banner>Subscription Confirmed</Banner>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.4rem,5.5vw,4rem)] uppercase text-ink">
            You're In
          </h1>
        </Reveal>
        <Reveal delay={0.1}>
          <StarRule className="mx-auto mt-5 max-w-xs" />
        </Reveal>

        <Reveal delay={0.15}>
          <p className="mt-10 text-lg leading-relaxed text-ink/80">
            Thanks for confirming. You're now on the <strong className="text-green">High Octane Coffee</strong> waitlist —
            we'll let you know the moment the drop is ready.
          </p>
          <p className="font-script mt-4 text-2xl text-ink/70">
            Fuel up right ★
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
