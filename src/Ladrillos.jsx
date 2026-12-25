import { useRef } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'framer-motion'
import { LADRILLOS_VIDEO, LADRILLOS_VIDEO_RESPALDO } from './config.js'
import { silenciar, useSinMovimiento, useSuavizado } from './movimiento.js'

/*
  Transición entre el vídeo de la sala y el del baño (contenedor de 280vh):
  las letras «FERCONSTRU S.L.» se construyen al bajar con la rueda y se deshacen al subir.

  La sección se monta sobre los últimos 100vh del hero (margen negativo), que ya está fundido
  a #141414: así el vídeo aparece en el sitio, sin un hueco negro de una pantalla entre los dos.
*/

// Tramos del recorrido (0 → 1). La escena está clavada en pantalla hasta 0,82.
// El vídeo llega al 100 % en FIN_VIDEO, se mantiene un momento y solo después empieza a fundirse.
const ENTRADA = [0, 0.05]
const FIN_VIDEO = 0.74
const SALIDA = [0.83, 1]

export default function Ladrillos() {
  const sin = useSinMovimiento()
  const ref = useRef(null)
  const videoRef = useRef(null)
  const duracion = useRef(0) // duración real (video.duration)
  const pendiente = useRef(null)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end 0.6'] })
  const suave = useSuavizado(scrollYProgress) // misma física que los otros vídeos
  const fijo = useMotionValue(FIN_VIDEO) // versión ?estatico: nombre completo
  const p = sin ? fijo : suave

  const tiempoDe = (x) => Math.min(1, Math.max(0, x) / FIN_VIDEO) * duracion.current
  const fijarTiempo = (t) => {
    const v = videoRef.current
    if (!v || !duracion.current) return
    if (v.seeking) pendiente.current = t
    else v.currentTime = t
  }
  useMotionValueEvent(p, 'change', (x) => fijarTiempo(tiempoDe(x)))

  const opacidad = useTransform(p, [...ENTRADA, ...SALIDA], [0, 1, 1, 0], { clamp: true })

  return (
    <section
      ref={ref}
      data-oscuro="transparente"
      role="img"
      aria-label="Ferconstru S.L. en grandes letras de ladrillo"
      className={`pointer-events-none relative ${sin ? 'h-svh bg-[#141414]' : '-mt-[100svh] h-[280vh]'}`}
    >
      {/* Fondo oscuro a partir de donde acaba el hero */}
      {!sin && <div className="absolute inset-x-0 bottom-0 top-[calc(100svh-3px)] bg-[#141414]" />}

      <div className="sticky top-0 h-svh overflow-clip">
        <motion.div className="absolute inset-0 grid place-items-center bg-[#141414]" style={{ opacity: sin ? 1 : opacidad }}>
          {/*
            Pantallas apaisadas: object-cover a pantalla completa.
            Pantallas estrechas (móvil, tableta): el vídeo ocupa todo el ancho para que
            el nombre se lea entero, con los bordes fundidos en el fondo.
            Zoom fijo de 1,07 descentrado: deja fuera las marcas de las esquinas sin cortar ni la F ni el
            punto final. No subirlo: el nombre ocupa casi todo el ancho del vídeo.
          */}
          <div className="relative aspect-video w-full overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_25%,#000_80%,transparent_98%)] [@media(min-aspect-ratio:7/4)]:[mask-image:linear-gradient(to_bottom,#000_80%,transparent_98%)] [@media(min-aspect-ratio:7/4)]:aspect-auto [@media(min-aspect-ratio:7/4)]:h-full">
            <video
              ref={(v) => {
                videoRef.current = v
                silenciar(v) // muted + defaultMuted + volume = 0
              }}
              className="pointer-events-none absolute inset-0 h-full w-full origin-[66.9%_0%] scale-[1.07] object-cover object-center"
              muted
              playsInline
              crossOrigin="anonymous"
              preload="auto"
              disablePictureInPicture
              aria-hidden="true"
              onLoadedMetadata={(e) => {
                const v = e.currentTarget
                silenciar(v)
                duracion.current = Number.isFinite(v.duration) ? v.duration : 0
                if (duracion.current) v.currentTime = tiempoDe(p.get())
              }}
              onSeeked={() => {
                if (pendiente.current == null) return
                const t = pendiente.current
                pendiente.current = null
                fijarTiempo(t)
              }}
              onVolumeChange={(e) => silenciar(e.currentTarget)}
            >
              <source src={LADRILLOS_VIDEO} type="video/mp4" />
              <source src={LADRILLOS_VIDEO_RESPALDO} type="video/mp4" />
            </video>
            {/* Los bordes se funden con mask-image; esta capa solo hace legible la barra superior */}
            <div className="absolute inset-x-0 top-0 hidden h-1/4 bg-gradient-to-b from-[#141414]/70 to-transparent [@media(min-aspect-ratio:7/4)]:block" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
