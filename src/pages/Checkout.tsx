import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js'
import type { StripeElementsOptions } from '@stripe/stripe-js'
import { Reveal, Banner, StarRule } from '@/components/ui'
import { formatUSD, lineOptions, useCart } from '@/lib/cart'
import { quoteShipping } from '@/lib/shipping'
import { getStripe } from '@/lib/stripe'
import { loadGoogleMaps, isGoogleMapsAvailable, MONROE_NC, haversineMiles, pickComponent } from '@/lib/google-maps'

const US_STATES = ['AL','AK','AZ','AR','CA','CO','CT','DE','DC','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY']

/**
 * Wrapper que provee el contexto de Stripe Elements. Necesita un `amount`
 * inicial (mode: 'payment' deferred) — usamos el subtotal del carrito. Después
 * llamamos elements.update() cuando cambien shipping/tax para reflejar el total.
 */
export default function Checkout() {
  const { subtotal, hasHydrated, count } = useCart()
  const stripePromise = useMemo(() => getStripe(), [])

  const initialAmountCents = Math.max(
    50, // Stripe mínimo para USD
    Math.round((subtotal || 30) * 100),
  )

  const options: StripeElementsOptions = useMemo(
    () => ({
      mode: 'payment',
      amount: initialAmountCents,
      currency: 'usd',
      locale: 'en',
      // Restringimos a 'card' para que coincida con el server-side (Create_Intention
      // arma el intent con payment_method_types: ['card']). Apple Pay + Google Pay
      // se consideran "card" en Stripe — siguen apareciendo cuando el browser los
      // soporta. Los redirect-based (Klarna/Affirm/etc.) quedan ocultos.
      paymentMethodTypes: ['card'],
      appearance: {
        theme: 'stripe',
        variables: {
          colorPrimary: '#1E4E2E',
          colorBackground: '#F7F1E5',
          colorText: '#191512',
          colorDanger: '#9b1c1c',
          fontFamily: 'ui-monospace, Menlo, monospace',
          spacingUnit: '4px',
          borderRadius: '0px',
        },
        rules: {
          '.Input': {
            border: '2px solid rgba(25, 21, 18, 0.2)',
            padding: '10px 12px',
            fontSize: '14px',
          },
          '.Input:focus': { borderColor: '#1E4E2E', boxShadow: 'none' },
          '.Label': {
            fontFamily: 'ui-monospace, Menlo, monospace',
            fontSize: '10px',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: 'rgba(25, 21, 18, 0.55)',
          },
        },
      },
    }),
    [initialAmountCents],
  )

  // Empty-cart guard — no montamos Elements si no hay nada que pagar
  if (hasHydrated && count === 0) return <EmptyCart />

  return (
    <Elements stripe={stripePromise} options={options}>
      <CheckoutInner />
    </Elements>
  )
}

