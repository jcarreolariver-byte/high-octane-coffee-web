# Email setup — Gmail SMTP + FluentSMTP (sin cuentas nuevas)

Los emails de WooCommerce (confirmación de orden al cliente + notificación de nuevas órdenes al café) no están llegando porque WordPress depende de la función `mail()` de PHP, que en hosting compartido como IONOS falla o cae a spam.

Solución: usamos el **Gmail que ya tienes** (`hoctanecoffee@gmail.com`) como servidor SMTP, con el plugin gratuito **FluentSMTP**. Cero cuentas nuevas.

## Paso 1 — Habilitar 2FA en la cuenta Google (3 min, si no lo tienes)

Google exige 2FA antes de dejarte crear App Passwords.

1. Ve a [myaccount.google.com/security](https://myaccount.google.com/security).
2. Sección **How you sign in to Google** → **2-Step Verification** → activarla si está apagada.
3. Sigue el wizard (agregar tu celular).

Si ya tenías 2FA, salta este paso.

## Paso 2 — Generar un "App Password" (2 min)

1. Ve a [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords).
2. En **App name** pon: `HighOctaneWP`.
3. Click **Create**.
4. Google te muestra una contraseña de **16 caracteres con espacios** (ej: `abcd efgh ijkl mnop`).
5. **CÓPIALA** — solo se muestra una vez. Guárdala temporal.

Si el link te da error "The setting you're looking for is not available for your account":
- Es porque la cuenta es de Google Workspace y el admin debe habilitarlo, o
- 2FA no está bien activado (regresa al paso 1)

## Paso 3 — Instalar FluentSMTP (2 min)

1. WP admin → **Plugins → Add New**.
2. Busca `FluentSMTP`.
3. Click **Install Now** (~500K instalaciones, autor "WP Manage Ninja").
4. **Activate**.

## Paso 4 — Configurar FluentSMTP con Gmail (3 min)

1. WP admin → **Settings → FluentSMTP** (o en el menú lateral).
2. Click **Add Another Connection**.
3. En "Select Provider" elige **Gmail / Google Workspace**.
4. Pantalla de configuración:
   - **From Email**: `hoctanecoffee@gmail.com`
   - **From Name**: `High Octane Coffee`
   - **Force From Email**: ✓ (importante — sobreescribe el `wordpress@…` de WP)
   - **Return Path Path Match**: ✓
   - Método de conexión: **Manually setup / SMTP** (no OAuth — más simple)
   - **SMTP Host**: `smtp.gmail.com`
   - **SMTP Port**: `465`
   - **Encryption**: `SSL`
   - **Auto TLS**: `yes`
   - **Authentication**: `yes`
   - **SMTP Username**: `hoctanecoffee@gmail.com`
   - **SMTP Password**: pega la App Password del paso 2 (los espacios se pueden dejar o quitar, ambos funcionan)
5. **Save Connection**.

## Paso 5 — Test end-to-end

1. Pestaña **Email Test** de FluentSMTP.
2. **Send To**: tu propio email personal (para verificar).
3. **Send Test Email**.
4. Espera 5-10 segundos. Revisa tu Gmail → debe llegar con From "High Octane Coffee <hoctanecoffee@gmail.com>".

Si llega → todo funciona. Si no llega:
- Checa la pestaña **Email Logs** de FluentSMTP para ver el error específico
- Verifica que la App Password sea la correcta (regenera y prueba de nuevo)
- Confirma que el port sea 465 con SSL (algunos hosts bloquean 587)

## Paso 6 — Probar el flujo completo

**Waitlist:**
1. En el sitio Netlify → producto "Coming Soon" (ej. Hoodie) → tu email → **Notify Me**.
2. Deben llegar:
   - Confirmación de MailPoet al que se registró (double-opt-in)
   - `hoctanecoffee@gmail.com` recibe "🚀 New waitlist signup: High Octane Hoodie" con el branding verde/crema

**Compra:**
1. En el sitio → carrito → checkout con `4242 4242 4242 4242`.
2. Después de "Pay" deben llegar:
   - Cliente: "Thank you for your order" con logo + listado de productos + total (branded verde/crema)
   - Café (`hoctanecoffee@gmail.com`): "New Customer Order #XXX" (WC lo manda automáticamente)

## Notas útiles

**Rate limit de Gmail**: 500 emails/día para cuentas gratis. En un day típico del café mandarás ~10-30 emails (órdenes + waitlist). Nunca vas a llegar al límite.

**Deliverability**: como los emails salen literalmente de Gmail, aterrizan directo en la inbox de otros Gmails (Gmail confía en Gmail). Para Outlook/Yahoo/otros también suele llegar limpio.

**Emails aparecen "via gmail.com"**: en algunos clientes de correo (Outlook desktop principalmente) verán una etiqueta "via gmail.com" o "from High Octane Coffee via gmail.com". Es normal y no afecta la deliverability — solo indica que el envío fue via Gmail SMTP. Si en el futuro quieres que aparezca solo `orders@highoctaneco.com` sin el "via", tendrías que pagar Google Workspace (~$6/mes por usuario) — pero para una cafetería pequeña es innecesario.

**Rotar la App Password**: si en el futuro sales del proyecto o el cliente quiere seguridad extra, va a [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords), borra "HighOctaneWP", regenera otra, y actualiza en FluentSMTP.
