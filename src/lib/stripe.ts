import { loadStripe, type Stripe } from '@stripe/stripe-js'

// Cargamos Stripe.js una vez y compartimos la promise. La clave publishable
// es del test-mode de WooPayments del cliente — es segura para el cliente
// (Stripe la diseñó así). Cuando WooPayments pase a live, el plugin devolverá
// la live_publishable_key y aquí solo cambia el fetch, no la lógica.
//
// Para MVP hardcodeamos la test key. Fase siguiente: fetch a /api/wcpay-info.

const TEST_PUBLISHABLE_KEY =
  'pk_test_51ETDmyFuiXB5oUVxwSobQMW5Tno1GclIq7ePZWzLeW4q8oa7Zb8hI5VfwI5sNT5nXuKYinLukNvGCXmsQXAoDGHG00MqHqlYHR'

let _promise: Promise<Stripe | null> | null = null

export function getStripe(): Promise<Stripe | null> {
  if (!_promise) {
    _promise = loadStripe(TEST_PUBLISHABLE_KEY)
  }
  return _promise
}