/* ================================================================== */
/*  Inner form — usa useElements / useStripe                          */
/* ================================================================== */
function CheckoutInner() {
  const navigate = useNavigate()
  const stripe = useStripe()
  const elements = useElements()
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
  const [distanceMiles, setDistanceMiles] = useState<number | undefined>(undefined)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const address1Ref = useRef<HTMLInputElement | null>(null)
  // Track cuál postcode vino del autocomplete — para invalidar la distancia
  // sólo cuando el usuario edita a mano, no cuando Google la fijó.
  const lastAutoPostcodeRef = useRef<string | null>(null)

  const totalQty = useMemo(() => lines.reduce((s, l) => s + l.qty, 0), [lines])
  const ship = useMemo(
    () => quoteShipping(postcode, 'US', totalQty, distanceMiles, state),
    [postcode, totalQty, distanceMiles, state],
  )

  // Google Places Autocomplete — attach al input de Street Address.
  // Al seleccionar una dirección, auto-fill de city/state/zip y calc de
  // distancia real desde Monroe con Haversine (JS puro, sin Distance
  // Matrix API). Si no hay API key configurada, no hace nada.
  useEffect(() => {
    if (!isGoogleMapsAvailable()) return
    let ac: any = null
    let cancelled = false

    loadGoogleMaps().then((maps: any) => {
      if (cancelled || !maps || !address1Ref.current) return
      ac = new maps.places.Autocomplete(address1Ref.current, {
        fields: ['address_components', 'geometry', 'formatted_address'],
        componentRestrictions: { country: 'us' },
        types: ['address'],
      })
      ac.addListener('place_changed', () => {
        const place = ac.getPlace()
        if (!place?.address_components) return

        const streetNumber = pickComponent(place.address_components, 'street_number')
        const route = pickComponent(place.address_components, 'route')
        const line1 = [streetNumber, route].filter(Boolean).join(' ').trim()
        const cityName =
          pickComponent(place.address_components, 'locality') ||
          pickComponent(place.address_components, 'sublocality') ||
          pickComponent(place.address_components, 'postal_town')
        const stateShort = pickComponent(place.address_components, 'administrative_area_level_1', true)
        const zip = pickComponent(place.address_components, 'postal_code')

        if (line1) setAddress1(line1)
        if (cityName) setCity(cityName)
        if (stateShort) setState(stateShort)
        if (zip) {
          setPostcode(zip)
          lastAutoPostcodeRef.current = zip
        }

        if (place.geometry?.location) {
          const lat =
            typeof place.geometry.location.lat === 'function'
              ? place.geometry.location.lat()
              : place.geometry.location.lat
          const lng =
            typeof place.geometry.location.lng === 'function'
              ? place.geometry.location.lng()
              : place.geometry.location.lng
          setDistanceMiles(haversineMiles(MONROE_NC, { lat, lng }))
        } else {
          setDistanceMiles(undefined)
        }
      })
    })

    return () => {
      cancelled = true
      // Google no expone remove listener elegantemente en Autocomplete;
      // basta con quitar el .pac-container que crea si estorbara al desmontar.
    }
  }, [])

  // Si el usuario edita el ZIP a mano después del autocomplete (no lo trajo
  // Google en la última selección), invalidamos la distancia — la lógica
  // cae al fallback de postcode-list.
  useEffect(() => {
    if (postcode !== lastAutoPostcodeRef.current) {
      setDistanceMiles(undefined)
    }
  }, [postcode])
  const shipCost = ship.available ? ship.cost : 0
  const taxPreview = state === 'NC' ? Number((subtotal * 0.0675).toFixed(2)) : 0
  const totalPreview = subtotal + shipCost + taxPreview
  const totalCents = Math.max(50, Math.round(totalPreview * 100))

  // Cuando cambia el total, actualizamos Elements (necesario en mode:'payment' deferred)
  useEffect(() => {
    if (!elements) return
    try {
      elements.update({ amount: totalCents })
    } catch {
      /* first render before mount is fine */
    }
  }, [elements, totalCents])

  const formValid =
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
    firstName.trim() &&
    lastName.trim() &&
    address1.trim() &&
    city.trim() &&
    state.trim() &&
    postcode.trim().length >= 5 &&
    ship.available
  const canSubmit = hasHydrated && count > 0 && !submitting && stripe && elements && formValid

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!stripe || !elements || !canSubmit) return
    setSubmitting(true)
    setError(null)

    // 1) Validamos los datos de pago en Stripe Elements (client-side)
    const submitResult = await elements.submit()
    if (submitResult.error) {
      setError(submitResult.error.message || 'Card details invalid.')
      setSubmitting(false)
      return
    }

    // 2) Creamos la orden en WC
    const orderPayload = {
      // options = molienda/método o talla/color — el dueño las ve en el pedido.
      items: lines.map((l) => ({ slug: l.productSlug, category: l.category, qty: l.qty, options: lineOptions(l) })),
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
      // distanceMiles ya NO se manda: el envío gratis lo decide el server por
      // ZIP + estado. La distancia sólo decora la etiqueta en esta pantalla.
    }

    let orderData: { order_id: number; order_key: string; payment_url: string }
    try {
      const res = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload),
      })
      orderData = await res.json()
      if (!res.ok || !orderData.order_id) throw new Error((orderData as any).error || `HTTP ${res.status}`)
    } catch (err) {
      setError('Could not create order: ' + (err as Error).message)
      setSubmitting(false)
      return
    }

    // 3) Creamos el PaymentIntent para esa orden
    let clientSecret: string
    try {
      const res = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderData.order_id, order_key: orderData.order_key }),
      })
      const d = await res.json()
      if (!res.ok || !d.client_secret) throw new Error(d.error || d.message || `HTTP ${res.status}`)
      clientSecret = d.client_secret
    } catch (err) {
      // Fallback: si el intent no se puede crear, redirect al pay page de WC
      // (Fase 3a). El usuario NO pierde su orden.
      window.location.href = orderData.payment_url
      return
    }

    // 4) Confirmamos con Stripe. redirect:'if_required' → sólo redirige si 3DS.
    const returnUrl = `${window.location.origin}/order/success/${orderData.order_id}?key=${encodeURIComponent(orderData.order_key)}`
    // Si Stripe lanza (red caída, script bloqueado…) liberamos el botón en vez
    // de dejarlo pegado en "Processing Payment…".
    let result
    try {
      result = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: { return_url: returnUrl },
        redirect: 'if_required',
      })
    } catch {
      setError('We could not confirm your payment. Check your connection and try again.')
      setSubmitting(false)
      return
    }
    const { error: confirmErr, paymentIntent } = result

    if (confirmErr) {
      setError(confirmErr.message || 'Payment failed. Try another card.')
      setSubmitting(false)
      return
    }

    // No hubo 3DS — navegamos manualmente al success page.
    if (paymentIntent && (paymentIntent.status === 'succeeded' || paymentIntent.status === 'processing')) {
      // Belt-and-suspenders: forzar reconciliación de la orden en WP en vez
      // de depender solo del webhook async de Stripe. Fire-and-forget para
      // no bloquear el navigate; el server-side es idempotente.
      fetch(`/api/reconcile-order/${orderData.order_id}`, { method: 'POST' })
        .catch(() => { /* webhook seguirá siendo el fallback */ })
      navigate(`/order/success/${orderData.order_id}?key=${encodeURIComponent(orderData.order_key)}`)
      return
    }

    setError('Payment did not complete. Please try again.')
    setSubmitting(false)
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
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className={inputCls} />
              </Field>
              <Field label="Phone (optional)">
                <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" className={inputCls} />
              </Field>
            </Section>

            <Section title="Shipping Address">
              <div className="grid grid-cols-2 gap-3">
                <Field label="First Name" required>
                  <input type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)} required autoComplete="given-name" className={inputCls} />
                </Field>
                <Field label="Last Name" required>
                  <input type="text" value={lastName} onChange={(e) => setLastName(e.target.value)} required autoComplete="family-name" className={inputCls} />
                </Field>
              </div>
              <Field label="Street Address" required>
                <input
                  ref={address1Ref}
                  type="text"
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  required
                  autoComplete="address-line1"
                  placeholder={isGoogleMapsAvailable() ? 'Start typing your address…' : ''}
                  className={inputCls}
                />
              </Field>
              <Field label="Apartment / Suite (optional)">
                <input type="text" value={address2} onChange={(e) => setAddress2(e.target.value)} autoComplete="address-line2" className={inputCls} />
              </Field>
              <div className="grid grid-cols-3 gap-3">
                <Field label="City" required>
                  <input type="text" value={city} onChange={(e) => setCity(e.target.value)} required autoComplete="address-level2" className={inputCls} />
                </Field>
                <Field label="State" required>
                  <select value={state} onChange={(e) => setState(e.target.value)} required autoComplete="address-level1" className={inputCls}>
                    {US_STATES.map((s) => (<option key={s} value={s}>{s}</option>))}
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
                <p className={'font-mono text-[0.66rem] uppercase tracking-[0.16em] ' + (ship.available && ship.free ? 'text-green' : 'text-ink/55')}>
                  {ship.available ? `→ ${ship.label}` : `→ ${ship.reason}`}
                </p>
              )}
            </Section>

            <Section title="Payment">
              <div className="border-2 border-ink/20 bg-white-cool p-4">
                <PaymentElement options={{ layout: 'tabs' }} />
              </div>
              <p className="font-mono mt-2 text-[0.6rem] uppercase tracking-[0.14em] text-ink/45">
                Secured by Stripe · Your card details are never stored on our servers
              </p>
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
              <Row label="Shipping" value={ship.available ? (ship.free ? 'FREE' : formatUSD(shipCost)) : '—'} accent={ship.available && ship.free} />
              {taxPreview > 0 && (<Row label="Tax (est.)" value={formatUSD(taxPreview)} muted />)}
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
                {submitting ? 'Processing Payment…' : `Pay ${formatUSD(totalPreview)}`}
              </button>
              {/* Pestaña nueva: salir de aquí borraría lo que el cliente ya escribió. */}
              <p className="mt-3 text-center text-[0.8rem] leading-snug text-ink/55">
                By placing your order you agree to our{' '}
                <a href="/terms" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-green">
                  Terms
                </a>{' '}
                and{' '}
                <a href="/privacy" target="_blank" rel="noopener" className="underline underline-offset-2 hover:text-green">
                  Privacy Policy
                </a>
                .
              </p>
            </div>
          </aside>
        </form>
      </div>
    </main>
  )
}

