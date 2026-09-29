import { useEffect, useRef } from 'react'
import { useMotionValueEvent, type MotionValue } from 'framer-motion'

interface FrameSequenceProps {
  /** Ruta base sin trailing slash, ej. "/img/hero-frames-h" */
  path: string
  /** Cantidad de frames (nombres esperados: f001.webp, f002.webp, ...) */
  count: number
  /** MotionValue de framer-motion con progress 0-1 que decide qué frame mostrar */
  progress: MotionValue<number>
  /** Extensión de los archivos, default 'webp' */
  ext?: string
  className?: string
  /** Fallback mientras cargan los frames (opcional) */
  poster?: string
  /** Ancho intrínseco del canvas — coincide con el frame para no re-escalar */
  width?: number
  height?: number
}

/**
 * Apple-style scroll-driven frame sequence. Precarga N imágenes WebP y
 * las dibuja en un <canvas> según el `progress` (0-1) que le llega como
 * MotionValue. Cero decode de video, cero useState en cada frame:
 *
 * - Preload paralelo de todos los frames
 * - useMotionValueEvent actualiza el canvas fuera de React
 * - Solo se dibuja si el frame ya cargó; si no, se reintenta cuando cargue
 * - El canvas ocupa 100% del contenedor con object-cover-like sizing
 *
 * Escrito para reemplazar <video autoPlay loop> en heros donde el scroll
 * debe controlar la progresión, típico de páginas de producto Apple.
 */
export default function FrameSequence({
  path,
  count,
  progress,
  ext = 'webp',
  className,
  poster,
  width,
  height,
}: FrameSequenceProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const imagesRef = useRef<(HTMLImageElement | null)[]>([])
  const lastFrameRef = useRef(-1)
  const posterDrawnRef = useRef(false)

  /* preload */
  useEffect(() => {
    imagesRef.current = new Array(count).fill(null)
    for (let i = 0; i < count; i++) {
      const img = new Image()
      img.decoding = 'async'
      img.src = `${path}/f${String(i + 1).padStart(3, '0')}.${ext}`
      img.onload = () => {
        imagesRef.current[i] = img
        // Si es el frame que actualmente toca mostrar, dibújalo
        if (i === lastFrameRef.current) draw(i)
        // También asegura que el primer frame se pinte apenas cargue
        if (i === 0 && !posterDrawnRef.current) {
          draw(0)
          posterDrawnRef.current = true
        }
      }
      imagesRef.current[i] = img.complete && img.naturalWidth ? img : null
    }
  }, [path, count, ext])

  function draw(index: number) {
    const canvas = canvasRef.current
    const img = imagesRef.current[index]
    if (!canvas || !img || !img.complete || !img.naturalWidth) return
    // Ajustar canvas al tamaño natural del frame la primera vez
    if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
    }
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.drawImage(img, 0, 0)
  }

  useMotionValueEvent(progress, 'change', (p) => {
    const clamped = Math.max(0, Math.min(1, p))
    const idx = Math.min(count - 1, Math.round(clamped * (count - 1)))
    if (idx === lastFrameRef.current) return
    lastFrameRef.current = idx
    draw(idx)
  })

  return (
    <div className={className} style={{ position: 'relative' }}>
      {poster && (
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ zIndex: 0 }}
        />
      )}
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="relative h-full w-full object-cover"
        style={{
          objectFit: 'cover',
          transform: 'translateZ(0)',
          willChange: 'contents',
          zIndex: 1,
        }}
      />
    </div>
  )
}
