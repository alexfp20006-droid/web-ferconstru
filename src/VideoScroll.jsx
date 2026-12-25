import { useEffect, useLayoutEffect, useRef } from 'react'
import { motion, useMotionValueEvent } from 'framer-motion'
import { silenciar } from './movimiento.js'

/*
  Vídeo movido por el scroll. Los tres vídeos de la web usan este componente, así que comparten:
  · Activación táctil: el primer gesto hace play() + pause() para despertar el decodificador del móvil.
    Si el navegador lo rechaza, se reintenta en el siguiente gesto.
  · Saltos que no terminan: si un cambio de currentTime se queda colgado, se repite y se despierta el vídeo.
  · Vuelta desde otra app (WhatsApp, TikTok…): se reactivan y se colocan en el punto que marca el scroll.
*/
const ESPERA_SALTO = 700 // ms que se espera a que termine un salto antes de darlo por colgado
const ESPERA_PLAY = 3000
const TACTIL = typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0

const videos = new Set() // controladores de los vídeos montados

const descargado = (v, t) => {
  for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= t && t <= v.buffered.end(i)) return true
  return false
}

function crearControlador(leerTiempo) {
  let v = null
  let activo = false
  let activando = 0 // instante del último play() en curso
  let pendiente = false
  let inicioSalto = 0
  let colgados = 0
  let recargado = false
  let reloj = 0

  const colocar = () => {
    if (!v || !(v.duration > 0) || !Number.isFinite(v.duration)) return
    if (v.seeking) {
      const queda = ESPERA_SALTO - (performance.now() - inicioSalto)
      if (queda > 0) {
        pendiente = true
        if (!reloj) reloj = setTimeout(() => { reloj = 0; if (pendiente) colocar() }, queda + 10)
        return
      }
      // Con los datos ya descargados, 4 saltos colgados = vídeo suspendido. Si aún descarga, más paciencia.
      if (TACTIL && ++colgados >= (descargado(v, leerTiempo(v.duration)) ? 4 : 10) && !recargado) return recargar()
      if (TACTIL) { activo = false; activar() }
    }
    pendiente = false
    const t = leerTiempo(v.duration)
    if (!v.seeking && Math.abs(v.currentTime - t) < 0.001) return
    inicioSalto = performance.now()
    v.currentTime = t
  }

  const activar = () => {
    if (!v || activo) return
    const ahora = performance.now()
    if (activando && ahora - activando < ESPERA_PLAY) return
    activando = ahora
    const el = v
    silenciar(el)
    Promise.resolve(el.play()).then(
      () => { el.pause(); activo = true; activando = 0; colocar() },
      () => { activando = 0 }, // rechazado: se reintenta en el siguiente gesto
    )
  }

  const recargar = () => {
    recargado = true
    activo = false
    activando = 0
    colgados = 0
    pendiente = false
    v.load() // al leer los metadatos se vuelve a colocar según el scroll
    activar()
  }

  return {
    set video(el) { v = el },
    colocar,
    activar,
    terminado() { // salto completado
      colgados = 0
      if (pendiente) colocar()
    },
    recuperar() {
      if (!v) return
      recargado = false
      if (v.error || v.readyState < 2) return recargar()
      activo = false
      activando = 0
      colgados = 0
      inicioSalto = 0 // un salto a medias al salir de la página ya no cuenta
      activar()
      colocar()
    },
    parar() { clearTimeout(reloj); reloj = 0 },
  }
}

const activarTodos = () => videos.forEach((c) => c.activar())
let ultimaVuelta = 0
const recuperarTodos = () => {
  if (!TACTIL || performance.now() - ultimaVuelta < 500) return // visibilitychange y pageshow llegan juntos
  ultimaVuelta = performance.now()
  videos.forEach((c) => c.recuperar())
}

if (typeof window !== 'undefined' && TACTIL) {
  for (const e of ['touchstart', 'touchend', 'scroll']) window.addEventListener(e, activarTodos, { passive: true })
  document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && recuperarTodos())
  window.addEventListener('pageshow', (e) => e.persisted && recuperarTodos())
}

/**
 * progreso: MotionValue 0 → 1 · tiempo(progreso, duración): segundo del vídeo que toca
 */
export default function VideoScroll({ progreso, tiempo, src, respaldo, className = '', style }) {
  const ref = useRef(null)
  const control = useRef(null)
  if (!control.current) control.current = crearControlador((d) => tiempo(progreso.get(), d))

  useLayoutEffect(() => {
    const c = control.current
    c.video = ref.current
    silenciar(ref.current)
    videos.add(c)
    return () => {
      videos.delete(c)
      c.parar()
    }
  }, [])
  // Si los metadatos llegaron antes de montar los eventos
  useEffect(() => control.current.colocar(), [])

  useMotionValueEvent(progreso, 'change', () => control.current.colocar())

  return (
    <motion.video
      ref={ref}
      style={style}
      className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${className}`}
      muted
      playsInline
      crossOrigin="anonymous"
      preload="auto"
      disablePictureInPicture
      aria-hidden="true"
      onLoadedMetadata={(e) => {
        silenciar(e.currentTarget)
        control.current.colocar()
      }}
      onSeeked={() => control.current.terminado()}
      onVolumeChange={(e) => silenciar(e.currentTarget)}
    >
      <source src={src} type="video/mp4" />
      <source src={respaldo} type="video/mp4" />
    </motion.video>
  )
}

/**
 * Encuadre de los vídeos verticales. Móvil y tableta: pantalla completa.
 * Ordenador (lg): ventana vertical a toda la altura, alineada con la retícula de 12 columnas.
 * columna: clase con la posición, p. ej. 'lg:col-start-6'
 */
export function Ventana({ columna, children }) {
  return (
    <div className="absolute inset-0 lg:grid lg:grid-cols-12 lg:grid-rows-1 lg:gap-x-6 lg:px-10">
      <div className={`absolute inset-0 overflow-hidden lg:relative lg:inset-auto lg:col-span-4 ${columna} lg:h-full lg:w-full lg:max-w-[56.25svh] lg:justify-self-center lg:border-x lg:border-white/10`}>
        {children}
      </div>
    </div>
  )
}
