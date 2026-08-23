import { loadStripe, type Stripe } from '@stripe/stripe-js'

// WooPayments corre sobre Stripe Connect: la publishable key es de la
// plataforma de WCPay, pero los PaymentIntents viven en la cuenta conectada
// del merchant. Por eso hay que pasar `stripeAccount` — sin eso, Stripe.js
// no encuentra los intents ("no such payment_intent").
//
// La test_publishable_key es segura de embeber (Stripe la diseñó pública).
// El acct_id de la cuenta conectada es estable entre test/live.
// Cuando WooPayments pase a live, cambiamos TEST_PUBLISHABLE_KEY por la live.
// Fase siguiente: fetch dinámico a /api/wcpay-info.

const TEST_PUBLISHABLE_KEY =
  'pk_test_51ETDmyFuiXB5oUVxwSobQMW5Tno1GclIq7ePZWzLeW4q8oa7Zb8hI5VfwI5sNT5nXuKYinLukNvGCXmsQXAoDGHG00MqHqlYHR'
const WCPAY_ACCOUNT_ID = 'acct_1MAdyDCGtpCOplGl'

let _promise: Promise<Stripe | null> | null = null

export function getStripe(): Promise<Stripe | null> {
  if (!_promise) {
    _promise = loadStripe(TEST_PUBLISHABLE_KEY, {
      stripeAccount: WCPAY_ACCOUNT_ID,
    })
  }
  return _promise
}