/* ---------- presentational helpers ---------- */
const inputCls =
  'font-mono w-full border-2 border-ink/20 bg-white-cool px-3 py-2.5 text-sm text-ink placeholder:text-ink/35 focus:border-green focus:outline-none'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="font-mono mb-3 text-[0.68rem] uppercase tracking-[0.2em] text-ink/55">{title}</div>
      <div className="space-y-3">{children}</div>
    </div>
  )
}

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="font-mono block text-[0.62rem] uppercase tracking-[0.14em] text-ink/55">
        {label} {required && <span className="text-green">*</span>}
      </span>
      <div className="mt-1.5">{children}</div>
    </label>
  )
}

function Row({ label, value, big, muted, accent }: { label: string; value: string; big?: boolean; muted?: boolean; accent?: boolean }) {
  return (
    <div className={'flex items-baseline justify-between ' + (big ? 'py-1' : 'py-0.5')}>
      <div className={'font-mono uppercase tracking-[0.14em] ' + (big ? 'text-sm text-ink' : muted ? 'text-[0.68rem] text-ink/45' : 'text-[0.68rem] text-ink/70')}>
        {label}
      </div>
      <div className={'font-display ' + (big ? 'text-2xl text-ink' : accent ? 'text-sm text-green' : muted ? 'text-sm text-ink/55' : 'text-sm text-ink')}>
        {value}
      </div>
    </div>
  )
}

function EmptyCart() {
  return (
    <main className="grain relative min-h-screen bg-white-cool pt-24 text-ink md:pt-28">
      <div className="mx-auto grid min-h-[60vh] w-[92vw] max-w-3xl place-items-center py-16 text-center">
        <div>
          <p className="font-mono text-[0.72rem] uppercase tracking-[0.2em] text-ink/50">Your cart is empty</p>
          <Link to="/coffee" className="font-mono mt-6 inline-flex items-center gap-2 bg-green px-6 py-3 text-[0.72rem] font-bold uppercase tracking-[0.16em] text-white-cool transition-transform hover:-translate-y-0.5">
            Shop Coffee →
          </Link>
        </div>
      </div>
    </main>
  )
}
