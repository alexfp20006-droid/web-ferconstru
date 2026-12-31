import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import Hero from './Hero.jsx'
import Ladrillos from './Ladrillos.jsx'
import { Contacto, Especialidades, Trayectoria } from './Secciones.jsx'
import { CIUDAD, EMPRESA, MENU, TELEFONO, TELEFONO_LINK, waLink } from './config.js'
import { EASE, irASeccion, useMovil, useSinEntradas, useSinMovimiento } from './movimiento.js'

const LOGO = '/img/logo-800.webp'
// El logo original (color) se vuelve monocromo al llegar a la barra.
const F_COLOR = 'brightness(1) invert(0)'
const F_BLANCO = 'brightness(0) invert(1)'
const F_NEGRO = 'brightness(0) invert(0)'

export default function App() {
  const sinMovimiento = useSinMovimiento()
  const movil = useMovil()
  const sinEntradas = useSinEntradas()
  const [listo, setListo] = useState(sinEntradas) // false mientras se ve el preloader (solo en ordenador)
  const velo = movil ? '' : 'backdrop-blur-md' // en móvil, barra sin desenfoque: fondo más opaco
  const [sobreOscuro, setSobreOscuro] = useState(true)
  const [enPie, setEnPie] = useState(false)
  const [desplazado, setDesplazado] = useState(false)
  const [menu, setMenu] = useState(false)
  const heroRef = useRef(null)

  // Secuencia de entrada: 0–1,2 s logo centrado; después vuela a la barra.
  useEffect(() => {
    if (listo) return
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    document.documentElement.style.overflow = 'hidden'
    const t = setTimeout(() => setListo(true), 1200)
    return () => {
      clearTimeout(t)
      document.documentElement.style.overflow = '' // pase lo que pase, el scroll queda libre
    }
  }, [listo])

  // Enlaces directos (…/#redes, …/#contacto): React pinta las secciones después de que el navegador
  // busque la dirección, así que se baja aquí, al terminar la entrada. Se ajusta cuando carga la tipografía.
  useEffect(() => {
    const destino = listo && document.getElementById(location.hash.slice(1))
    if (!destino) return
    destino.scrollIntoView({ behavior: 'instant' })
    const y = window.scrollY
    let vigente = true
    document.fonts?.ready.then(() => {
      if (vigente && Math.abs(window.scrollY - y) < 5) destino.scrollIntoView({ behavior: 'instant' })
    })
    return () => { vigente = false }
  }, [listo])

  // La barra cambia de tono según la sección que tenga debajo.
  // Las secciones oscuras llevan data-oscuro="transparente" (barra sin fondo) o "solido" (barra con fondo).
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    setDesplazado(y > 8)
    const punto = y + 40 // mitad de la barra
    let modo = null
    for (const s of document.querySelectorAll('[data-oscuro]')) {
      const r = s.getBoundingClientRect()
      const top = r.top + y
      if (punto >= top && punto < top + r.height) {
        modo = s.dataset.oscuro
        break
      }
    }
    setSobreOscuro(!!modo)
    setEnPie(modo === 'solido')
  })

  const claro = sobreOscuro || menu

  return (
    <LayoutGroup>
      {/* Preloader */}
      <AnimatePresence>
        {!listo && (
          <motion.div
            key="pre"
            className="fixed inset-0 z-50 grid place-items-center bg-piedra"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8, ease: EASE }}
            aria-hidden="true"
          >
            <motion.img
              layoutId="logo"
              src={LOGO}
              alt=""
              className="h-auto w-[min(72vw,560px)]"
              initial={{ opacity: 0, filter: F_COLOR }}
              animate={{ opacity: 1, filter: F_COLOR }}
              transition={{ opacity: { duration: 0.6 } }}
            />
            <div className="tec absolute inset-x-6 bottom-8 flex items-center gap-6 text-carbon/50 md:inset-x-10">
              <span>{CIUDAD}</span>
              <span className="h-px flex-1 bg-carbon/15">
                <motion.span className="block h-px origin-left bg-carbon/60" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.15, ease: 'linear' }} />
              </span>
              <span>Construcción y reformas</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Barra de navegación: logo arriba a la izquierda */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-[background-color,color,border-color] duration-500 ${
          claro
            ? `border-b text-white ${
                menu
                  ? 'border-transparent'
                  : enPie
                    ? `border-white/12 ${movil ? 'bg-carbon' : 'bg-carbon/85'} ${velo}`
                    : desplazado
                      ? `border-white/10 ${movil ? 'bg-[#141414]/95' : 'bg-black/25'} ${velo}` // sobre vídeos: velo oscuro desenfocado
                      : 'border-transparent'
              }`
            : `border-b border-carbon/15 ${movil ? 'bg-piedra' : 'bg-piedra/90'} text-carbon ${velo}`
        }`}
      >
        <div className="flex h-20 items-center justify-between px-6 md:px-10">
          <a href="#inicio" aria-label={`${EMPRESA}, inicio`} className="block h-11 md:h-12">
            {listo && (
              <motion.img
                layoutId="logo"
                src={LOGO}
                alt={EMPRESA}
                className="h-full w-auto"
                initial={{ filter: sinEntradas ? (claro ? F_BLANCO : F_NEGRO) : F_COLOR }}
                animate={{ filter: claro ? F_BLANCO : F_NEGRO }}
                transition={{ layout: { duration: 0.8, ease: EASE }, filter: { duration: sinEntradas ? 0 : 0.8, ease: EASE } }}
              />
            )}
          </a>
          <div className="tec flex items-center gap-6 md:gap-8">
            <span className="hidden opacity-60 md:inline">{CIUDAD} — Construcción y reformas</span>
            <a href={TELEFONO_LINK} className="transition-opacity hover:opacity-60">{TELEFONO}</a>
            <button type="button" onClick={() => setMenu(!menu)} className="md:hidden" aria-expanded={menu} aria-controls="menu-movil">
              {menu ? 'Cerrar' : 'Menú'}
            </button>
          </div>
        </div>
      </header>

      {/* Menú móvil */}
      <AnimatePresence>
        {menu && (
          <motion.nav
            id="menu-movil"
            aria-label="Secciones"
            className="fixed inset-0 z-30 flex flex-col justify-end bg-carbon px-6 pb-10 pt-24 text-white md:hidden"
            initial={sinMovimiento ? false : { clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={sinMovimiento ? undefined : { clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <ul className="border-b border-white/15">
              {MENU.map(([n, t, href]) => (
                <li key={n} className="border-t border-white/15">
                  <a href={href} onClick={(e) => { setMenu(false); irASeccion(e) }} className="flex items-baseline gap-5 py-5 text-3xl font-medium tracking-[-0.03em]">
                    <span className="tec text-white/45">{n}</span>{t}
                  </a>
                </li>
              ))}
            </ul>
            <a href={waLink()} target="_blank" rel="noopener" className="mt-8 flex items-center justify-between border border-white/60 px-5 py-4 text-sm">
              Iniciar Proyecto <span aria-hidden="true">→</span>
            </a>
          </motion.nav>
        )}
      </AnimatePresence>

      <main>
        <Hero ref={heroRef} listo={listo} sinMovimiento={sinMovimiento} />
        <Ladrillos />
        <Trayectoria />
        <Especialidades />
      </main>
      <Contacto />
    </LayoutGroup>
  )
}
