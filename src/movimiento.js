import { useEffect, useSyncExternalStore } from 'react'
import { useMotionValue } from 'framer-motion'

export const EASE = [0.65, 0, 0.35, 1]

// ORDENADOR: el scrubbing por scroll (vídeos y contador), el preloader y las apariciones funcionan SIEMPRE,
// aunque el equipo tenga activado "reducir movimiento" (allí nada se mueve si no se usa la rueda).
// MÓVIL Y TABLETA: el scroll solo baja, los vídeos se reproducen solos (VideoAuto.jsx) y, con
// "reducir movimiento", se ven imágenes fijas.
// Solo para pruebas: con ?estatico en la dirección se ve la versión sin animaciones.
const ESTATICO = typeof location !== 'undefined' && /[?&]estatico\b/.test(location.search)

/**
 * Desplazamiento suave a una sección al pulsar un enlace interno (href="#redes", "#contacto"…).
 * Si la sección no existe, el enlace se comporta como siempre.
 */
export function irASeccion(e) {
  const hash = e.currentTarget.getAttribute('href')
  const destino = document.getElementById(hash.slice(1))
  if (!destino) return
  e.preventDefault()
  history.replaceState(null, '', hash)
  destino.scrollIntoView({ behavior: 'smooth' })
}

/** Silencio total: React no admite defaultMuted ni volume como atributos, se fijan en el elemento. */
export function silenciar(v) {
  if (!v) return
  v.muted = true
  v.defaultMuted = true
  v.volume = 0
}

function useMedia(consulta) {
  return useSyncExternalStore(
    (avisar) => {
      const m = window.matchMedia(consulta)
      m.addEventListener('change', avisar)
      return () => m.removeEventListener('change', avisar)
    },
    () => window.matchMedia(consulta).matches,
  )
}

/** true en móviles y tabletas (pantalla estrecha o táctil): versión sin vídeos ligados al scroll. */
export function useMovil() {
  return useMedia('(max-width: 1023px), (pointer: coarse)')
}

/** true con ?estatico, o en móvil si el usuario ha pedido reducir el movimiento. */
export function useSinMovimiento() {
  const movil = useMovil()
  const reducido = useMedia('(prefers-reduced-motion: reduce)')
  return ESTATICO || (movil && reducido)
}

/** true si los textos deben verse desde el principio, sin animación de entrada. */
export function useSinEntradas() {
  const movil = useMovil()
  return useSinMovimiento() || movil
}

/**
 * Devuelve una copia suavizada de un MotionValue (p. ej. scrollYProgress).
 * Misma "física" que el scrubbing del vídeo del hero: en cada frame recorre
 * un 22 % de la distancia que falta, así que bajar avanza y subir rebobina con inercia suave.
 */
export function useSuavizado(origen, activo = true, k = 0.22) {
  const salida = useMotionValue(origen.get())
  useEffect(() => {
    if (!activo) return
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
  }, [origen, salida, activo, k])
  return salida
}
