# Email setup — Brevo + FluentSMTP

Los emails de WooCommerce (confirmación de orden al cliente, notificación de nuevas órdenes al café) actualmente NO se están enviando porque WordPress depende de `mail()` de PHP y en hosting compartido como IONOS eso no funciona o cae directo a spam.

Vamos a arreglar con **Brevo** (proveedor gratis, 300 emails/día) + el plugin **FluentSMTP** (gratis).

## Paso 1 — Crear cuenta Brevo (5 min)

1. Ve a [brevo.com](https://www.brevo.com) y crea cuenta con `hoctanecoffee@gmail.com` (o el que uses).
2. Confirma el email.
3. Al entrar, salta cualquier onboarding pidiendo lista de contactos o campañas — no las necesitamos.
4. **Menú de usuario (arriba a la derecha) → SMTP & API**.
5. Pestaña **SMTP Settings** — copia el `Login` y el `SMTP Key`.
6. También en la pestaña **API Keys** → crea una API key nueva ("HighOctaneWP") y cópiala.

## Paso 2 — Verificar el dominio (evita spam)

Sin este paso los emails se ven "unverified" y muchos van a spam.

1. En Brevo: **Senders & IP → Domains → Add a domain**.
2. Ingresa `highoctaneco.com`.
3. Brevo te da 3-4 registros DNS (SPF, DKIM, DMARC) — cópialos.
4. Ve a tu registrar del dominio (IONOS) → **DNS Settings de highoctaneco.com** → agrega esos 3-4 registros.
5. Espera 15-30 min → vuelve a Brevo → "Verify" → deben aparecer verdes.

Mientras verifica, puedes usar los emails con `@sendinblue.com` sin problemas (Brevo lo permite en la verificación pending).

## Paso 3 — Instalar FluentSMTP (2 min)

1. WP admin → **Plugins → Add New**.
2. Busca "FluentSMTP".
3. Click **Install Now** en el plugin de WPMailSMTP LLC (el que tiene ~500K instalaciones).
4. **Activate**.

## Paso 4 — Configurar FluentSMTP con Brevo (3 min)

1. WP admin → **Settings → FluentSMTP** (o el menú donde aparezca).
2. **Add another connection** → selecciona **Brevo (Sendinblue)**.
3. Pega:
   - **API Key**: la que creaste en el paso 1 (empieza con `xkeysib-...`)
   - **From Email**: `orders@highoctaneco.com` (o `hoctanecoffee@gmail.com` mientras verifica el dominio)
   - **From Name**: `High Octane Coffee`
   - **Force From Email**: sí (checkbox)
4. **Save Connection**.
5. Pestaña **Email Test** → envía un email de prueba a tu propio Gmail → debe llegar en segundos ✓

## Paso 5 — Probar todo el flujo

**Waitlist:**
1. En el sitio Netlify, ve a un producto Coming Soon (ej. Hoodie).
2. Ingresa tu email → **Notify Me**.
3. Debes recibir:
   - Confirmación de MailPoet (double-opt-in) en tu inbox
   - Notificación en `hoctanecoffee@gmail.com` diciendo "🚀 New waitlist signup"

**Order:**
1. En el sitio, agrega un café al carrito, completa checkout con `4242 4242 4242 4242`.
2. Después de "Pay":
   - Recibes email "Order Received" con el branding verde/crema y logo
   - `hoctanecoffee@gmail.com` recibe "New Customer Order" (WC lo manda automático)

Si algún email no llega → checa Brevo → **Logs → Email Activity** para ver qué pasó.

## Notas

- Brevo cuenta 300 emails/día — nunca vas a llegar
- Si en el futuro necesitas más (crecimiento del negocio), el plan Lite es $9/mes por 20K emails
- Los emails de MailPoet (marketing/newsletter) siguen usando su propio servicio (`MailPoet Sending Service`) — no compiten con Brevo
