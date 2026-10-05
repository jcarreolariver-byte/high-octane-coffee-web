import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useScroll, useSpring, useTransform } from 'framer-motion'
import FrameSequence from './FrameSequence'

interface ScrollExpandMediaProps {
  mediaType?: 'image' | 'video' | 'frames'
  /** Requerido salvo mediaType='frames'. */
  mediaSrc?: string
  /** Optional portrait-oriented video for mobile. Cuando se define, en
   *  pantallas <768px el <video> usa este archivo (más ligero + orientación
   *  correcta) en lugar de `mediaSrc`. */
  mediaSrcMobile?: string
  /** Solo mediaType='frames': directorio con f001.webp, f002.webp, ... */
  framesPath?: string
  /** Solo mediaType='frames' (mobile): directorio para <768px */
  framesPathMobile?: string
  /** Solo mediaType='frames': cantidad de frames en cada directorio. */
  framesCount?: number
  /** Solo mediaType='frames': cantidad en la versión mobile (default = framesCount) */
  framesCountMobile?: number
  posterSrc?: string
  bgImageSrc: string
  title?: string | string[]
  titleAccent?: string   // línea pequeña debajo del título (ej: "& EATERY")
  subtitle?: ReactNode
  scrollToExpand?: string
  children?: ReactNode
}

/**
 * Native-scroll variant of the 21st.dev "Scroll media expansion hero" concept.
 * A tall (200vh) outer section holds a sticky viewport-height stage. Scroll progress
 * comes from useScroll (passive listeners only) — the browser owns the scroll, so
 * iOS Safari behaves natively before / during / after the section. No hijacking.
 */
