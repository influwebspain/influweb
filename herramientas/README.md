# Herramientas de mantenimiento

Todo se ejecuta con Node, sin instalar nada. Esta carpeta no se publica (`.vercelignore`).

## Flujo de trabajo
```
node herramientas/comprobar.mjs
```
Ejecútalo **siempre antes de subir**. Hace, en este orden:
1. Pone el `?v=` correcto en `styles.css`, `script.js` y `analytics.js` (se sirven con caché de 1 año).
2. Regenera el **pie** en todas las páginas con el bloque `<!-- pie -->`.
3. Regenera las **listas** de `/sectores/` y `/recursos/` (`<!-- lista:sectores -->`, `<!-- lista:recursos -->`).
4. Regenera `sitemap.xml`. El `lastmod` solo cambia cuando cambia el contenido real de esa página (no por cambios de pie ni de versión). El historial vive en `estado.json`.
5. Valida: enlaces rotos, `<title>`, meta description (≤160), un solo `<h1>`, canonical correcto, JSON-LD válido, títulos y descripciones duplicados, páginas huérfanas, páginas que faltan en `llms.txt` y textos pendientes (`TODO`).

Sale con código 1 si hay errores. Los avisos no bloquean.

## Añadir una página
```
node herramientas/nueva-pagina.mjs sector  gimnasios "Web y automatización para gimnasios" "Descripción de 70-160 caracteres." "Gimnasios"
node herramientas/nueva-pagina.mjs recurso como-pedir-resenas "Cómo pedir reseñas en Google" "Descripción de 70-160 caracteres."
```
1. Rellena todos los `TODO` del archivo creado (el script no deja pasar páginas con `TODO`).
2. Añade la URL a `llms.txt`.
3. `node herramientas/comprobar.mjs` → ya aparece en el pie (si procede), en la página índice y en el sitemap.

Reglas de contenido: no inventar clientes, cifras ni resultados; los casos reales solo los que ya figuran en la web.

## Dónde se cambia cada cosa
| Quiero… | Edito… |
|---|---|
| Cambiar enlaces del pie o su orden | `sitio.json` → `pie` |
| Que el pie muestre más o menos sectores | `sitio.json` → `pie` → `max` del grupo «Sectores» |
| Añadir/quitar un sector o una guía de las listas | `sitio.json` (`sectores`, `recursos`) |
| Una página de servicio nueva (no sector ni guía) | Copiar una existente, añadirla a `sitio.json` → `pie` y a `llms.txt` |
| Contacto, WhatsApp, URL del panel | `script.js` → `CONTACTO` |
| Cabeceras de seguridad (CSP) y caché | `vercel.json` |

## Límites conocidos
- Páginas legales y 404 tienen un pie simple y no se regeneran.
- Los textos de «Más información» y los enlaces entre artículos son manuales.
- `llms.txt` no se regenera solo; el script avisa si falta una página.
