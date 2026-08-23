import { useMemo, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Reveal, Banner, StarRule } from '@/components/ui'
import { formatUSD, useCart } from '@/lib/cart'
import { quoteShipping } from '@/lib/shipping'

const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY']

export default function Checkout() {
  const navigate = useNavigate()
  const { lines, subtotal, count, hasHydrated } = useCart()

  const [email, setEmail] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [address1, setAddress1] = useState('')
  const [address2, setAddress2] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('NC')
  const [postcode, setPostcode] = useState('')
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const totalQty = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines])
  const ship = useMemo(() => quoteShipping(postcode, 'US', totalQty), [postcode, totalQty])
  const shipCost = ship.available ? ship.cost : 0
  const preTaxTotal = subtotal + shipCost
  // NC tax ≈ 6.75%; the server is authoritative — this is just a visual hint.
  const taxPreview = state === 'NC' ? Number((subtotal * 0.0675).toFixed(2)) : 0
  const totalPreview = preTaxTotal + taxPreview

  const canSubmit =
    hasHydrated &&
    count > 0 &&
    !submitting &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    firstName.trim() &&
    lastName.trim() &&
    address1.trim() &&
    city.trim() &&
    state.trim() &&
    postcode.trim().length >= 5 &&
    ship.available

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setSubmitting(true)
    setError(null)

    const payload = {
      items: lines.map((l) => ({
        slug: l.productSlug,
        category: l.category,
        qty: l.qty,
      })),
      email: email.trim(),
      billing: {
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        address_1: address1.trim(),
        address_2: address2.trim(),
        city: city.trim(),
        state,
        postcode: postcode.trim(),
        country: 'US',
        phone: phone.trim(),
      },
      returnBase: window.location.origin,
    }

    try {
      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok || !data.ok || !data.payment_url) {
        throw new Error(data.error || data.message || `HTTP ${res.status}`)
      }
      // Redirigimos al pago de WooPayments. Después del pago, WC nos regresa
      // a /order/success/:id gracias al filter del plugin.
      window.location.href = data.payment_url
    } catch (err) {
      setError((err as Error).message || 'Something went wrong. Try again.')
      setSubmitting(false)
    }
  }

  if (hasHydrated && count === 0) {
    return (
      <main className="grain relative min-h-screen bg-white-cool pt-24 text-ink md:pt-28">
        <div className="mx-auto grid min-h-[60vh] w-[92vw] max-w-3xl place-items-center py-16 text-center">
          <div>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-ink/50">
              Your cart is empty
            </p>
            <Link
              to="/coffee"
              className="font-mono mt-6 inline-flex items-center gap-2 bg-green px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white-cool transition-transform hover:-translate-y-0.5"
            >
              Shop Coffee →
            </Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="grain relative min-h-screen bg-white-cool pb-24 pt-24 text-ink md:pt-28">
      <div className="mx-auto w-[92vw] max-w-5xl">
        <button
          onClick={() => navigate(-1)}
          className="font-mono mb-6 inline-flex items-center gap-1 text-[0.7rem] uppercase tracking-[0.18em] text-ink/60 transition-colors hover:text-green"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Back to Cart
        </button>

        <Reveal className="flex flex-col items-center text-center">
          <Banner>Checkout</Banner>
          <h1 className="font-display display-tight ink-rough misreg mt-5 text-[clamp(2rem,5vw,3.4rem)] uppercase text-ink">
            Almost There
          </h1>
          <StarRule className="mt-5 w-full max-w-xs" />
        </Reveal>

        <form onSubmit={onSubmit} className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-[1.4fr_1fr]">
          {/* --- Left: form --- */}
          <div className="space-y-6">
            <Section title="Contact">
              <Field label="Email" required>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className={inputCls}
                />
              </Field>
              <Field label="Phone (optional)">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  autoComplete="tel"
                  className={inputCls}
                />
              </Field>
            </Section>

            <Section title="Shipping Address">
              <div className="grid grid-cols-2 gap-3">
                <Field label="First Name" required>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    autoComplete="given-name"
                    className={inputCls}
                  />
                </Field>
                <Field label="Last Name" required>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    autoComplete="family-name"
                    className={inputCls}
                  />
                </Field>
              </div>
              <Field label="Street Address" required>
                <input
                  type="text"
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  required
                  autoComplete="address-line1"
                  className={inputCls}
                />
              </Field>
              <Field label="Apartment / Suite (optional)">
                <input
                  type="text"
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                  autoComplete="address-line2"
                  className={inputCls}
                />
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="City" required>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    autoComplete="address-level2"
                    className={inputCls}
                  />
                </Field>
                <Field label="State" required>
                  <select
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    required
                    autoComplete="address-level1"
                    className={inputCls}
                  >
                    {US_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="ZIP" required>
                  <input
                    type="text"
                    value={postcode}
                    onChange={(e) => setPostcode(e.target.value.replace(/[^\d-]/g, '').slice(0, 10))}
                    required
                    autoComplete="postal-code"
                    inputMode="numeric"
                    className={inputCls}
                  />
                </Field>
              </div>
              {postcode.trim().length >= 5 && (
                <p
                  className={
                    'font-mono text-[0.66rem] uppercase tracking-[0.16em] ' +
                    (ship.available && ship.free ? 'text-green' : 'text-ink/55')
                  }
                >
                  {ship.available ? `→ ${ship.label}` : `→ ${ship.reason}`}
                </p>
              )}
            </Section>
          </div>

          {/* --- Right: order summary --- */}
          <aside className="md:sticky md:top-24 md:self-start">
            <div className="border-2 border-ink/15 bg-white-2 p-6">
              <div className="font-mono mb-4 text-[0.66rem] uppercase tracking-[0.2em] text-ink/55">
                Order Summary
              </div>
              <div className="space-y-3">
                {lines.map((l) => (
                  <div key={l.id} className="flex items-start gap-3">
                    <img src={l.img} alt="" className="h-14 w-12 object-contain drop-shadow" />
                    <div className="min-w-0 flex-1">
                      <div className="font-display truncate text-sm uppercase text-ink">
                        {l.name}
                        <span className="font-mono ml-2 text-[0.62rem] text-ink/55">× {l.qty}</span>
                      </div>
                      <div className="font-mono text-[0.6rem] uppercase tracking-[0.14em] text-ink/50">
                        {l.variant}
                      </div>
                    </div>
                    <div className="font-display shrink-0 text-sm text-ink">
                      {formatUSD(l.unitPrice * l.qty)}
                    </div>
                  </div>
                ))}
              </div>

              <div className="my-5 border-t border-dashed border-ink/20" />
              <Row label="Subtotal" value={formatUSD(subtotal)} />
              <Row
                label="Shipping"
                value={ship.available ? (ship.free ? 'FREE' : formatUSD(shipCost)) : '—'}
                accent={ship.available && ship.free}
              />
              {taxPreview > 0 && (
                <Row label="Tax (est.)" value={formatUSD(taxPreview)} muted />
              )}
              <div className="my-3 border-t border-ink/25" />
              <Row label="Total" value={formatUSD(totalPreview)} big />

              {error && (
                <p className="font-mono mt-4 text-[0.66rem] uppercase tracking-[0.14em] text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!canSubmit}
                className="font-mono mt-6 w-full bg-green px-6 py-4 text-[0.78rem] font-bold uppercase tracking-[0.16em] text-white-cool transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {submitting ? 'Redirecting to Payment…' : 'Continue to Payment →'}
              </button>
              <p className="font-mono mt-3 text-center text-[0.6rem] uppercase tracking-[0.14em] text-ink/45">
                Secure payment via WooPayments · Test mode
              </p>
            </div>
          </aside>
        </form>
      </div>
    </main>
  )
}

/* ---------- small presentational helpers ---------- */
const inputCls =
  'font-mono w-full border-2 border-ink/20 bg-white-cool px-3 py-2.5 text-sm text-ink placeholder:text-ink/35 focus:border-green focus:outline-none'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="font-mono mb-3 text-[0.68rem] uppercase tracking-[0.2em] text-ink/55">
        {title}
      </div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

function Field({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <label className="block">
      <span className="font-mono block text-[0.62rem] uppercase tracking-[0.14em] text-ink/55">
        {label} {required && <span className="text-green">*</span>}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

function Row({
  label,
  value,
  big,
  muted,
  accent,
}: {
  label: string
  value: string
  big?: boolean
  muted?: boolean
  accent?: boolean
}) {
  return (
    <div
      className={
        'flex items-baseline justify-between ' + (big ? 'py-1' : 'py-0.5')
      }
    >
      <div
        className={
          'font-mono uppercase tracking-[0.14em] ' +
          (big ? 'text-sm text-ink' : muted ? 'text-[0.68rem] text-ink/45' : 'text-[0.68rem] text-ink/70')
        }
      >
        {label}
      </div>
      <div
        className={
          'font-display ' +
          (big ? 'text-2xl text-ink' : accent ? 'text-sm text-green' : muted ? 'text-sm text-ink/55' : 'text-sm text-ink')
        }
      >
        {value}
      </div>
    </div>
  )
}
