import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Tras un deploy, los chunks con el hash viejo ya no existen: quien tenía el
// sitio abierto y entra a /checkout se queda sin chunk. Recargamos una vez para
// traer el index.html nuevo. 'hoc_reload' evita el bucle: si el chunk vuelve a
// fallar justo al cargar, no se recarga otra vez (lo atrapa el ErrorBoundary
// del checkout, con su botón "Reload").
const RELOAD_KEY = 'hoc_reload'
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (sessionStorage.getItem(RELOAD_KEY)) return
    sessionStorage.setItem(RELOAD_KEY, '1')
  } catch {
    return // sin sessionStorage no hay forma de frenar un bucle: mejor no recargar
  }
  e.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Cargó bien: se libera la marca para que un segundo deploy en la misma sesión
// también recargue. Con espera, para que un chunk que falla nada más montar
// (p. ej. abriendo /checkout directo tras la recarga) no vuelva a recargar.
window.setTimeout(() => {
  try {
    sessionStorage.removeItem(RELOAD_KEY)
  } catch {
    /* ignore */
  }
}, 10_000)
