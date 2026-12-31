import { useEffect } from 'react'
import { CIF, CORREO, DOMICILIO, EMPRESA, REGISTRO, TELEFONO, TELEFONO_LINK } from './config.js'

const Correo = () => <a href={`mailto:${CORREO}`} className="underline underline-offset-4">{CORREO}</a>
const Externo = ({ href, children }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">{children}</a>
)

function Titular() {
  const filas = [
    ['Titular', EMPRESA],
    ['CIF', CIF],
    ['Domicilio', DOMICILIO],
    ['Datos registrales', REGISTRO], // no se muestra mientras esté vacío en config.js
    ['Teléfono', <a href={TELEFONO_LINK}>{TELEFONO}</a>],
    ['Correo', <Correo />],
  ].filter(([, v]) => v)
  return (
    <dl className="border-b border-carbon/15">
      {filas.map(([k, v]) => (
        <div key={k} className="grid gap-1 border-t border-carbon/15 py-4 sm:grid-cols-[180px_1fr]">
          <dt className="tec pt-1 text-carbon/60">{k}</dt>
          <dd className="break-words">{v}</dd>
        </div>
      ))}
    </dl>
  )
}

const PAGINAS = {
  '/aviso-legal': {
    titulo: 'Aviso legal',
    secciones: [
      ['Titular de la web', <Titular />],
      ['Objeto', <p>Esta web informa sobre los servicios de construcción y reforma de {EMPRESA} y facilita sus medios de contacto. En ella no se venden productos ni se contratan servicios. La información publicada no constituye un presupuesto ni una oferta vinculante.</p>],
      ['Uso de la web', <p>El acceso es libre y gratuito. Quien visita la web se compromete a utilizarla conforme a la ley y a no dañarla ni impedir su funcionamiento.</p>],
      ['Propiedad intelectual', <p>Los textos, las imágenes, los vídeos, el logotipo y el diseño de esta web pertenecen a {EMPRESA} o se utilizan con autorización de sus titulares. No pueden reproducirse ni utilizarse con fines comerciales sin permiso, salvo en los casos que permite la ley.</p>],
      ['Enlaces externos', <p>La web enlaza a WhatsApp, TikTok, Instagram y YouTube. Son servicios ajenos, con sus propias condiciones y políticas de privacidad, y {EMPRESA} no controla su contenido.</p>],
      ['Responsabilidad', <p>Procuramos que la información sea correcta y esté actualizada, pero puede contener errores o no estar disponible en algún momento. Si detectas alguno, escríbenos a <Correo />.</p>],
      ['Ley aplicable', <p>Esta web se rige por la ley española. Los conflictos se someterán a los juzgados y tribunales que correspondan según la ley, respetando siempre los derechos de los consumidores.</p>],
    ],
  },
  '/privacidad': {
    titulo: 'Política de privacidad',
    secciones: [
      ['Responsable de tus datos', <Titular />],
      ['Qué datos tratamos', <>
        <p>Los que tú nos das cuando nos llamas o nos escribes: nombre, teléfono, correo, tipo de trabajo y lo que nos cuentes en el mensaje.</p>
        <p>El formulario no envía ni guarda nada en esta web: abre WhatsApp o tu programa de correo con el mensaje escrito, y eres tú quien decide enviarlo.</p>
        <p>Al visitar la web, el proveedor de alojamiento trata datos técnicos de conexión, como la dirección IP, necesarios para mostrarla y mantenerla segura.</p>
      </>],
      ['Para qué y con qué base legal', <ul className="list-disc space-y-3 pl-5">
        <li>Atender tu consulta y preparar el presupuesto que nos pidas: aplicación de medidas previas a un contrato, a petición tuya (art. 6.1.b del RGPD).</li>
        <li>Realizar el trabajo, si nos lo encargas: ejecución del contrato (art. 6.1.b del RGPD).</li>
        <li>Cumplir obligaciones fiscales, contables y legales (art. 6.1.c del RGPD).</li>
        <li>Mantener la web disponible y segura: interés legítimo (art. 6.1.f del RGPD).</li>
      </ul>],
      ['Durante cuánto tiempo', <p>El necesario para atender tu consulta o realizar el trabajo. Después se conservan solo durante los plazos que exige la ley o mientras puedan derivarse responsabilidades.</p>],
      ['Quién puede recibirlos', <>
        <p>No vendemos tus datos. Solo se comunican a terceros si la ley obliga a ello o si es necesario para realizar el trabajo que nos encargues.</p>
        <p>Intervienen además los servicios que hacen posible la web y el contacto: Vercel (alojamiento), GitHub (copia de respaldo de los vídeos), WhatsApp, si eliges esa vía, Cloudflare, que recibe y reenvía los mensajes enviados a {CORREO}, y Microsoft, proveedor del buzón donde los leemos. Algunos pueden tratar datos fuera del Espacio Económico Europeo, con las garantías que describen en sus políticas: <Externo href="https://vercel.com/legal/privacy-policy">Vercel</Externo>, <Externo href="https://docs.github.com/site-policy/privacy-policies/github-privacy-statement">GitHub</Externo>, <Externo href="https://www.whatsapp.com/legal/privacy-policy-eea">WhatsApp</Externo>, <Externo href="https://www.cloudflare.com/privacypolicy/">Cloudflare</Externo> y <Externo href="https://privacy.microsoft.com/es-es/privacystatement">Microsoft</Externo>.</p>
      </>],
      ['Tus derechos', <>
        <p>Puedes pedir el acceso a tus datos, su rectificación o supresión, la limitación de su uso, su portabilidad, y oponerte a su tratamiento. Escríbenos a <Correo /> indicando qué derecho quieres ejercer. Si tenemos dudas razonables sobre tu identidad, podremos pedirte que la confirmes.</p>
        <p>Si crees que no hemos atendido bien tu solicitud, puedes reclamar ante la <Externo href="https://www.aepd.es">Agencia Española de Protección de Datos</Externo>.</p>
      </>],
      ['Datos necesarios', <p>No estás obligado a darnos tus datos, pero sin un medio de contacto no podremos responderte. No tomamos decisiones automatizadas ni elaboramos perfiles con ellos.</p>],
    ],
  },
  '/cookies': {
    titulo: 'Cookies',
    secciones: [
      ['Esta web no usa cookies', <p>No instalamos cookies propias ni de terceros, ni utilizamos herramientas de analítica o publicidad. Por eso no verás un aviso para aceptarlas.</p>],
      ['Enlaces a otras webs', <p>Si abres nuestros enlaces a WhatsApp, TikTok, Instagram o YouTube, esos servicios pueden usar sus propias cookies según sus políticas.</p>],
      ['Cambios', <p>Si en el futuro incorporamos cookies que necesiten tu permiso, actualizaremos esta página y te lo pediremos antes de instalarlas.</p>],
    ],
  },
}

