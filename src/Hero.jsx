import { forwardRef, useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { EXPERIENCIA, HERO_VIDEO, HERO_VIDEO_RESPALDO, MENU, waLink } from './config.js'
import { EASE, silenciar } from './movimiento.js'


/**
 * Hero con vídeo controlado por el scroll (scrubbing).
 * El contenedor mide 330vh; dentro, un bloque sticky de 100vh muestra el vídeo.
 * Al bajar, el vídeo avanza; al subir, rebobina.
 */
const Hero = forwardRef(function Hero({ listo, sinMovimiento }, ref) {
  const videoRef = useRef(null)
  const [hayVideo, setHayVideo] = useState(false)
  const duracionRef = useRef(0) // duración real (video.duration), leída en onLoadedMetadata

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const textoY = useTransform(scrollYProgress, [0, 1], [0, -80])
  const pista = useTransform(scrollYProgress, [0, 0.05], [1, 0])
  // Fundido final hacia el fondo de la transición de ladrillos (#141414): sin corte en seco
  const fundido = useTransform(scrollYProgress, [0.86, 1], [0, 1], { clamp: true })

  // ── Scrubbing: el progreso del scroll fija el currentTime del vídeo ──
  // Se suaviza con una interpolación en cada frame para que no vaya a tirones.
  const objetivo = useRef(0)
  const actual = useRef(0)
  const raf = useRef(0)

  function paso() {
    raf.current = 0
    const v = videoRef.current
    if (!v) return
    actual.current += (objetivo.current - actual.current) * 0.22
    if (Math.abs(objetivo.current - actual.current) < 0.002) actual.current = objetivo.current
    if (!v.seeking) v.currentTime = actual.current
    if (actual.current !== objetivo.current || v.seeking) raf.current = requestAnimationFrame(paso)
  }

  useMotionValueEvent(scrollYProgress, 'change', (p) => {
    const v = videoRef.current
    const d = duracionRef.current
    if (!hayVideo || sinMovimiento || !v || !d) return
    // El recorrido completo del scroll (0 → 1) se reparte sobre la duración real del vídeo.
    objetivo.current = p * Math.max(0, d - 0.05)
    if (!raf.current) raf.current = requestAnimationFrame(paso)
  })

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  // iOS/Safari: hace falta "activar" el vídeo con un gesto para poder moverlo con currentTime.
  useEffect(() => {
    const activar = () => {
      // los tres vídeos de la página, no solo el del hero
      for (const v of document.querySelectorAll('video')) v.play().then(() => v.pause()).catch(() => {})
      window.removeEventListener('touchstart', activar)
    }
    window.addEventListener('touchstart', activar, { passive: true })
    return () => window.removeEventListener('touchstart', activar)
  }, [])

  const entrada = (d) => ({
    initial: sinMovimiento ? false : { y: '105%' },
    animate: listo ? { y: '0%' } : undefined,
    transition: { duration: 1.1, ease: EASE, delay: d },
  })
  const aparece = (d) => ({
    initial: sinMovimiento ? false : { opacity: 0, y: 18 },
    animate: listo ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease: EASE, delay: d },
  })

  return (
    <section id="inicio" ref={ref} data-oscuro="transparente" className={`relative bg-carbon ${sinMovimiento ? 'h-svh' : 'h-[330vh]'}`}>
      <div className="sticky top-0 h-svh overflow-hidden text-white">
        {/*
          ───────────── VÍDEO DEL HERO ─────────────
          Rutas en src/config.js:
            HERO_VIDEO          = '/videos/reforma-led.mp4'  (archivo en web/public/videos/)
            HERO_VIDEO_RESPALDO = copia en GitHub, solo si falla la primera
          Vídeo vertical: object-cover + object-center rellena todo el fondo sin deformarlo.
          Para un scrubbing aún más fino, exporta con un fotograma clave en cada frame:
            ffmpeg -i original.mp4 -an -c:v libx264 -pix_fmt yuv420p -g 1 -crf 23 -movflags +faststart reforma-led.mp4
        */}
        <video
          ref={(v) => {
            videoRef.current = v
            silenciar(v)
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          muted
          playsInline
          crossOrigin="anonymous"
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          onLoadedMetadata={(e) => {
            const v = e.currentTarget
            silenciar(v)
            const d = Number.isFinite(v.duration) ? v.duration : 0
            duracionRef.current = d
            setHayVideo(d > 0)
          }}
          onVolumeChange={(e) => silenciar(e.currentTarget)}
        >
          <source src={HERO_VIDEO} type="video/mp4" />
          <source src={HERO_VIDEO_RESPALDO} type="video/mp4" />
        </video>

        {/* Capa muy ligera sobre el vídeo + degradados solo detrás de los textos */}
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-black/55 via-black/10 via-45% to-transparent md:w-3/5" />
        <div className="absolute inset-y-0 right-0 hidden w-2/5 bg-gradient-to-l from-black/45 to-transparent md:block" />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/35 to-transparent" />

        {/* Cuadrícula arquitectónica */}
        <div className="pointer-events-none absolute inset-0 grid grid-cols-4 px-6 md:grid-cols-12 md:px-10" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <motion.span
              key={i}
              className={`origin-top border-l border-white/[0.06] ${i >= 4 ? 'hidden md:block' : ''} ${i === 3 ? 'border-r md:border-r-0' : ''} ${i === 11 ? 'border-r' : ''}`}
              initial={sinMovimiento ? false : { scaleY: 0 }}
              animate={listo ? { scaleY: 1 } : undefined}
              transition={{ duration: 1.4, ease: EASE, delay: 0.05 + i * 0.05 }}
            />
          ))}
        </div>

        {/* Contenido */}
        <motion.div style={{ y: sinMovimiento ? 0 : textoY }} className="relative z-10 grid h-full grid-cols-12 gap-x-6 px-6 pb-24 pt-28 md:px-10">
          <div className="col-span-12 self-end md:col-span-6">
            <motion.p {...aparece(0.15)} className="tec mb-7 text-arena">Valladolid — Construcción y reformas</motion.p>
            <h1 className="text-[clamp(35px,11.5vw,64px)] md:text-[clamp(40px,5.4vw,92px)] font-medium leading-[0.92] tracking-[-0.045em]">
              <span className="block overflow-hidden pb-[0.06em]"><motion.span className="block" {...entrada(0.1)}>Construcciones</motion.span></span>
              <span className="block overflow-hidden pb-[0.06em]"><motion.span className="block" {...entrada(0.22)}>Ferconstru S.L.</motion.span></span>
            </h1>
            <motion.p {...aparece(0.45)} className="mt-7 max-w-md text-base leading-relaxed text-white/80 md:text-lg">
              {EXPERIENCIA} construyendo espacios sólidos, funcionales y atemporales.
            </motion.p>
            <motion.a
              {...aparece(0.6)}
              href={waLink()}
              target="_blank"
              rel="noopener"
              className="mt-8 flex items-center justify-between border border-white/60 px-5 py-4 text-sm transition-colors hover:bg-white hover:text-carbon md:hidden"
            >
              Iniciar Proyecto <span aria-hidden="true">→</span>
            </motion.a>
          </div>

          <motion.nav {...aparece(0.55)} aria-label="Secciones" className="col-span-3 col-start-10 hidden self-end md:block">
            <ul className="border-b border-white/15">
              {MENU.map(([n, t, href]) => (
                <li key={n} className="border-t border-white/15">
                  <a href={href} className="group flex items-baseline gap-5 py-3.5 text-sm">
                    <span className="tec text-white/45">{n}</span>
                    <span className="transition-all duration-500 group-hover:translate-x-1.5 group-hover:text-arena">{t}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a
              href={waLink()}
              target="_blank"
              rel="noopener"
              className="mt-8 flex items-center justify-between border border-white/60 px-5 py-4 text-sm transition-colors duration-300 hover:bg-white hover:text-carbon"
            >
              Iniciar Proyecto <span aria-hidden="true">→</span>
            </a>
          </motion.nav>
        </motion.div>

        {/* Fundido hacia la sección de ladrillos */}
        {!sinMovimiento && <motion.div className="pointer-events-none absolute inset-0 z-20 bg-[#141414]" style={{ opacity: fundido }} />}

        {/* Pie: indicación de scroll y coordenadas */}
        {!sinMovimiento && <motion.div {...aparece(0.8)} className="absolute inset-x-0 bottom-0 z-10 px-6 pb-6 md:px-10" aria-hidden="true">
          <div className="tec flex items-center justify-between text-white/55">
            {!sinMovimiento && <motion.span style={{ opacity: pista }}>Desliza<span className="hidden sm:inline"> para recorrer la obra</span> ↓</motion.span>}
            <span className="hidden sm:inline">41°39′N 4°43′W</span>
          </div>
        </motion.div>}
      </div>
    </section>
  )
})

export default Hero
