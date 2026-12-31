import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useMotionValue, useScroll, useTransform } from 'framer-motion'
import {
  BANO_INICIO, BANO_VIDEO, BANO_VIDEO_RESPALDO, CIUDAD, CORREO, EMPRESA, ESPECIALIDADES, EXPERIENCIA, MOVIL, REDES, TELEFONO, TELEFONO_LINK, mailLink, usuarioDe, waLink,
} from './config.js'
import { EASE, useMovil, useSinEntradas, useSinMovimiento, useSuavizado } from './movimiento.js'
import VideoAuto from './VideoAuto.jsx'
import VideoScroll, { Ventana } from './VideoScroll.jsx'

const ANIO = new Date().getFullYear()

/* Aparición suave al entrar en pantalla */
function Rev({ children, delay = 0, className = '', as = 'div' }) {
  const sin = useSinEntradas()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={sin ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </M>
  )
}

function Etiqueta({ n, children, oscuro }) {
  return (
    <p className={`tec ${oscuro ? 'text-white/50' : 'text-carbon/50'}`}>
      ({n}) {children}
    </p>
  )
}

/* ───────────── 01 · Trayectoria ───────────── */

// Tramos del recorrido de scroll de la sección sticky (0 → 1)
// 360vh: dos tercios para recorrer el vídeo y un tercio para el contador (proporción 240/120).
const FIN_VIDEO = 0.667 //           0 → 0,667  el vídeo avanza (y rebobina al subir)
const OSCURO = [0.667, 0.82] //      el último fotograma se queda congelado y se oscurece
const CUENTA = [0.7, 0.94] //        el contador sube de 00 a 30 ligado al scroll

// Progreso → segundo del vídeo, empezando en BANO_INICIO (sin primer plano inicial).
// Pasado FIN_VIDEO queda congelado en el último fotograma.
const tiempoBano = (x, duracion) => {
  const fin = Math.max(0, duracion - 0.05)
  const inicio = Math.min(BANO_INICIO, fin)
  return inicio + Math.min(1, Math.max(0, x) / FIN_VIDEO) * (fin - inicio)
}

