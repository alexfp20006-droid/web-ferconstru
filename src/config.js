// Datos de la empresa: todo lo editable está aquí.

export const EMPRESA = 'Construcciones y Reformas Ferconstru S.L.'
export const CIUDAD = 'Valladolid'
// Datos para el aviso legal y la política de privacidad.
export const CIF = 'B47563531'
export const DOMICILIO = 'Calle Estío, n.º 9 Bis, 47153 Valladolid'
// Inscripción en el Registro Mercantil (tomo, folio y hoja). Vacío = no se muestra.
export const REGISTRO = ''
export const EXPERIENCIA = 'Más de 30 años de experiencia'

export const TELEFONO = '625 38 44 82'
export const TELEFONO_LINK = 'tel:+34625384482'
export const CORREO = 'info@construccionesferconstru.es'

const MENSAJE_WA =
  '¡Hola! Me gustaría concertar una cita para estructurar las ideas que tengo en mente y que me deis un presupuesto.'
export const waLink = (texto = MENSAJE_WA) =>
  'https://wa.me/34625384482?text=' + encodeURIComponent(texto)
export const mailLink = (asunto = 'Solicitud de presupuesto', cuerpo = '') =>
  `mailto:${CORREO}?subject=${encodeURIComponent(asunto)}${cuerpo ? '&body=' + encodeURIComponent(cuerpo) : ''}`

// Redes sociales de la sección «(03) Más sobre nosotros».
// Una red con dirección vacía ('') no se muestra. Para activarla, pon su dirección.
export const REDES = {
  tiktok: 'https://www.tiktok.com/@ferconstru.s.l',
  instagram: 'https://www.instagram.com/ferconstru.s.l/',
  youtube: 'https://www.youtube.com/@ferconstru.s.l',
}

// Nombre visible de cada perfil (se calcula a partir de la dirección)
export const usuarioDe = (url) => '@' + url.replace(/\/+$/, '').split('/').filter((t) => t && t !== 'shorts').pop().replace(/^@/, '')

// Vídeo de los ladrillos (transición entre la sala y el baño).
// El archivo local está recodificado con un fotograma clave en cada frame para rebobinar sin tirones.
export const LADRILLOS_VIDEO = '/videos/ladrillos.mp4'
export const LADRILLOS_VIDEO_RESPALDO =
  'https://raw.githubusercontent.com/alexfp20006-droid/web-ferconstru/main/Ladrillos.mp4'

/* ─────────────────────────────────────────────────────────────
   VÍDEO DEL HERO
   1. Archivo principal (servido por Vercel desde la propia web, carga más rápido):
        web/public/videos/reforma-led.mp4   →   '/videos/reforma-led.mp4'
   2. Copia de respaldo en GitHub: solo se usa si el archivo local no carga.
   Para cambiar el vídeo, sustituye el archivo manteniendo el nombre.
   La duración se lee sola del archivo: no hay que tocar nada más.
   ───────────────────────────────────────────────────────────── */
export const HERO_VIDEO = '/videos/reforma-led.mp4'
export const HERO_VIDEO_RESPALDO =
  'https://raw.githubusercontent.com/alexfp20006-droid/web-ferconstru/main/Ied%20hall.mp4'

/* ─────────────────────────────────────────────────────────────
   VÍDEO DE LA SECCIÓN TRAYECTORIA (baño)
   1. Archivo principal, servido por Vercel desde la propia web:
        web/public/videos/bano-acabados.mp4   →   '/videos/bano-acabados.mp4'
   2. Copia de respaldo en GitHub (baño.mp4): solo si falla el archivo local.
      Ojo: GitHub guarda la «ñ» como «n» + tilde, por eso la dirección lleva %CC%83.
   La duración se lee sola del archivo.
   ───────────────────────────────────────────────────────────── */
export const BANO_VIDEO = '/videos/bano-acabados.mp4'
// Segundo del vídeo desde el que empieza el recorrido. El clip arranca con un primer plano
// de la ducha (la cámara se aleja después); con 0.6 se salta ese primer plano.
// Pon 0 para usar el vídeo completo desde el principio.
export const BANO_INICIO = 0.6
export const BANO_VIDEO_RESPALDO =
  'https://raw.githubusercontent.com/alexfp20006-droid/web-ferconstru/main/ban%CC%83o.mp4'

/* Versiones para móvil: 720p, 30 fps y menos de 1,5 MB, sin sonido. Se reproducen solas (VideoAuto.jsx).
   poster = primer fotograma · posterFin = imagen fija si no se puede reproducir.
   El del baño ya está recortado desde BANO_INICIO. */
export const MOVIL = {
  sala: { src: '/videos/movil-sala.mp4', poster: '/img/movil-sala.jpg' },
  ladrillos: { src: '/videos/movil-ladrillos.mp4', poster: '/img/movil-ladrillos.jpg', posterFin: '/img/movil-ladrillos-fin.jpg' },
  bano: { src: '/videos/movil-bano.mp4', poster: '/img/movil-bano.jpg', posterFin: '/img/movil-bano-fin.jpg' },
}

export const ESPECIALIDADES = [
  ['Reformas integrales', 'Reforma completa de la vivienda, de la distribución a los acabados.'],
  ['Obra nueva', 'Construcción de obra nueva.'],
  ['Reformas de viviendas', 'Reformas parciales e integrales: baños, cocinas, ventanas, suelos, techos de pladur y acabados.'],
  ['Cubiertas y tejados', 'Construcción y reparación de cubiertas y tejados.'],
  ['Impermeabilizaciones', 'Impermeabilización de cubiertas, terrazas y otras superficies.'],
  ['Cerramientos', 'Muros perimetrales, vallados de fincas y delimitación de parcelas.'],
  ['Construcción y albañilería', 'Trabajos de albañilería y construcción en general.'],
  ['Fontanería y electricidad', 'Instalaciones completas, renovación de redes de agua y saneamiento, cuadros eléctricos e iluminación en reformas integrales y locales.'],
  ['Mantenimiento y reparaciones', 'Mantenimiento preventivo y reparaciones en edificios y comunidades.'],
]

// Menú numerado del hero
export const MENU = [
  ['01', 'Reformas integrales', '#especialidades'],
  ['02', 'Obra nueva', '#especialidades'],
  ['03', 'Especialidades', '#especialidades'],
  ['04', 'Contacto', '#contacto'],
  ['05', 'Redes sociales', '#redes'],
]
