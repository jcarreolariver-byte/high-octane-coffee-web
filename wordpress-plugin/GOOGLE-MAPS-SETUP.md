# Google Maps API key — setup para autocomplete de direcciones

El checkout usa Google Places Autocomplete para:

- Sugerir direcciones mientras el cliente escribe (evita typos)
- Auto-llenar city / state / ZIP
- Calcular distancia real desde Monroe → free shipping si ≤ 10 mi

**Sin API key el sitio sigue funcionando** (el usuario tipea todo a mano y el
free shipping cae a los 4 postcodes core). Con la key, la experiencia es
mucho mejor.

## Setup (una vez, 5-10 min)

1. Entra a [console.cloud.google.com](https://console.cloud.google.com).
2. **Crear proyecto** — nombre: "High Octane Coffee".
3. **APIs & Services → Library** → busca y habilita:
   - **Places API** (necesaria para autocomplete)
   - **Maps JavaScript API** (necesaria para cargar la librería)
4. **APIs & Services → Credentials → Create Credentials → API Key**.
5. Copia el key.
6. **IMPORTANTE — restringir la key** para que nadie más la use:
   - Click en la key → **Application restrictions** → **HTTP referrers**
   - Agrega:
     - `https://highoctainenc.netlify.app/*` (staging)
     - `https://highoctaneco.com/*` (producción, post-launch)
     - `http://localhost:5190/*` (dev)
   - **API restrictions** → Restrict key → seleccionar **Places API** y **Maps JavaScript API**
   - Save.
7. **Billing**: Google requiere una tarjeta pero da **$200/mes de crédito gratis**.
   Nuestro uso estimado (< 5,000 autocompletes/mes) cabe HOLGADAMENTE en el free tier — el cliente no paga nada.

## Instalar la key en Netlify

1. Netlify → Site → **Site settings → Environment variables**
2. **Add a variable**:
   - Key: `VITE_GOOGLE_MAPS_KEY`
   - Value: (pega la key)
   - Scope: **All scopes**
3. **Trigger deploy** (Netlify → Deploys → Trigger deploy → Clear cache and deploy site).

Después del deploy, el campo "Street Address" del checkout empezará a sugerir
direcciones automáticamente.

## Verificar que funciona

1. Abre el sitio y ve a `/checkout` con algo en el carrito.
2. Empieza a tipear en Street Address (ej: "300 South").
3. Debe aparecer un dropdown con sugerencias de direcciones reales.
4. Al seleccionar una, city/state/ZIP se auto-llenan.
5. Si la dirección está a menos de 10 mi de Monroe, la sección Shipping del
   Order Summary debe cambiar a "Free Local Delivery (X.X mi from Monroe)".
