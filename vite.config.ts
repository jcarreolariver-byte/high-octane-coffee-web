import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// Respaldo de la URL pública. index.html usa %VITE_SITE_URL% (og:url, og:image,
// twitter:image); si la variable no existe (p. ej. en Netlify), Vite deja el
// texto literal y las vistas previas de WhatsApp/Facebook salen rotas.
const DEFAULT_SITE_URL = 'https://highoctaneco.com'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env / .env.[mode] / variables del sistema — la que exista gana; si no
  // hay ninguna, producción. Sin barra final para no generar "//img/...".
  const env = loadEnv(mode, process.cwd(), '')
  process.env.VITE_SITE_URL = (env.VITE_SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '')

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
