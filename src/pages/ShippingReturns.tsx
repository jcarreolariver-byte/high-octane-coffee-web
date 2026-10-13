/**
 * /shipping-returns — Shipping & Returns.
 *
 * OJO: borrador escrito a partir de cómo funciona hoy el sitio (oct 2026). NO
 * es asesoría legal: el cliente (High Octane Coffee) tiene que revisarlo y
 * aprobarlo antes de darlo por bueno. Pendientes de confirmar con él: días de
 * preparación, devoluciones de café sin abrir y quién paga el envío de vuelta
 * del merch.
 *
 * Los ZIP locales y las tarifas USPS salen de src/lib/shipping.ts: si cambian
 * allí, esta página se actualiza sola. Si cambia la política, actualizar
 * también `updated`.
 */
import LegalPage, { EmailLink, type LegalSection } from '@/components/LegalPage'
import { FLAT_RATE_BOXES, LOCAL_POSTCODES } from '@/lib/shipping'
import { formatUSD } from '@/lib/cart'

const localZips = [...LOCAL_POSTCODES].sort()

// "1–2 bags", "3–5 bags", "6–10 bags": el rango empieza donde acaba la caja anterior.
const boxRows = FLAT_RATE_BOXES.map((box, i) => {
  const from = i === 0 ? 1 : FLAT_RATE_BOXES[i - 1].cap + 1
  return { name: box.name, holds: `${from}–${box.cap} bags`, cost: formatUSD(box.cost) }
})
const largest = FLAT_RATE_BOXES[FLAT_RATE_BOXES.length - 1]

const sections: LegalSection[] = [
  {
    id: 'where-we-ship',
    title: 'Where We Ship',
    body: (
      <p>
        We ship to addresses in the United States only. We can’t ship outside the U.S. right now.
      </p>
    ),
  },
  {
    id: 'local-delivery',
    title: 'Free Local Delivery',
    body: (
      <>
        <p>Orders going to these ZIP codes in and around Monroe, North Carolina, ship free:</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {localZips.map((zip) => (
            <span
              key={zip}
              className="font-mono border border-green/30 bg-green/5 px-3 py-1 text-[0.86rem] tracking-[0.14em] text-green-deep"
            >
              {zip}
            </span>
          ))}
        </div>
        <p>
          You don’t need a code. When your shipping ZIP code is on this list, free delivery is applied automatically at
          checkout.
        </p>
      </>
    ),
  },
  {
    id: 'usps',
    title: 'Shipping to the Rest of the U.S.',
    body: (
      <>
        <p>
          Everywhere else in the U.S., we ship with USPS Priority Mail Flat Rate boxes. The price depends on how many
          bags are in your order:
        </p>
        <table className="mt-5 w-full border-2 border-ink/15 text-left">
          <thead className="bg-white-2">
            <tr className="font-mono text-[0.66rem] uppercase tracking-[0.18em] text-ink/55">
              <th scope="col" className="px-4 py-2.5 font-semibold">USPS box</th>
              <th scope="col" className="px-4 py-2.5 font-semibold">Fits</th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold">Shipping</th>
            </tr>
          </thead>
          <tbody>
            {boxRows.map((r) => (
              <tr key={r.name} className="border-t border-ink/10">
                <th scope="row" className="px-4 py-3 font-semibold text-ink">{r.name}</th>
                <td className="px-4 py-3">{r.holds}</td>
                <td className="font-display px-4 py-3 text-right text-ink">{r.cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          For more than {largest.cap} bags, we combine boxes in the way that costs you the least. You’ll always see the
          exact shipping cost at checkout before you pay.
        </p>
      </>
    ),
  },
  {
    id: 'processing',
    title: 'When Your Order Ships',
    body: (
      <>
        <p>
          Every bag is roasted to order, so please allow 1–3 business days for us to roast, pack and ship your coffee.
          Orders placed on a weekend or holiday start the next business day.
        </p>
        <p>
          As soon as your payment goes through, we’ll email your order confirmation from <EmailLink />. Once your
          package is with USPS, delivery time is up to them; most Priority Mail packages arrive in 1–3 business days.
          Delivery dates aren’t guaranteed.
        </p>
        <p>
          Please double-check your shipping address at checkout. If you spot a mistake, email us as soon as you can and
          we’ll do our best to fix it before your order ships.
        </p>
      </>
    ),
  },
  {
    id: 'coffee-returns',
    title: 'Returns: Coffee',
    body: (
      <>
        <p>Coffee is a food product, so for safety reasons we can’t accept returns of opened bags.</p>
        <p>
          If your order arrives damaged, or we sent you the wrong item, email us at <EmailLink /> within 14 days of
          delivery. Include your order number and a photo of the bag or package, and we’ll send you a replacement or a
          refund.
        </p>
      </>
    ),
  },
  {
    id: 'merch-returns',
    title: 'Returns: Merch',
    body: (
      <p>
        Our merch isn’t on sale yet. Once it is, you’ll be able to return unused items in their original condition
        within 30 days of delivery. Email us to start a return.
      </p>
    ),
  },
  {
    id: 'refunds',
    title: 'Refunds',
    body: (
      <>
        <p>
          Approved refunds go back to the payment method you used for the order. Our payments are processed by Stripe,
          so refunds are issued through Stripe as well.
        </p>
        <p>
          Once we issue a refund, it usually takes 5–10 business days for it to show up on your statement, depending on
          your bank or card issuer.
        </p>
      </>
    ),
  },
]

export default function ShippingReturns() {
  return (
    <LegalPage
      title="Shipping & Returns"
      description="How High Octane Coffee ships: free local delivery around Monroe, NC, USPS Flat Rate to the rest of the U.S., plus our returns and refunds policy."
      updated="October 2026"
      intro={
        <p>
          We roast our Colombian coffee to order in Monroe, North Carolina, and ship it across the U.S. Here’s how
          shipping, returns and refunds work. If something isn’t right with your order, write to us and we’ll help.
        </p>
      }
      sections={sections}
      contactNote="Questions about shipping, a return or a refund? Reach us any of these ways. Please include your order number if you have one."
    />
  )
}
