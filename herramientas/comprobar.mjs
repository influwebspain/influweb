#!/usr/bin/env node
// Uso: node herramientas/comprobar.mjs
//
// Mantiene la web coherente a partir de herramientas/sitio.json:
//   1. Pone ?v=<huella> en styles.css, script.js y analytics.js (caché larga segura).
//   2. Regenera el pie de página en todas las páginas que tengan el bloque <!-- pie -->.
//   3. Regenera las listas de las páginas índice (<!-- lista:sectores --> y <!-- lista:recursos -->).
//   4. Regenera sitemap.xml (con lastmod que solo cambia cuando cambia el contenido de la página).
//   5. Valida enlaces, SEO básico, duplicados, datos estructurados, huérfanas y textos pendientes (TODO).
// Sale con código 1 si hay errores, para poder usarlo antes de cada subida.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, dirname, resolve, relative, sep, posix } from 'node:path';

const RAIZ = resolve(import.meta.dirname, '..');
const leer = (r) => readFileSync(join(RAIZ, r), 'utf8');
const sitio = JSON.parse(leer('herramientas/sitio.json'));
const DOMINIO = sitio.dominio;
const IGNORAR = new Set(['.git', '.claude', 'node_modules', 'kit-grafico-influweb', 'herramientas', 'marketing', 'fonts', 'img']);
const hoy = new Date().toISOString().slice(0, 10);

const errores = [];
const avisos = [];
const cambiados = [];

// ---------- Descubrir páginas ----------
const paginas = [];
(function recorrer(dir) {
  for (const nombre of readdirSync(dir)) {
    if (IGNORAR.has(nombre)) continue;
    const ruta = join(dir, nombre);
    if (statSync(ruta).isDirectory()) { recorrer(ruta); continue; }
    if (!nombre.endsWith('.html')) continue;
    const rel = relative(RAIZ, ruta).split(sep).join('/');
    const html = readFileSync(ruta, 'utf8');
    paginas.push({
      rel, html, original: html,
      es404: rel === '404.html',
      ruta: rel === '404.html' ? null : rel.replace(/(^|\/)index\.html$/, ''),
    });
  }
})(RAIZ);
const prof = (pg) => (pg.ruta ? pg.ruta.split('/').length : 0);
const prefijo = (n) => (n ? '../'.repeat(n) : './');
const urlDe = (p, ruta, ancla = '') => `${p}${ruta ? ruta + '/' : ''}${ancla}`;

