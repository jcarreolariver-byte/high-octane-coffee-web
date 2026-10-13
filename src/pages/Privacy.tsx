/**
 * /privacy — Privacy Policy.
 *
 * OJO: borrador escrito a partir de lo que el sitio hace hoy (oct 2026). NO es
 * asesoría legal: el cliente (High Octane Coffee) tiene que revisarlo y
 * aprobarlo antes de darlo por bueno.
 *
 * Describe lo que hay en el código, sin agregar nada: checkout (nombre, correo,
 * teléfono opcional, dirección; la misma dirección va como facturación),
 * Stripe.js en /cart y /checkout, Google Places en el checkout, mapa de Google
 * en la portada, Google Fonts, lista de espera en MailPoet, carrito en
 * localStorage. No hay analytics ni píxeles. Si se agrega cualquiera de esas
 * cosas (o se quita), hay que actualizar esta página y la fecha `updated`.
 */
import { Link } from 'react-router-dom'
import LegalPage, { EmailLink, type LegalSection } from '@/components/LegalPage'

const sections: LegalSection[] = [
  {
    id: 'what-we-collect',
    title: 'Information We Collect',
    body: (
      <ul>
        <li>
          <strong>When you place an order:</strong> your name, email address and shipping address, plus your phone
          number if you choose to give it. We use your shipping address as your billing address.
        </li>
        <li>
          <strong>Payment details:</strong> you enter your card details into a secure form from Stripe, our payment
          processor. Your full card number goes straight to Stripe and never reaches or stays on our servers. We only
          see limited details, such as the card type and last four digits.
        </li>
        <li>
          <strong>When you join a waitlist:</strong> your email address and the product you’re waiting for.
        </li>
        <li>
          <strong>When you contact us:</strong> whatever you include in your email or message.
        </li>
        <li>
          <strong>Technical information:</strong> like any website, the services that host this site receive basic
          information when your browser loads a page, such as your IP address and browser type.
        </li>
      </ul>
    ),
  },
  {
    id: 'how-we-use',
    title: 'How We Use It',
    body: (
      <ul>
        <li>To process, ship and deliver your order.</li>
        <li>
          To email you about your order. These emails come from <EmailLink /> through our WooCommerce store.
        </li>
        <li>To answer your questions and help with returns and refunds.</li>
        <li>To let you know when a product you’re waiting for is ready, if you joined a waitlist.</li>
        <li>To help prevent fraud and keep payments secure.</li>
        <li>To keep the business records the law requires, such as for taxes.</li>
      </ul>
    ),
  },
  {
    id: 'sharing',
    title: 'Who We Share It With',
    body: (
      <>
        <p>
          <strong>We don’t sell or rent your personal information.</strong> We share it only with the companies that
          help us run the store, and only what each one needs to do its job:
        </p>
        <ul>
          <li>
            <strong>Stripe</strong> processes your payment, through WooPayments, the payment system in our WooCommerce
            store. See{' '}
            <a href="https://stripe.com/privacy" target="_blank" rel="noopener">
              Stripe’s privacy policy
            </a>
            .
          </li>
          <li>
            <strong>WooCommerce and our hosting providers</strong> keep the store running. Your order is created and
            stored in our WooCommerce store, which runs on our web host, and this website is hosted by Netlify.
          </li>
          <li>
            <strong>Google</strong> suggests addresses through Google Maps as you type on the checkout page, so it
            receives the address text you enter. The map on our home page and the fonts on this site also load from
            Google. See{' '}
            <a href="https://policies.google.com/privacy" target="_blank" rel="noopener">
              Google’s privacy policy
            </a>
            .
          </li>
          <li>
            <strong>MailPoet</strong>, the email tool in our store, keeps our waitlist and sends those emails.
          </li>
          <li>
            <strong>USPS</strong> receives your name and shipping address on the shipping label when we mail your order.
          </li>
        </ul>
        <p>We may also share information when the law requires it, or to protect our customers or our business from fraud.</p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies and Local Storage',
    body: (
      <>
        <p>
          This website doesn’t set cookies of its own. Instead, it saves a few things in your browser’s storage, on your
          own device:
        </p>
        <ul>
          <li>Your cart, so it’s still there when you come back.</li>
          <li>Whether you’ve already seen our intro animation during this visit.</li>
          <li>Your language choice on our links page.</li>
        </ul>
        <p>
          Services we use may set their own cookies or use similar technology. Stripe uses them on the cart and checkout
          pages to detect and prevent fraud, and Google may use them when its map or address suggestions load. If
          checkout ever needs to send you to our WooCommerce payment page to finish paying, that page uses the cookies it
          needs to complete your order.
        </p>
        <p>
          You can clear your browser’s storage or block cookies in your browser settings. If you do, your cart will be
          emptied and checkout may not work.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'How Long We Keep It',
    body: (
      <p>
        We keep order records for as long as we need them to run the business and to meet tax and accounting rules. We
        keep your waitlist email until you unsubscribe or ask us to remove it.
      </p>
    ),
  },
  {
    id: 'your-choices',
    title: 'Your Choices',
    body: (
      <>
        <p>
          You can ask us to show you, correct or delete the personal information we have about you. Email us at{' '}
          <EmailLink /> from the address you used with us and tell us what you’d like us to do. If the law requires us
          to keep some order details, such as for tax records, we’ll let you know.
        </p>
        <p>You can leave a waitlist at any time with the unsubscribe link in our emails, or by emailing us.</p>
      </>
    ),
  },
  {
    id: 'security',
    title: 'Security',
    body: (
      <p>
        This site uses HTTPS to encrypt the information sent between your browser and us, and payments are handled by
        Stripe, which is certified to the highest level of the card industry’s security standard (PCI DSS Level 1). No
        system is perfectly secure, but we work to protect your information.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: (
      <p>
        Our store is meant for adults. We don’t knowingly collect personal information from children under 13. If you
        believe a child has given us personal information, email us and we’ll delete it.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to This Policy',
    body: (
      <p>
        If we change this policy, we’ll post the new version on this page and update the “Last updated” date at the
        top. See also our <Link to="/terms">Terms of Service</Link> and{' '}
        <Link to="/shipping-returns">Shipping &amp; Returns</Link> policy.
      </p>
    ),
  },
]

export default function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="What information High Octane Coffee collects when you shop with us, how we use it, who we share it with, and how to ask us to delete it."
      updated="October 2026"
      intro={
        <p>
          This policy explains what information High Octane Coffee collects when you visit our website or buy from our
          online store, how we use it, and who we share it with. We’ve kept it short and in plain English.
        </p>
      }
      sections={sections}
      contactNote="Questions about your information, or want us to delete it? Reach us any of these ways."
    />
  )
}
