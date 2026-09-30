import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Reveal, Banner, StarRule } from '@/components/ui'
import { formatUSD, useCart } from '@/lib/cart'

type OrderPreview = {
  id: number
  status: string
  total: string
  shipping_total: string
  currency: string
  billing_email: string
  billing_name: string
  line_items: { name: string; quantity: number; total: string }[]
}

export default function OrderSuccess() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const key = params.get('key') || ''
  const { clear } = useCart()

  const [order, setOrder] = useState<OrderPreview | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id || !key) {
      setError('Missing order reference.')
      return
    }
    fetch(`/api/order/${id}?key=${encodeURIComponent(key)}`)
      .then(async (r) => {
        if (!r.ok) throw new Error((await r.text()) || `HTTP ${r.status}`)
        return r.json()
      })
      .then((d: OrderPreview) => {
        setOrder(d)
        // El carrito ya se pagó — lo vaciamos.
        clear()
      })
      .catch((err) => setError((err as Error).message))
  }, [id, key, clear])

  return (
    <main className="grain relative min-h-screen bg-white-cool pb-24 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-3xl text-center">
        <Reveal>
          <Banner>Order Received</Banner>
        </Reveal>
        <Reveal delay={0.05}>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2.4rem,5.5vw,4rem)] uppercase text-ink">
            Fuel Delivered
          </h1>
        </Reveal>
        <Reveal delay={0.1}>
          <StarRule className="mx-auto mt-5 max-w-xs" />
        </Reveal>

        {error && (
          <div className="mt-12 border-2 border-dashed border-red-700/40 bg-white-2 p-8">
            <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-red-700">
              We couldn't load your order details
            </div>
            <p className="mt-3 text-base text-ink/70">{error}</p>
            <p className="mt-4 text-base text-ink/65">
              Your payment may have gone through — check your email for a confirmation from WooPayments.
            </p>
          </div>
        )}

        {!error && !order && (
          <p className="font-mono mt-16 text-[0.72rem] uppercase tracking-[0.16em] text-ink/50">
            Loading your order…
          </p>
        )}

        {order && (
          <Reveal delay={0.15}>
            <div className="mt-12 border-2 border-ink/15 bg-white-2 p-8 text-left">
              <div className="font-mono flex items-baseline justify-between text-[0.66rem] uppercase tracking-[0.2em] text-ink/55">
                <span>Order #{order.id}</span>
                <span className={order.status === 'processing' || order.status === 'completed' ? 'text-green' : ''}>
                  {order.status}
                </span>
              </div>

              <div className="my-5 border-t border-dashed border-ink/20" />

              <ul className="space-y-2">
                {order.line_items.map((li, i) => (
                  <li key={i} className="flex items-baseline justify-between">
                    <div className="font-display text-lg text-ink">
                      {li.name}
                      <span className="font-mono ml-2 text-[0.66rem] uppercase text-ink/50">× {li.quantity}</span>
                    </div>
                    <div className="font-display text-ink">${li.total}</div>
                  </li>
                ))}
              </ul>

              <div className="my-4 border-t border-dashed border-ink/20" />

              {Number(order.shipping_total) > 0 && (
                <div className="flex items-baseline justify-between py-1">
                  <div className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-ink/60">Shipping</div>
                  <div className="font-display text-ink">${order.shipping_total}</div>
                </div>
              )}
              <div className="mt-2 flex items-baseline justify-between">
                <div className="font-mono text-sm uppercase tracking-[0.14em] text-ink">Total</div>
                <div className="font-display text-2xl text-green">{formatUSD(Number(order.total))}</div>
              </div>

              <div className="my-6 border-t border-dashed border-ink/20" />
              <p className="font-mono text-[0.66rem] uppercase tracking-[0.14em] text-ink/60">
                Confirmation sent to {order.billing_email}
              </p>
            </div>
          </Reveal>
        )}

        <Reveal delay={0.2}>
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
              Keep Shopping →
            </Link>
          </div>
        </Reveal>
      </div>
    </main>
  )
}