// ---------- 1. Versiones de CSS y JS ----------
const huellaArchivo = (a) => createHash('sha256').update(readFileSync(join(RAIZ, a))).digest('hex').slice(0, 10);
const versiones = Object.fromEntries(['styles.css', 'script.js', 'analytics.js'].map((a) => [a, huellaArchivo(a)]));
for (const pg of paginas) {
  pg.html = pg.html.replace(/(styles\.css|script\.js|analytics\.js)\?v=[^"']*/g, (_, a) => `${a}?v=${versiones[a]}`);
}

// ---------- 2. Pie de página ----------
function pie(n) {
  const p = prefijo(n);
  const columnas = sitio.pie.map((g) => {
    const enlaces = g.origen
      ? sitio[g.origen].slice(0, g.max ?? Infinity).map((e) => ({ titulo: e.nombre ?? e.titulo, ruta: e.ruta }))
      : [...g.enlaces];
    if (g.todos) enlaces.push(g.todos);
    const filas = enlaces.map((e) => `          <a href="${urlDe(p, e.ruta, e.ancla)}">${e.titulo}</a>`);
    if (g.cookies) filas.push('          <button type="button" class="link-btn" data-cookies-abrir hidden>Cookies</button>');
    return `        <div>\n          <span class="foot-h">${g.titulo}</span>\n${filas.join('\n')}\n        </div>`;
  });
  return `<!-- pie -->\n      <nav aria-label="Pie de página">\n${columnas.join('\n')}\n      </nav>\n      <!-- /pie -->`;
}
for (const pg of paginas) {
  const bloque = /<!-- pie -->[\s\S]*?<!-- \/pie -->/;
  const nav = /<nav aria-label="Pie de página">[\s\S]*?<\/nav>/;
  if (bloque.test(pg.html)) pg.html = pg.html.replace(bloque, () => pie(prof(pg)));
  else if (nav.test(pg.html)) pg.html = pg.html.replace(nav, () => pie(prof(pg)));
}

// ---------- 3. Listas de las páginas índice ----------
for (const nombre of ['sectores', 'recursos']) {
  const bloque = new RegExp(`<!-- lista:${nombre} -->[\\s\\S]*?<!-- /lista:${nombre} -->`);
  for (const pg of paginas) {
    if (!bloque.test(pg.html)) continue;
    const base = pg.ruta;
    const tarjetas = sitio[nombre].map((e) => {
      let href = posix.relative(base, e.ruta) + '/';
      if (!href.startsWith('.')) href = './' + href;
      return `      <article class="card"><h3><a href="${href}">${e.titulo}</a></h3><p>${e.descripcion}</p></article>`;
    });
    const nuevo = `<!-- lista:${nombre} -->\n    <div class="grid-2">\n${tarjetas.join('\n')}\n    </div>\n    <!-- /lista:${nombre} -->`;
    pg.html = pg.html.replace(bloque, () => nuevo);
  }
}

// ---------- Guardar cambios de las páginas ----------
for (const pg of paginas) {
  if (pg.html !== pg.original) { writeFileSync(join(RAIZ, pg.rel), pg.html); cambiados.push(pg.rel); }
}

// ---------- 4. sitemap.xml ----------
const indexables = paginas.filter((pg) => !pg.es404 && !/<meta name="robots"[^>]*noindex/i.test(pg.html));
const huellaPagina = (html) =>
  createHash('sha1').update(html.replace(/<!-- pie -->[\s\S]*?<!-- \/pie -->/, '').replace(/\?v=[0-9a-f]+/g, '')).digest('hex').slice(0, 12);

const ficheroEstado = 'herramientas/estado.json';
const estado = existsSync(join(RAIZ, ficheroEstado)) ? JSON.parse(leer(ficheroEstado)) : {};
const previo = {};
if (existsSync(join(RAIZ, 'sitemap.xml'))) {
  for (const m of leer('sitemap.xml').matchAll(/<loc>[^<]*?influweb\.es\/([^<]*?)\/?<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) previo[m[1]] = m[2];
}
for (const pg of indexables) {
  const clave = pg.ruta || '/';
  const h = huellaPagina(pg.html);
  if (!estado[clave]) estado[clave] = { huella: h, lastmod: previo[pg.ruta] ?? hoy };
  else if (estado[clave].huella !== h) estado[clave] = { huella: h, lastmod: hoy };
}
for (const clave of Object.keys(estado)) if (!indexables.some((pg) => (pg.ruta || '/') === clave)) delete estado[clave];
const ordenadas = [...indexables].sort((a, b) => (a.ruta === '' ? -1 : b.ruta === '' ? 1 : a.ruta.localeCompare(b.ruta)));
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ordenadas.map((pg) => `  <url><loc>${DOMINIO}/${pg.ruta ? pg.ruta + '/' : ''}</loc><lastmod>${estado[pg.ruta || '/'].lastmod}</lastmod></url>`).join('\n') +
  '\n</urlset>\n';
const estadoOrdenado = Object.fromEntries(Object.entries(estado).sort(([a], [b]) => a.localeCompare(b)));
for (const [archivo, contenido] of [['sitemap.xml', sitemap], [ficheroEstado, JSON.stringify(estadoOrdenado, null, 2) + '\n']]) {
  const actual = existsSync(join(RAIZ, archivo)) ? leer(archivo) : '';
  if (actual.replace(/\r\n/g, '\n') !== contenido) { writeFileSync(join(RAIZ, archivo), contenido); cambiados.push(archivo); }
}

// ---------- 5. Validaciones ----------
const rutasExistentes = new Set(paginas.filter((p) => !p.es404).map((p) => p.ruta));
const enlazadas = new Set();
const titulos = new Map();
const descripciones = new Map();
const llms = existsSync(join(RAIZ, 'llms.txt')) ? leer('llms.txt') : '';

// Rutas declaradas en sitio.json
const declaradas = [
  ...sitio.pie.flatMap((g) => [...(g.enlaces ?? []), ...(g.todos ? [g.todos] : [])]),
  ...sitio.sectores, ...sitio.recursos,
];
for (const e of declaradas) if (!rutasExistentes.has(e.ruta)) errores.push(`sitio.json apunta a una página que no existe: "${e.ruta}"`);

for (const pg of paginas) {
  const nombre = pg.rel;
  // Enlaces y recursos internos
  for (const m of pg.html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:|#|\/_vercel|\/cdn-cgi)/.test(url)) continue;
    const limpio = url.split(/[?#]/)[0];
    const destino = limpio.startsWith('/') ? join(RAIZ, limpio) : resolve(dirname(join(RAIZ, pg.rel)), limpio);
    const esDir = existsSync(destino) && statSync(destino).isDirectory();
    if (!existsSync(destino) || (esDir && !existsSync(join(destino, 'index.html')))) { errores.push(`${nombre}: enlace roto → ${url}`); continue; }
    const rel = relative(RAIZ, destino).split(sep).join('/');
    const ruta = esDir ? rel : rel;
    if (ruta !== pg.ruta) enlazadas.add(ruta);
  }
  if (pg.es404) continue;
  if (/\bTODO\b/.test(pg.html)) errores.push(`${nombre}: quedan textos pendientes (TODO)`);
  // Datos estructurados
  for (const m of pg.html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(m[1]); } catch (e) { errores.push(`${nombre}: JSON-LD no válido (${e.message})`); }
  }
  if (!indexables.includes(pg)) continue;
  // SEO básico
  const titulo = pg.html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  const desc = pg.html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  const canon = pg.html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  const h1 = (pg.html.match(/<h1[\s>]/g) ?? []).length;
  if (!titulo) errores.push(`${nombre}: falta <title>`);
  else { if (titulo.length > 70) avisos.push(`${nombre}: título largo (${titulo.length} car.)`); titulos.set(titulo, [...(titulos.get(titulo) ?? []), nombre]); }
  if (!desc) errores.push(`${nombre}: falta meta description`);
  else { if (desc.length > 160) avisos.push(`${nombre}: descripción larga (${desc.length} car.)`); descripciones.set(desc, [...(descripciones.get(desc) ?? []), nombre]); }
  const esperada = `${DOMINIO}/${pg.ruta ? pg.ruta + '/' : ''}`;
  if (canon !== esperada) errores.push(`${nombre}: canonical es "${canon}" y debería ser "${esperada}"`);
  if (h1 !== 1) errores.push(`${nombre}: tiene ${h1} etiquetas <h1> (debe haber 1)`);
  if (pg.ruta && !llms.includes(esperada)) avisos.push(`${nombre}: no aparece en llms.txt`);
}
for (const [t, lista] of titulos) if (lista.length > 1) errores.push(`título duplicado "${t}" en: ${lista.join(', ')}`);
for (const [d, lista] of descripciones) if (lista.length > 1) errores.push(`descripción duplicada en: ${lista.join(', ')}`);
for (const pg of indexables) if (pg.ruta && !enlazadas.has(pg.ruta)) avisos.push(`${pg.rel}: ninguna otra página enlaza a ella (huérfana)`);

// ---------- Informe ----------
const hechos = [...new Set(cambiados)];
console.log(`Páginas: ${paginas.length} (${indexables.length} en el sitemap)`);
console.log(hechos.length ? `Actualizado: ${hechos.join(', ')}` : 'Todo estaba al día.');
for (const a of avisos) console.log(`  aviso: ${a}`);
for (const e of errores) console.error(`  ERROR: ${e}`);
console.log(errores.length ? `\n${errores.length} error(es). Corrígelos antes de subir.` : '\nSin errores.');
process.exit(errores.length ? 1 : 0);
