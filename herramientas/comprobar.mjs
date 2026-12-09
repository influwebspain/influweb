// Uso: node herramientas/comprobar.mjs
// 1) Pone en cada HTML ?v=<huella> según el contenido real de styles.css, script.js y analytics.js.
// 2) Comprueba que todos los enlaces, imágenes y scripts internos apuntan a archivos que existen.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';

const raiz = resolve(import.meta.dirname, '..');
const ignorar = new Set(['.git', '.claude', 'node_modules', 'kit-grafico-influweb', 'herramientas']);

const htmls = [];
(function recorrer(dir) {
  for (const nombre of readdirSync(dir)) {
    if (ignorar.has(nombre)) continue;
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) recorrer(ruta);
    else if (nombre.endsWith('.html')) htmls.push(ruta);
  }
})(raiz);

const huella = (archivo) =>
  createHash('sha256').update(readFileSync(join(raiz, archivo))).digest('hex').slice(0, 10);
const versiones = Object.fromEntries(['styles.css', 'script.js', 'analytics.js'].map((a) => [a, huella(a)]));

let errores = 0;
for (const ruta of htmls) {
  let html = readFileSync(ruta, 'utf8');
  const nuevo = html.replace(/(styles\.css|script\.js|analytics\.js)\?v=[^"']*/g, (_, a) => `${a}?v=${versiones[a]}`);
  if (nuevo !== html) { writeFileSync(ruta, nuevo); html = nuevo; console.log('versión actualizada:', ruta.replace(raiz, '')); }

  for (const [, , url] of html.matchAll(/\b(href|src)="([^"]+)"/g)) {
    if (/^(https?:|mailto:|tel:|data:|#|\/_vercel|\/cdn-cgi)/.test(url) || url === '') continue;
    const limpio = url.split(/[?#]/)[0];
    let destino = limpio.startsWith('/') ? join(raiz, limpio) : resolve(dirname(ruta), limpio);
    if (!existsSync(destino) && !existsSync(join(destino, 'index.html'))) {
      console.error(`ROTO en ${ruta.replace(raiz, '')}: ${url}`);
      errores++;
    }
  }
}
console.log(errores ? `${errores} enlace(s) roto(s)` : 'Enlaces internos correctos');
process.exit(errores ? 1 : 0);
