import { loadStripe, type Stripe } from '@stripe/stripe-js'

// WooPayments corre sobre Stripe Connect: la publishable key es de la
// plataforma de WCPay, pero los PaymentIntents viven en la cuenta conectada
// del merchant. Por eso hay que pasar `stripeAccount` — sin eso, Stripe.js
// no encuentra los intents ("no such payment_intent").
//
// Las publishable keys son públicas (Stripe las diseñó así). Ambas obtenidas
// del cliente vía `/wp-json/wc/v3/payments/accounts` (endpoint WCPay).
// La cuenta acct_1MAdyDCGtpCOplGl está verificada y en status: complete.
//
// Toggle entre live y test controlado por VITE_WCPAY_LIVE. En producción
// (Netlify main) va live. En preview branches deja test para no cobrar por
// accidente.

const LIVE_PUBLISHABLE_KEY =
  'pk_live_51ETDmyFuiXB5oUVxaIafkGPnwuNcBxr1pXVhvLJ4BrWuiqfG6SldjatOGLQhuqXnDmgqwRA7tDoSFlbY4wFji7KR0079TvtxNs'
const TEST_PUBLISHABLE_KEY =
  'pk_test_51ETDmyFuiXB5oUVxwSobQMW5Tno1GclIq7ePZWzLeW4q8oa7Zb8hI5VfwI5sNT5nXuKYinLukNvGCXmsQXAoDGHG00MqHqlYHR'
const WCPAY_ACCOUNT_ID = 'acct_1MAdyDCGtpCOplGl'

const USE_LIVE = import.meta.env.VITE_WCPAY_LIVE === 'true'
const PUBLISHABLE_KEY = USE_LIVE ? LIVE_PUBLISHABLE_KEY : TEST_PUBLISHABLE_KEY

let _promise: Promise<Stripe | null> | null = null

export function getStripe(): Promise<Stripe | null> {
  if (!_promise) {
    _promise = loadStripe(PUBLISHABLE_KEY, {
      stripeAccount: WCPAY_ACCOUNT_ID,
    })
  }
  return _promise
}