const ScrollExpandMedia = ({
  mediaType = 'image',
  mediaSrc,
  mediaSrcMobile,
  framesPath,
  framesPathMobile,
  framesCount = 40,
  framesCountMobile,
  posterSrc,
  bgImageSrc,
  title,
  titleAccent,
  subtitle,
  scrollToExpand,
  children,
}: ScrollExpandMediaProps) => {
  const sectionRef = useRef<HTMLElement | null>(null)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })

  // media grows from a small poster-card to a near-fullscreen frame.
  // Scale interpolates cleanly (unitless) — mixing 'px' and 'vw' en useTransform
  // silently breaks the animation on some browsers.
  /* Mobile: amplitud reducida 0.82→1 (antes 0.68→1). Con los frames que
     ya tienen zoom natural del video, 47% de escala extra se sentía como
     cámara errática. 18% apenas da la sensación de "crece al scrollear"
     sin pelear con el contenido. Desktop se queda igual. */
  const mediaScaleRaw = useTransform(scrollYProgress, [0, 0.9], isMobile ? [0.82, 1] : [0.36, 1])
  const mediaScale = useSpring(mediaScaleRaw, isMobile
    ? { damping: 50, stiffness: 500, mass: 0.35 }
    : { damping: 30, stiffness: 220, mass: 0.6 })
  const mediaOverlay = useTransform(scrollYProgress, [0, 0.9], [0.4, 0.1])

  /* Parallax de texto desactivado en móvil — con la escala del media
     cambiando, el movimiento extra del título genera percepción de
     "saltos" en lugar de parallax sutil. */
  const textShift = useTransform(scrollYProgress, [0, 0.9], [0, isMobile ? 0 : 20])
  const textShiftNeg = useTransform(scrollYProgress, [0, 0.9], [0, isMobile ? 0 : -20])

  // background photo fades as the media grows to take over.
  // En mobile lo mantenemos a full opacity — una animación menos compitiendo
  // por compositor, y las montañas se ven detrás del video creciendo.
  const bgOpacity = useTransform(scrollYProgress, [0, 0.9], isMobile ? [1, 1] : [1, 0])

  // scroll cue disappears quickly
  const cueOpacity = useTransform(scrollYProgress, [0, 0.15], [1, 0])

  // title puede ser string (se splitea por espacios) o string[] (una línea por item)
  const words = Array.isArray(title) ? title : title ? title.split(' ') : []

  return (
    <section
      ref={sectionRef}
      className="relative h-[200vh] w-full"
      style={{ contain: 'paint' }}
    >
      {/* 100svh en lugar de 100dvh — svh es el "small viewport" que NO
          cambia cuando el browser móvil oculta/muestra su barra de
          direcciones al scrollear. Con dvh el stage se redimensiona
          en pleno movimiento y se siente como "respiro" raro en el video. */}
      <div
        className="sticky top-0 flex h-[100svh] w-full items-center justify-center overflow-hidden"
        style={{ contain: 'layout paint style', isolation: 'isolate' }}
      >
        {/* fullscreen background (fades out) */}
        <motion.div className="absolute inset-0 z-0" style={{ opacity: bgOpacity }}>
          <img src={bgImageSrc} alt="" className="h-full w-full object-cover object-center" />
          <div className="absolute inset-0 bg-ink/15" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/20 via-transparent to-ink/70" />
        </motion.div>

        {/* expanding media — fixed final size, scaled down via transform.
            will-change + translateZ hints force GPU compositing y un layer
            propio para el video, evitando reflows del layout en cada frame
            del scroll (bug de scroll tropezado). */}
        <motion.div
          className="relative z-0 overflow-hidden rounded-[20px] ring-1 ring-white/10 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.6)]"
          style={{
            width: '92vw',
            height: '80vh',
            scale: mediaScale,
            transformOrigin: 'center center',
            willChange: 'transform',
            translateZ: 0,
            backfaceVisibility: 'hidden',
            // aísla al video en su propio contexto de rendering para
            // que scroll + otros efectos no compitan por el mismo layer
            contain: 'layout paint style',
            isolation: 'isolate',
          }}
        >
          {mediaType === 'frames' && framesPath ? (
            /* Apple-style scroll-driven frame sequence.
               framer motion pasa scrollYProgress al canvas y éste dibuja
               el frame correspondiente. Cero decode de video en scroll. */
            <FrameSequence
              path={isMobile && framesPathMobile ? framesPathMobile : framesPath}
              count={isMobile && framesCountMobile ? framesCountMobile : framesCount}
              progress={scrollYProgress}
              poster={posterSrc}
              className="h-full w-full"
            />
          ) : mediaType === 'video' && mediaSrc ? (
            /* Responsive video: si hay mediaSrcMobile, el navegador escoge
               entre las dos <source> según media query. */
            <video
              key={mediaSrcMobile ? `${mediaSrc}|${mediaSrcMobile}` : mediaSrc}
              poster={posterSrc}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              controls={false}
              disablePictureInPicture
              className="pointer-events-none h-full w-full object-cover"
              style={{ transform: 'translateZ(0)', willChange: 'transform' }}
            >
              {mediaSrcMobile && (
                <source src={mediaSrcMobile} type="video/mp4" media="(max-width: 767px)" />
              )}
              <source src={mediaSrc} type="video/mp4" />
            </video>
          ) : mediaSrc ? (
            <img src={mediaSrc} alt={words.join(' ') || 'Media'} className="h-full w-full object-cover" />
          ) : null}
          <motion.div className="absolute inset-0 bg-ink" style={{ opacity: mediaOverlay }} />
          <div className="pointer-events-none absolute inset-3 rounded-[14px] border border-white/10" />
        </motion.div>

        {/* title — printed on top of the media, letterpress vintage treatment
            (matches the rest of the site). Cream ink, rough inked edges,
            slight offset misregistration, subtle shadow for legibility. */}
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center text-center">
          {words.map((w, i) => (
            <motion.h1
              key={i}
              className="font-display display-tight ink-rough text-white-cool text-[clamp(2.2rem,10vw,7.5rem)] [text-shadow:0_3px_10px_rgba(0,0,0,0.55),1.5px_2px_0_rgba(192,57,43,0.7)]"
              style={{ x: i % 2 === 0 ? textShiftNeg : textShift }}
            >
              {w}
            </motion.h1>
          ))}
          {titleAccent && (
            <motion.p
              className="font-display ink-rough text-white-cool mt-2 text-[clamp(1rem,3.2vw,2rem)] tracking-[0.06em] [text-shadow:0_3px_10px_rgba(0,0,0,0.55)]"
              style={{ x: words.length % 2 === 0 ? textShiftNeg : textShift }}
            >
              {titleAccent}
            </motion.p>
          )}
        </div>

        {/* subtitle + scroll cue at the bottom */}
        <motion.div
          className="pointer-events-none absolute bottom-[10vh] z-10 flex flex-col items-center gap-3 text-center"
          style={{ opacity: cueOpacity }}
        >
          {subtitle}
          {scrollToExpand && (
            <p className="data-label mt-2 animate-pulse text-white-cool [text-shadow:0_2px_10px_rgba(0,0,0,0.7)]">
              {scrollToExpand}
            </p>
          )}
        </motion.div>
      </div>

      {/* optional post-hero children (kept for API parity) */}
      {children && <div className="relative z-20">{children}</div>}
    </section>
  )
}

export default ScrollExpandMedia
