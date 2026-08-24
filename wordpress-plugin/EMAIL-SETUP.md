# Email setup — IONOS SMTP + FluentSMTP

Aprovechamos el email `info@highoctaneco.com` que el cliente ya creó en IONOS. Sin cuenta nueva, con branding total (los correos salen de `info@highoctaneco.com` sin ninguna etiqueta "via …" en clientes de correo). IONOS ya tiene los DNS records de SPF/DKIM configurados para el dominio → excelente deliverability.

## Paso 1 — Confirmar credenciales del email en IONOS (2 min)

Necesitas la contraseña de la casilla de email — la misma que usas para entrar al webmail de IONOS. Si no la recuerdas, entra al panel de IONOS → **Email → Mailbox** → `info@highoctaneco.com` → **Change password** y anótala.

## Paso 2 — Instalar FluentSMTP (2 min)

1. WP admin → **Plugins → Add New**.
2. Busca `FluentSMTP`.
3. Click **Install Now** en el plugin de "WP Manage Ninja" (~500K instalaciones).
4. **Activate**.

## Paso 3 — Configurar FluentSMTP con IONOS (5 min)

1. WP admin → **Settings → FluentSMTP**.
2. Click **Add Another Connection**.
3. En "Select Provider" elige **Other SMTP** (IONOS no tiene su propio conector, pero funciona perfecto con el genérico).
4. Configuración:

   **Sender Settings:**
   - **From Email**: `info@highoctaneco.com`
   - **From Name**: `High Octane Coffee`
   - **Force From Email**: ✓ (importante — sobreescribe el default de WP)
   - **Return Path**: ✓

   **SMTP Server:**
   - **SMTP Host**: `smtp.ionos.com`
   - **SMTP Port**: `465`
   - **Encryption**: `SSL`
   - **Auto TLS**: yes
   - **Authentication**: yes
   - **SMTP Username**: `info@highoctaneco.com`
   - **SMTP Password**: la contraseña de la casilla (del paso 1)

5. **Save Connection**.

*Si el port 465/SSL no funciona en tu IONOS, prueba con:*
- Port `587`, Encryption **TLS** (STARTTLS)

## Paso 4 — Test end-to-end

1. Pestaña **Email Test** de FluentSMTP.
2. **Send To**: tu email personal (para verificar).
3. **Send Test Email**.
4. Espera 5-10 segundos. Revisa tu inbox → debe llegar con:
   - **From**: `High Octane Coffee <info@highoctaneco.com>`
   - **Sin** ninguna etiqueta "via …"
   - En Gmail/Outlook debería mostrar el nombre completo del negocio

Si NO llega:
- **Email Logs** de FluentSMTP para ver el error
- Verifica que la contraseña sea la de la casilla, NO la de tu login de IONOS
- Si el port 465 falla, prueba 587 con TLS
- Si te dice "authentication failed": crea un nuevo password para la casilla (a veces IONOS los rota o hay caracteres especiales que confunden)

## Paso 5 — Probar el flujo completo

**Waitlist:**
1. En el sitio Netlify → producto "Coming Soon" (Hoodie) → tu email → **Notify Me**.
2. Deben llegar:
   - Confirmación de MailPoet al que se registró (double-opt-in)
   - `info@highoctaneco.com` recibe "🚀 New waitlist signup: High Octane Hoodie" branded con verde/crema

**Compra:**
1. Sitio → carrito → checkout con `4242 4242 4242 4242`.
2. Después de "Pay":
   - Cliente: "Thank you for your order" con logo + productos + total (branded)
   - `info@highoctaneco.com` recibe "New Customer Order #XXX" (WC lo manda automático)

## Paso 6 — Que la notificación del waitlist llegue al email correcto

Por default, el plugin envía la notificación del waitlist al `admin_email` de WordPress (probablemente el email del creador del sitio). Para que llegue a `info@highoctaneco.com`:

**Opción A — cambio en WP admin (más simple):**
1. WP admin → **Settings → General** → **Administration Email Address** → `info@highoctaneco.com`.
2. Guarda. WordPress te mandará un email de confirmación al nuevo — click el link para confirmar.

**Opción B — override en wp-config.php:**
Si prefieres no cambiar el admin_email por otras razones, edita `wp-config.php` y agrega arriba de `require_once ABSPATH . 'wp-settings.php';`:

```php
define('HOC_CAFE_NOTIFY_EMAIL', 'info@highoctaneco.com');
```

Cualquiera de las dos funciona.

## Notas

**Deliverability**: como los emails salen del propio dominio del sitio, los SPF/DKIM/DMARC records de IONOS los alinean automáticamente. Deben llegar limpios a Gmail, Outlook, Yahoo, iCloud, etc.

**Rate limits**: IONOS típicamente permite ~500-1000 emails/día por casilla (depende del plan). Un coffee shop no llega ni cerca.

**Múltiples casillas**: si el cliente crea `orders@highoctaneco.com` después, puede duplicar la config en FluentSMTP y rutear ordenes por ese email vs waitlist por el otro (opcional, no necesario ahora).