function VideoTrayectoria({ sin }) {
  const ref = useRef(null)

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const suave = useSuavizado(scrollYProgress) // misma física que el hero
  const fijo = useMotionValue(1) // sin animaciones: estado final
  const p = sin ? fijo : suave

  const oscuro = useTransform(p, OSCURO, [0, 0.6], { clamp: true })
  const contadorOp = useTransform(p, [CUENTA[0], CUENTA[0] + 0.07], [0, 1], { clamp: true })
  const contadorY = useTransform(p, [CUENTA[0], CUENTA[0] + 0.1], [60, 0], { clamp: true })
  const numero = useTransform(p, CUENTA, [0, 30], { clamp: true })
  const texto = useTransform(numero, (n) => String(Math.round(n)).padStart(2, '0'))
  const mas = useTransform(p, [CUENTA[1] - 0.015, CUENTA[1]], [0, 1], { clamp: true })
  const barra = useTransform(p, [0, 1], [0, 1])
  // Entrada: llega en el mismo tono que la sección de ladrillos y se aclara al empezar
  const entrada = useTransform(p, [0, 0.1], [0, 1], { clamp: true })
  const titularOp = useTransform(p, [CUENTA[0] - 0.08, CUENTA[0]], [1, 0], { clamp: true })
  const titularY = useTransform(p, [CUENTA[0] - 0.08, CUENTA[0]], [0, -30], { clamp: true })
  const selloOp = useTransform(p, [CUENTA[0], CUENTA[0] + 0.08], [1, 0.55], { clamp: true })

  return (
    <div ref={ref} data-oscuro="transparente" className={`relative bg-[#141414] ${sin ? 'h-svh' : 'h-[360vh]'}`}>
      <div className="sticky top-0 h-svh overflow-hidden text-white">
        {/*
          ───────────── VÍDEO DEL BAÑO ─────────────
          Rutas en src/config.js:
            BANO_VIDEO          = '/videos/bano-acabados.mp4'  (archivo en web/public/videos/)
            BANO_VIDEO_RESPALDO = baño.mp4 en GitHub, solo si falla el primero
          Activación táctil, silencio y recuperación: en VideoScroll.jsx
        */}
        <Ventana columna="lg:col-start-8">
          {/* aparece poco a poco desde #141414 */}
          <VideoScroll progreso={p} tiempo={tiempoBano} src={BANO_VIDEO} respaldo={BANO_VIDEO_RESPALDO} style={{ opacity: entrada }} />
          {/* Oscurecimiento progresivo al final */}
          <motion.div className="absolute inset-0 bg-black" style={{ opacity: oscuro }} />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent lg:hidden" />
        </Ventana>

        {/* Retícula arquitectónica (ordenador) */}
        <div className="pointer-events-none absolute inset-0 hidden grid-cols-12 px-10 lg:grid" aria-hidden="true">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} className={`border-l border-white/[0.06] ${i === 11 ? 'border-r' : ''}`} />
          ))}
        </div>

        {/* (01) Trayectoria: titular arriba, dentro del vídeo; se desvanece al llegar el contador */}
        <motion.div
          className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-[#141414]/80 via-[#141414]/35 to-transparent px-6 pb-28 pt-28 md:px-10 md:pt-32 lg:right-1/2 lg:bg-none lg:pr-3"
          style={{ opacity: titularOp, y: titularY }}
        >
          <div className="grid grid-cols-12 gap-x-6 border-t border-white/15 pt-6">
            <p className="tec col-span-12 text-white/60 md:col-span-3 lg:col-span-12">(01) Trayectoria</p>
            <p className="col-span-12 mt-6 max-w-4xl text-[clamp(22px,2.8vw,44px)] font-medium leading-[1.1] tracking-[-0.03em] text-white md:col-span-9 md:mt-0 lg:col-span-12 lg:mt-10">
              Una empresa de {CIUDAD} dedicada a la construcción y a la reforma: obra nueva, reformas integrales, cubiertas e impermeabilizaciones.
            </p>
          </div>
        </motion.div>

        {/* Contador 30+ ligado al scroll */}
        <motion.div
          className="absolute inset-0 grid place-items-center px-6 text-center lg:right-1/2 lg:pl-10 lg:pr-3"
          style={{ opacity: contadorOp, y: contadorY }}
        >
          <div>
            <p className="tec text-white/70">Años en el sector</p>
            <p
              className="mt-3 flex items-start justify-center font-light leading-[0.8] tracking-[-0.06em] text-[clamp(150px,24vw,360px)] lg:text-[clamp(200px,20vw,360px)]"
              style={{ fontVariantNumeric: 'tabular-nums' }}
              aria-label="Más de 30 años"
            >
              <motion.span>{texto}</motion.span>
              <motion.span className="mt-[0.08em] text-[0.35em] text-arena" style={{ opacity: mas }}>+</motion.span>
            </p>
            <p className="mt-8 text-lg font-medium tracking-[-0.01em] md:text-xl">{EXPERIENCIA}.</p>
          </div>
        </motion.div>

        {/* Pie técnico */}
        <div className="absolute inset-x-0 bottom-0 px-6 pb-6 md:px-10 lg:right-1/2 lg:pr-3">
          <div className="flex items-end justify-between gap-6">
            <span className="tec hidden text-white/60 sm:inline">Reforma integral — Baño</span>
            <motion.span style={{ opacity: selloOp }} className="tec border border-white/40 px-4 py-2.5 text-white">
              Se garantizan acabados profesionales
            </motion.span>
          </div>
          {!sin && (
            <div className="mt-4 h-px bg-white/15">
              <motion.div className="h-px origin-left bg-arena" style={{ scaleX: barra }} />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/* Móvil: una pantalla con scroll normal. Titular y contador se ven a la vez; el vídeo se reproduce solo. */
function TrayectoriaMovil({ sin }) {
  const cifra = useRef(null)
  const visto = useInView(cifra, { once: true, amount: 0.5 })
  const n = useMotionValue(sin ? 30 : 0)
  const texto = useTransform(n, (x) => String(Math.round(x)).padStart(2, '0'))

  useEffect(() => {
    if (sin) return n.set(30)
    if (!visto) return
    const a = animate(n, 30, { duration: 1, ease: 'easeOut' })
    return () => a.stop()
  }, [sin, visto, n])

  return (
    <div data-oscuro="transparente" className="relative overflow-hidden bg-[#141414] text-white">
      <Ventana columna="lg:col-start-8">
        <VideoAuto {...MOVIL.bano} fijo={sin} />
        <div className="absolute inset-0 bg-gradient-to-b from-[#141414]/85 via-[#141414]/50 to-[#141414]/80 lg:hidden" />
      </Ventana>
      <div className="relative flex min-h-svh flex-col justify-between gap-12 px-6 pb-8 pt-28 md:px-10 lg:w-1/2 [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:gap-8 [@media(max-height:500px)]:pt-24">
        <div className="border-t border-white/25 pt-6 [@media(max-height:500px)]:flex-1">
          <p className="tec text-white/75">(01) Trayectoria</p>
          <p className="mt-5 max-w-2xl text-[clamp(21px,5.8vw,40px)] [@media(max-height:500px)]:text-[22px] font-medium leading-[1.15] tracking-[-0.03em]">
            Una empresa de {CIUDAD} dedicada a la construcción y a la reforma: obra nueva, reformas integrales, cubiertas e impermeabilizaciones.
          </p>
        </div>
        <div>
          <p className="tec text-white/75">Años en el sector</p>
          <p
            ref={cifra}
            role="img"
            className="mt-3 flex items-start font-light leading-[0.8] tracking-[-0.06em] text-[clamp(112px,34vw,240px)] [@media(max-height:500px)]:text-[112px]"
            style={{ fontVariantNumeric: 'tabular-nums' }}
            aria-label="Más de 30 años"
          >
            <motion.span>{texto}</motion.span>
            <span className="mt-[0.08em] text-[0.35em] text-arena">+</span>
          </p>
          <p className="mt-6 text-lg font-medium tracking-[-0.01em]">{EXPERIENCIA}.</p>
          <span className="tec mt-6 inline-block border border-white/40 px-3 py-2.5">Se garantizan acabados profesionales</span>
        </div>
      </div>
    </div>
  )
}

export function Trayectoria() {
  const sin = useSinMovimiento()
  const movil = useMovil()
  return (
    <section id="trayectoria">
      {movil ? <TrayectoriaMovil sin={sin} /> : <VideoTrayectoria sin={sin} />}
    </section>
  )
}

/* ───────────── 02 · Especialidades ───────────── */
export function Especialidades() {
  const sin = useSinEntradas()
  return (
    <section id="especialidades" className="bg-piedra px-6 py-28 md:px-10 md:py-40">
      <div className="grid grid-cols-12 gap-x-6 border-t border-carbon/15 pt-6">
        <div className="col-span-12 md:col-span-3"><Etiqueta n="02">Especialidades</Etiqueta></div>
        <Rev className="col-span-12 mt-8 md:col-span-9 md:mt-0">
          <h2 className="text-[clamp(38px,11vw,150px)] md:text-[clamp(52px,9vw,150px)] font-medium leading-[0.88] tracking-[-0.055em]">Especialidades</h2>
        </Rev>
      </div>

      <ul className="mt-20 md:mt-28">
        {ESPECIALIDADES.map(([t, d], i) => (
          <motion.li
            key={t}
            className="group relative"
            initial={sin ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -8% 0px' }}
            transition={{ duration: 0.9, ease: EASE, delay: (i % 4) * 0.05 }}
          >
            <motion.span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-px origin-left bg-carbon/15"
              initial={sin ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
            />
            <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-arena/25 transition-transform duration-500 ease-[var(--ease-arq)] group-hover:scale-y-100" />
            <div className="relative grid grid-cols-12 items-baseline gap-x-6 py-7 md:py-9">
              <span className="tec col-span-2 text-carbon/45 md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="col-span-10 text-[clamp(22px,6.8vw,54px)] md:text-[clamp(26px,3.4vw,54px)] font-medium leading-none tracking-[-0.04em] transition-transform duration-500 ease-[var(--ease-arq)] group-hover:translate-x-3 md:col-span-6">
                {t}
              </h3>
              <p className="col-span-10 col-start-3 mt-3 max-w-sm text-sm leading-relaxed text-carbon/60 md:col-span-4 md:col-start-8 md:mt-0">{d}</p>
              <span aria-hidden="true" className="col-span-1 hidden text-right text-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block">→</span>
            </div>
          </motion.li>
        ))}
        <li className="h-px bg-carbon/15" aria-hidden="true" />
      </ul>
    </section>
  )
}

/* ───────────── 03 · Más sobre nosotros ───────────── */
function Redes() {
  const sin = useSinEntradas()
  const redes = [
    ['TikTok', REDES.tiktok],
    ['Instagram', REDES.instagram],
    ['YouTube', REDES.youtube],
  ].filter(([, url]) => url)
  if (!redes.length) return null
  return (
    <section id="redes" aria-labelledby="titulo-redes" className="grid scroll-mt-28 grid-cols-12 gap-x-6 border-t border-white/15 pt-6">
      <div className="col-span-12 md:col-span-3">
        <Etiqueta n="03" oscuro>Más sobre nosotros</Etiqueta>
      </div>
      <div className="col-span-12 mt-10 md:col-span-9 md:mt-0">
        <Rev>
          <h2 id="titulo-redes" className="text-[clamp(40px,6vw,96px)] font-medium leading-[0.92] tracking-[-0.05em]">
            Nuestro día a día en obra
          </h2>
        </Rev>
        <Rev delay={0.1}>
          <p className="mt-8 max-w-xl text-base leading-relaxed text-white/60 md:text-lg">
            En nuestras redes compartimos en vídeo el proceso real de nuestras reformas y sus acabados.
          </p>
        </Rev>
        <ul className="mt-14 border-b border-white/15">
          {redes.map(([red, url], i) => (
            <motion.li
              key={red}
              className="border-t border-white/15"
              initial={sin ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.9, ease: EASE, delay: i * 0.06 }}
            >
              <a href={url} target="_blank" rel="noopener noreferrer" className="group relative grid grid-cols-12 items-baseline gap-x-6 py-6 md:py-8">
                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-white/[0.04] transition-transform duration-500 ease-[var(--ease-arq)] group-hover:scale-y-100" />
                <span className="tec relative col-span-2 text-white/40 md:col-span-1">{String(i + 1).padStart(2, '0')}</span>
                <span className="relative col-span-8 text-[clamp(24px,6vw,48px)] font-medium leading-none tracking-[-0.04em] transition-transform duration-500 ease-[var(--ease-arq)] group-hover:translate-x-3 md:col-span-6 md:text-[clamp(26px,3vw,48px)]">
                  {red}
                  <span className="tec mt-3 block normal-case! text-white/50 md:hidden">{usuarioDe(url)}</span>
                </span>
                <span className="tec relative col-span-4 hidden normal-case! text-white/50 md:block">{usuarioDe(url)}</span>
                <span aria-hidden="true" className="relative col-span-2 text-right text-xl transition-transform duration-500 group-hover:translate-x-1 md:col-span-1">→</span>
              </a>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}

/* ───────────── 04 · Contacto ───────────── */
function Campo({ label, children }) {
  return (
    <label className="block border-b border-white/15 pb-3 pt-6 transition-colors focus-within:border-arena">
      <span className="tec block text-white/45">{label}</span>
      {children}
    </label>
  )
}
const input = 'mt-2 w-full bg-transparent text-lg text-piedra placeholder:text-white/25 focus:outline-none'

export function Contacto() {
  const [f, setF] = useState({ nombre: '', telefono: '', tipo: '', mensaje: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const texto = () =>
    [
      `¡Hola! Soy ${f.nombre}.`,
      f.telefono && `Teléfono: ${f.telefono}.`,
      f.tipo && `Tipo de trabajo: ${f.tipo}.`,
      f.mensaje,
      'Me gustaría que me deis un presupuesto.',
    ].filter(Boolean).join('\n')

  const enviar = (via) => (e) => {
    e.preventDefault()
    const form = e.currentTarget.form || e.currentTarget
    if (!form.reportValidity()) return
    const url = via === 'wa' ? waLink(texto()) : mailLink('Solicitud de presupuesto', texto())
    window.open(url, via === 'wa' ? '_blank' : '_self', 'noopener')
  }

  const directos = [
    ['Teléfono', TELEFONO, TELEFONO_LINK],
    ['WhatsApp', TELEFONO, waLink()],
  ]

  return (
    <footer data-oscuro="solido" className="bg-[#141414] px-6 pb-8 pt-28 text-piedra md:px-10 md:pt-40">
      <Redes />
      <div id="contacto" className="mt-28 grid scroll-mt-20 grid-cols-12 gap-x-6 gap-y-20 border-t border-white/15 pt-6 md:mt-40">
        <div className="col-span-12 md:col-span-6">
          <Etiqueta n="04" oscuro>Contacto</Etiqueta>
          <Rev>
            <h2 className="mt-10 text-[clamp(48px,7vw,116px)] font-medium leading-[0.9] tracking-[-0.05em]">
              Iniciemos tu proyecto.
            </h2>
          </Rev>
          <Rev delay={0.1}>
            <a href={mailLink()} className="group mt-12 inline-block text-[clamp(16px,5.2vw,26px)] md:text-[clamp(20px,2.4vw,36px)] font-medium tracking-[-0.02em]">
              {CORREO}
              <span className="mt-1 block h-px origin-left bg-arena transition-transform duration-500 ease-[var(--ease-arq)] group-hover:scale-x-0" />
            </a>
          </Rev>
          <dl className="mt-14 max-w-md">
            {directos.map(([k, v, href]) => (
              <div key={k} className="flex items-baseline justify-between border-t border-white/12 py-4 last:border-b">
                <dt className="tec text-white/45">{k}</dt>
                <dd>
                  <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener" className="transition-colors hover:text-arena">
                    {v} <span aria-hidden="true">↗</span>
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <form className="col-span-12 md:col-span-5 md:col-start-8" onSubmit={enviar('wa')} noValidate={false}>
          <p className="tec text-white/45">Solicitud de presupuesto</p>
          <Campo label="Nombre"><input className={input} required value={f.nombre} onChange={set('nombre')} autoComplete="name" /></Campo>
          <Campo label="Teléfono"><input className={input} type="tel" value={f.telefono} onChange={set('telefono')} autoComplete="tel" /></Campo>
          <Campo label="Tipo de trabajo">
            <select className={`${input} appearance-none`} value={f.tipo} onChange={set('tipo')}>
              <option value="" className="text-carbon">Selecciona una opción</option>
              {ESPECIALIDADES.map(([t]) => <option key={t} className="text-carbon">{t}</option>)}
            </select>
          </Campo>
          <Campo label="Mensaje"><textarea className={`${input} resize-none`} rows={3} value={f.mensaje} onChange={set('mensaje')} placeholder="Cuéntanos qué quieres hacer" /></Campo>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <button type="submit" className="flex flex-1 items-center justify-between bg-piedra px-5 py-4 text-sm text-carbon transition-colors hover:bg-arena">
              Enviar por WhatsApp <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={enviar('mail')} className="flex flex-1 items-center justify-between border border-white/40 px-5 py-4 text-sm transition-colors hover:border-piedra hover:bg-piedra hover:text-carbon">
              Enviar por correo <span aria-hidden="true">→</span>
            </button>
          </div>
          <p className="mt-5 text-xs leading-relaxed text-white/40">
            El formulario abre WhatsApp o tu correo con el mensaje ya escrito. La web no guarda ningún dato. Usaremos tus datos solo para atender tu solicitud:{' '}
            <a href="/privacidad" className="underline underline-offset-2 hover:text-piedra">política de privacidad</a>.
          </p>
        </form>
      </div>

      <div className="tec mt-28 flex flex-col gap-3 border-t border-white/12 pt-6 text-white/40 md:flex-row md:justify-between">
        <span>© {ANIO} {EMPRESA} · {CIUDAD}</span>
        <span className="flex gap-5">
          <a href="/aviso-legal" className="hover:text-piedra">Aviso legal</a>
          <a href="/privacidad" className="hover:text-piedra">Privacidad</a>
          <a href="/cookies" className="hover:text-piedra">Cookies</a>
        </span>
        <span>41°39′N 4°43′W</span>
      </div>
    </footer>
  )
}
