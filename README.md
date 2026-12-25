# Construcciones Ferconstru S.L. — web

React + Tailwind CSS + framer-motion (Vite).

## Arrancar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # genera la web final en dist/
```

## Dónde se cambia cada cosa

| Qué | Archivo |
| --- | --- |
| Teléfono, correo, WhatsApp, redes, especialidades, menú | `src/config.js` |
| Vídeo del hero | `public/videos/reforma-led.mp4` (ruta en `src/config.js` → `HERO_VIDEO`) |
| Preloader y barra superior | `src/App.jsx` |
| Hero con vídeo por scroll | `src/Hero.jsx` |
| Trayectoria (vídeo del baño y contador 30+), Especialidades, Contacto | `src/Secciones.jsx` |
| Colores y tipografía | `src/index.css` |

## Vídeo del hero

El vídeo está en `public/videos/reforma-led.mp4` (copia de «Ied hall.mp4» de GitHub).
Si falla, la web usa la copia de GitHub (`HERO_VIDEO_RESPALDO` en `src/config.js`).
La duración se lee sola del archivo, así que puedes sustituirlo por otro de cualquier duración
con el mismo nombre. Para que vaya aún más suave al hacer scroll, expórtalo con un fotograma
clave en cada frame y sin audio:

```bash
ffmpeg -i original.mp4 -an -c:v libx264 -pix_fmt yuv420p -g 1 -crf 23 -movflags +faststart reforma-led.mp4
```

## Vídeo del baño (sección Trayectoria)

Está en `public/videos/bano-acabados.mp4` (copia de «baño.mp4» de GitHub, ruta en `src/config.js` → `BANO_VIDEO`).
Si falla, la web usa la copia de GitHub (`BANO_VIDEO_RESPALDO`).
`BANO_INICIO` (segundos) indica desde qué punto del clip empieza el recorrido; ahora 0.6 para saltar el primer plano de la ducha.
Al terminar el vídeo, el último fotograma se queda congelado y aparece el contador «30+».

## Publicar en Vercel

El código está en la raíz del repositorio `web-ferconstru`, conectado a Vercel: cada `git push` a `main`
publica la web. `vercel.json` ya indica Vite, el comando `npm run build` y la carpeta `dist`.
En Vercel, **Root Directory** debe estar vacío (la raíz).

Los vídeos sueltos de la raíz del repositorio son los originales y sirven de respaldo: no los borres.

## Redes sociales

TikTok, Instagram y YouTube se muestran en «(03) Más sobre nosotros». Las direcciones están en `REDES` (`src/config.js`); si dejas una vacía (`''`), esa fila se oculta.

## Vídeo de los ladrillos «FERCONSTRU S.L.»

Está en `public/videos/ladrillos.mp4` (copia de «Ladrillos.mp4» de GitHub, recodificada con un fotograma
clave por frame y sin audio; ruta en `src/config.js` → `LADRILLOS_VIDEO`). La altura (280vh) y los tramos
de entrada, construcción y salida se cambian en `src/Ladrillos.jsx`.

## Pruebas

Las animaciones y el scroll de los vídeos funcionan siempre. Añade `?estatico` a la dirección solo si quieres ver la versión sin animaciones.
