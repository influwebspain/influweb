# Influweb

Web de Influweb (https://influweb.es). Repositorio: `influwebspain/influweb`.
Al subir a `main`, Vercel (proyecto `influweb`, equipo `influweb`) la publica automáticamente.

- Web estática: `index.html`, `styles.css`, `script.js`. Páginas legales en `aviso-legal/` y `privacidad/`.
- Contacto (email, WhatsApp, dirección del panel): objeto `CONTACTO` al principio de `script.js`. El formulario envía cada contacto al panel (`influweb-panel`), que lo guarda en el CRM y envía los correos (aviso y confirmación) por SMTP de Arsys.
- Antes de subir cualquier cambio, ejecuta `node herramientas/comprobar.mjs`. Actualiza el `?v=` de `styles.css`, `script.js` y `analytics.js` (obligatorio: se sirven con caché de 1 año), regenera el pie, las listas de `/sectores/` y `/recursos/` y el `sitemap.xml` a partir de `herramientas/sitio.json`, y valida enlaces, SEO, duplicados y textos `TODO`. Si da errores, no se sube.
- El pie de página y el sitemap NO se editan a mano: se cambian en `herramientas/sitio.json`. Para crear una página nueva usa `node herramientas/nueva-pagina.mjs` (ver `herramientas/README.md`) y añádela a `llms.txt`.
- Las fuentes (Bricolage Grotesque y DM Sans) están en `fonts/`, no en Google Fonts. Las cabeceras de seguridad (incluida la CSP) y la caché están en `vercel.json`; si añades una herramienta externa de medición o un dominio nuevo, hay que permitirlo en la CSP o el navegador lo bloqueará.
- Medición (GA4, Google Ads, Clarity): objeto `MEDICION` en `analytics.js`. Vercel Web Analytics va sin cookies.
  Si se añade una herramienta de medición nueva, actualiza el apartado de cookies de `privacidad/`.
- Recursos de marca en `kit-grafico-influweb/`.
- Los textos de la web están en español. No inventes clientes, opiniones ni cifras.
- Nunca leas, muestres ni subas archivos `.env`, contraseñas o tokens.
- Revisa los cambios en el navegador antes de subirlos: lo que llega a `main` sale publicado.
