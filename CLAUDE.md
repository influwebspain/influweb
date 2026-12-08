# Influweb

Web de Influweb (https://influweb.es). Repositorio: `influwebspain/influweb`.
Al subir a `main`, Vercel (proyecto `influweb`, equipo `influweb`) la publica automáticamente.

- Web estática: `index.html`, `styles.css`, `script.js`. Páginas legales en `aviso-legal/` y `privacidad/`.
- Contacto (email, WhatsApp, clave de Web3Forms): objeto `CONTACTO` al principio de `script.js`.
- Medición (GA4, Google Ads, Clarity): objeto `MEDICION` en `analytics.js`. Vercel Web Analytics va sin cookies.
  Si se añade una herramienta de medición nueva, actualiza el apartado de cookies de `privacidad/`.
- Recursos de marca en `kit-grafico-influweb/`.
- Los textos de la web están en español. No inventes clientes, opiniones ni cifras.
- Nunca leas, muestres ni subas archivos `.env`, contraseñas o tokens.
- Revisa los cambios en el navegador antes de subirlos: lo que llega a `main` sale publicado.