export const rutaLegal = () => {
  const ruta = window.location.pathname.replace(/\/+$/, '')
  return Object.hasOwn(PAGINAS, ruta) ? ruta : null
}

export default function Legal({ ruta }) {
  const { titulo, secciones } = PAGINAS[ruta]
  useEffect(() => {
    document.title = `${titulo} · Construcciones Ferconstru S.L.`
  }, [titulo])

  return (
    <div className="min-h-svh bg-piedra text-carbon">
      <header className="flex h-20 items-center justify-between border-b border-carbon/15 px-6 md:px-10">
        <a href="/" aria-label={`${EMPRESA}, inicio`}>
          <img src="/img/logo-800.webp" alt={EMPRESA} className="h-11 w-auto brightness-0 md:h-12" />
        </a>
        <a href="/" className="tec transition-opacity hover:opacity-60">← Volver a la web</a>
      </header>
      <main className="px-6 pb-28 pt-16 md:px-10 md:pt-24">
        <h1 className="text-[clamp(38px,7vw,104px)] font-medium leading-[0.95] tracking-[-0.05em]">{titulo}</h1>
        <div className="mt-16 md:mt-24">
          {secciones.map(([t, contenido]) => (
            <section key={t} className="grid grid-cols-12 gap-x-6 border-t border-carbon/15 py-10">
              <h2 className="col-span-12 text-xl font-medium tracking-[-0.02em] md:col-span-4">{t}</h2>
              <div className="col-span-12 mt-5 max-w-2xl space-y-4 leading-relaxed text-carbon/80 md:col-span-8 md:mt-0">{contenido}</div>
            </section>
          ))}
        </div>
      </main>
      <footer className="tec flex flex-wrap gap-5 border-t border-carbon/15 px-6 py-8 text-carbon/60 md:px-10">
        {Object.entries(PAGINAS).map(([r, p]) => (
          <a key={r} href={r} aria-current={r === ruta ? 'page' : undefined} className="hover:text-carbon aria-[current=page]:text-carbon">{p.titulo}</a>
        ))}
      </footer>
    </div>
  )
}
