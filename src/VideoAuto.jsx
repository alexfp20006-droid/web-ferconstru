import { useEffect, useRef, useState } from 'react'
import { silenciar } from './movimiento.js'

/*
  Vídeo de la versión móvil: el scroll no lo toca. Se reproduce solo, sin sonido, cuando se ve al menos
  la mitad, se pausa al salir y se queda en el último fotograma al terminar.
  · poster: primer fotograma, visible hasta que el vídeo arranca (así no hay huecos).
  · posterFin: imagen fija si el navegador bloquea la reproducción o con «reducir movimiento» (fijo).
  · prioridad: solo el del hero; los demás no descargan nada hasta que se empieza a bajar y están cerca.
*/
export default function VideoAuto({ src, poster, posterFin = poster, fijo = false, prioridad = false, className = '' }) {
  const caja = useRef(null)
  const video = useRef(null)
  const [cerca, setCerca] = useState(prioridad)
  const [enMarcha, setEnMarcha] = useState(false)
  const [bloqueado, setBloqueado] = useState(false)

  // Descarga: tras el primer movimiento de scroll y a menos de media pantalla de distancia
  useEffect(() => {
    if (cerca || fijo) return
    let io
    const vigilar = () => {
      io = new IntersectionObserver(([e]) => e.isIntersecting && setCerca(true), { rootMargin: '50% 0px' })
      io.observe(caja.current)
    }
    if (window.scrollY > 0) vigilar()
    else window.addEventListener('scroll', vigilar, { once: true, passive: true })
    return () => {
      window.removeEventListener('scroll', vigilar)
      io?.disconnect()
    }
  }, [cerca, fijo])

  // Reproducción
  useEffect(() => {
    const v = video.current
    if (!cerca || fijo || !v) return
    let visible = false
    const reproducir = () => {
      silenciar(v)
      v.play().then(() => setBloqueado(false), (e) => e.name !== 'AbortError' && setBloqueado(true))
    }
    // Al volver de otra app, o con el primer toque si el móvil la había bloqueado (modo de bajo consumo)
    const retomar = () => {
      if (!visible || document.hidden || v.ended || !v.paused) return
      if (v.error) v.load()
      reproducir()
    }
    const io = new IntersectionObserver(
      ([e]) => {
        const mitad = 0.5 * Math.min(e.boundingClientRect.height, window.innerHeight)
        const ahora = e.isIntersecting && e.intersectionRect.height >= mitad - 1
        if (ahora === visible) return
        visible = ahora
        if (visible) reproducir()
        else v.pause()
      },
      { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] },
    )
    io.observe(caja.current)
    document.addEventListener('visibilitychange', retomar)
    window.addEventListener('pageshow', retomar)
    window.addEventListener('touchend', retomar, { passive: true })
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', retomar)
      window.removeEventListener('pageshow', retomar)
      window.removeEventListener('touchend', retomar)
    }
  }, [cerca, fijo])

  const capa = `pointer-events-none absolute inset-0 h-full w-full object-cover ${className}`
  return (
    <div ref={caja} className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <img src={fijo || bloqueado ? posterFin : poster} alt="" className={capa} fetchPriority={prioridad ? 'high' : undefined} />
      {!fijo && (
        <video
          ref={video}
          className={`${capa} ${enMarcha ? '' : 'opacity-0'}`}
          src={cerca ? src : undefined}
          muted
          playsInline
          preload={cerca ? 'auto' : 'none'}
          disablePictureInPicture
          onTimeUpdate={(e) => e.currentTarget.currentTime > 0 && setEnMarcha(true)}
          onError={() => { setEnMarcha(false); setBloqueado(true) }}
          onVolumeChange={(e) => silenciar(e.currentTarget)}
        />
      )}
    </div>
  )
}
