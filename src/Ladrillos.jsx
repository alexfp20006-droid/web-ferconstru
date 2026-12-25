import { useRef } from 'react'
import { motion, useMotionValue, useScroll, useTransform } from 'framer-motion'
import { LADRILLOS_VIDEO, LADRILLOS_VIDEO_RESPALDO, MOVIL } from './config.js'
import { useMovil, useSinMovimiento, useSuavizado } from './movimiento.js'
import VideoAuto from './VideoAuto.jsx'
import VideoScroll from './VideoScroll.jsx'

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
const tiempoLadrillos = (x, duracion) => Math.min(1, Math.max(0, x) / FIN_VIDEO) * duracion

const ENCUADRE = 'origin-[66.9%_0%] scale-[1.07]' // deja fuera las marcas de las esquinas

export default function Ladrillos() {
  return useMovil() ? <LadrillosMovil /> : <LadrillosEscritorio />
}

/* Móvil: una franja a todo el ancho, sin bloque fijo; las letras se construyen solas al verse. */
function LadrillosMovil() {
  const sin = useSinMovimiento()
  return (
    <section data-oscuro="transparente" role="img" aria-label="Ferconstru S.L. en grandes letras de ladrillo" className="bg-[#141414] py-8">
      <div className="relative aspect-video max-h-[80svh] w-full overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,#000_25%,#000_80%,transparent_98%)]">
        <VideoAuto {...MOVIL.ladrillos} fijo={sin} className={ENCUADRE} />
      </div>
    </section>
  )
}

function LadrillosEscritorio() {
  const sin = useSinMovimiento()
  const ref = useRef(null)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end 0.6'] })
  const suave = useSuavizado(scrollYProgress) // misma física que los otros vídeos
  const fijo = useMotionValue(FIN_VIDEO) // versión ?estatico: nombre completo
  const p = sin ? fijo : suave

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
            <VideoScroll
              progreso={p}
              tiempo={tiempoLadrillos}
              src={LADRILLOS_VIDEO}
              respaldo={LADRILLOS_VIDEO_RESPALDO}
              className={ENCUADRE}
            />
            {/* Los bordes se funden con mask-image; esta capa solo hace legible la barra superior */}
            <div className="absolute inset-x-0 top-0 hidden h-1/4 bg-gradient-to-b from-[#141414]/70 to-transparent [@media(min-aspect-ratio:7/4)]:block" />
          </div>
        </motion.div>
      </div>
    </section>
  )
}
