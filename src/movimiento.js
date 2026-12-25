import { useEffect } from 'react'
import { useMotionValue } from 'framer-motion'

export const EASE = [0.65, 0, 0.35, 1]

// El scrubbing por scroll (vídeos y contador), el preloader y las apariciones funcionan SIEMPRE,
// aunque el equipo tenga activado "reducir movimiento".
// Solo para pruebas: con ?estatico en la dirección se ve la versión sin animaciones.
const ESTATICO = typeof location !== 'undefined' && /[?&]estatico\b/.test(location.search)

/** Silencio total: React no admite defaultMuted ni volume como atributos, se fijan en el elemento. */
export function silenciar(v) {
  if (!v) return
  v.muted = true
  v.defaultMuted = true
  v.volume = 0
}

/** true solo si se pide la versión estática con ?estatico. */
export function useSinMovimiento() {
  return ESTATICO
}

/**
 * Devuelve una copia suavizada de un MotionValue (p. ej. scrollYProgress).
 * Misma "física" que el scrubbing del vídeo del hero: en cada frame recorre
 * un 22 % de la distancia que falta, así que bajar avanza y subir rebobina con inercia suave.
 */
export function useSuavizado(origen, k = 0.22) {
  const salida = useMotionValue(origen.get())
  useEffect(() => {
    let raf = 0
    const paso = () => {
      const objetivo = origen.get()
      const actual = salida.get()
      const siguiente = actual + (objetivo - actual) * k
      if (Math.abs(objetivo - siguiente) < 0.0005) {
        salida.set(objetivo)
        raf = 0
        return
      }
      salida.set(siguiente)
      raf = requestAnimationFrame(paso)
    }
    const quitar = origen.on('change', () => {
      if (!raf) raf = requestAnimationFrame(paso)
    })
    return () => {
      quitar()
      cancelAnimationFrame(raf)
    }
  }, [origen, salida, k])
  return salida
}
