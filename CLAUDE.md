# Influweb

Web de Influweb (https://influweb.es). Repositorio: `influwebspain/influweb`.
Al subir a `main`, Vercel (proyecto `influweb`, equipo `influweb`) la publica automáticamente.

- Web estática: `index.html`, `styles.css`, `script.js`. Páginas legales en `aviso-legal/` y `privacidad/`.
- Contacto (email, WhatsApp, dirección del panel): objeto `CONTACTO` al principio de `script.js`. El formulario envía cada contacto al panel (`influweb-panel`), que lo guarda en el CRM y envía los correos (aviso y confirmación) por SMTP de Arsys.
- Tras cambiar `styles.css`, `script.js` o `analytics.js`, ejecuta `node herramientas/comprobar.mjs`: actualiza el `?v=` de sus enlaces en todos los HTML (huella del contenido) y avisa de enlaces internos rotos. Es obligatorio: esos archivos se sirven con caché de 1 año (`immutable`) y solo cambian cuando cambia el `?v=`.
- Las fuentes (Bricolage Grotesque y DM Sans) están en `fonts/`, no en Google Fonts. Las cabeceras de seguridad (incluida la CSP) y la caché están en `vercel.json`; si añades una herramienta externa de medición o un dominio nuevo, hay que permitirlo en la CSP o el navegador lo bloqueará.
- Medición (GA4, Google Ads, Clarity): objeto `MEDICION` en `analytics.js`. Vercel Web Analytics va sin cookies.
  Si se añade una herramienta de medición nueva, actualiza el apartado de cookies de `privacidad/`.
- Recursos de marca en `kit-grafico-influweb/`.
- Los textos de la web están en español. No inventes clientes, opiniones ni cifras.
- Nunca leas, muestres ni subas archivos `.env`, contraseñas o tokens.
- Revisa los cambios en el navegador antes de subirlos: lo que llega a `main` sale publicado.
