/**
 * /terms — Terms of Service.
 *
 * OJO: borrador básico escrito para la tienda (oct 2026). NO es asesoría
 * legal: el cliente (High Octane Coffee) tiene que revisarlo y aprobarlo,
 * idealmente con un abogado de North Carolina, antes de darlo por bueno.
 * Nombre legal de la empresa por confirmar: mientras tanto se usa
 * "High Octane Coffee". Si cambia algo, actualizar también `updated`.
 */
import { Link } from 'react-router-dom'
import LegalPage, { EmailLink, type LegalSection } from '@/components/LegalPage'

const sections: LegalSection[] = [
  {
    id: 'using-the-site',
    title: 'Using Our Website',
    body: (
      <p>
        You’re welcome to browse this site and buy our products for your own use. Please don’t misuse it: don’t try to
        break into it or disrupt it, place fake or fraudulent orders, or copy large parts of it with automated tools.
      </p>
    ),
  },
  {
    id: 'products',
    title: 'Our Products',
    body: (
      <>
        <p>
          Our coffee comes in 12 oz bags, whole bean or ground. We do our best to describe and photograph everything
          accurately, but packaging and colors may look a little different in person. Flavor notes, like “dark chocolate”
          or “honey,” describe how the coffee tastes. They aren’t added ingredients.
        </p>
        <p>
          Items marked “Coming Soon” aren’t for sale yet. Joining a waitlist doesn’t reserve an item or place an order.
        </p>
      </>
    ),
  },
  {
    id: 'prices',
    title: 'Prices and Availability',
    body: (
      <p>
        All prices are in U.S. dollars. Shipping and any sales tax are added at checkout, and you’ll see the full total
        before you pay. Prices and products can change without notice, and products are available while supplies last.
      </p>
    ),
  },
  {
    id: 'orders',
    title: 'Orders and Payment',
    body: (
      <>
        <p>
          Payments are processed securely by Stripe through WooPayments. By placing an order, you confirm that you’re
          allowed to use the payment method you provide, and you authorize us to charge it for the order total.
        </p>
        <p>
          We may cancel an order, or limit quantities, if a product is out of stock, if there’s a mistake in a price or
          product description, or if we suspect fraud. This can happen even after you’ve received an order confirmation.
          If we cancel an order you’ve already paid for, we’ll refund the full amount to your original payment method.
        </p>
        <p>
          If you need to change or cancel an order, email us at <EmailLink /> as soon as possible, and we’ll do our best
          to help before it ships.
        </p>
      </>
    ),
  },
  {
    id: 'shipping',
    title: 'Shipping, Returns and Refunds',
    body: (
      <p>
        Shipping, returns and refunds are covered in our <Link to="/shipping-returns">Shipping &amp; Returns</Link>{' '}
        policy, which is part of these terms. How we handle your information is covered in our{' '}
        <Link to="/privacy">Privacy Policy</Link>.
      </p>
    ),
  },
  {
    id: 'content',
    title: 'Our Content and Brand',
    body: (
      <p>
        The High Octane Coffee name, logo, bag designs, photos, text and everything else on this site belong to High
        Octane Coffee or the people who licensed them to us, and they’re protected by law. You’re welcome to share links
        to our pages, but please don’t copy, change or use our content or brand for commercial purposes without our
        written permission.
      </p>
    ),
  },
  {
    id: 'third-parties',
    title: 'Other Websites and Services',
    body: (
      <p>
        Our site links to other websites, like Instagram, Facebook and TikTok, and uses services from other companies,
        like Stripe and Google Maps. We aren’t responsible for their content or how they work, and their own terms and
        privacy policies apply.
      </p>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of Liability',
    body: (
      <>
        <p>
          We work to keep this site accurate and running, but we provide it “as is” and can’t promise it will always be
          available or free of errors.
        </p>
        <p>
          To the fullest extent the law allows, High Octane Coffee isn’t liable for any indirect, incidental, special or
          consequential damages that come from using this site or our products. Our total liability for any claim
          related to an order is limited to the amount you paid for that order. Nothing in these terms limits any rights
          you have under law that can’t be waived.
        </p>
      </>
    ),
  },
  {
    id: 'governing-law',
    title: 'Governing Law',
    body: (
      <p>
        These terms are governed by the laws of the State of North Carolina and applicable U.S. federal law. If any part
        of these terms can’t be enforced, the rest still applies.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to These Terms',
    body: (
      <p>
        We may update these terms from time to time. The “Last updated” date at the top shows when they last changed.
        The terms in place when you place an order apply to that order.
      </p>
    ),
  },
]

export default function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      description="The terms for using the High Octane Coffee website and buying from our online store: prices, orders, payment, our brand and North Carolina law."
      updated="October 2026"
      intro={
        <p>
          These terms apply when you use the High Octane Coffee website or buy from our online store. “We,” “us” and
          “our” mean High Octane Coffee, of Monroe, North Carolina. By using the site or placing an order, you agree to
          these terms. If you don’t agree, please don’t use the site.
        </p>
      }
      sections={sections}
      contactNote="Questions about these terms? Reach us any of these ways."
    />
  )
}
