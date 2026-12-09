#!/usr/bin/env node
// Crea una página nueva a partir de una plantilla y la registra en sitio.json.
//
// Uso:
//   node herramientas/nueva-pagina.mjs sector  <slug> "<Título H1>" "<Descripción de 90-160 caracteres>" ["<Nombre corto>"]
//   node herramientas/nueva-pagina.mjs recurso <slug> "<Título H1>" "<Descripción de 90-160 caracteres>" ["<Nombre corto>"]
//
// Ejemplo:
//   node herramientas/nueva-pagina.mjs sector gimnasios "Web y automatización para gimnasios" "Webs para gimnasios que facilitan apuntarse y reservar clase, con avisos y recordatorios automáticos." "Gimnasios"
//
// Después: rellena los TODO del archivo creado, añade la página a llms.txt y ejecuta
// node herramientas/comprobar.mjs (no deja pasar páginas con TODO).
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const RAIZ = resolve(import.meta.dirname, '..');
const [tipo, slug, h1, descripcion, nombreArg] = process.argv.slice(2);
const TIPOS = {
  sector: { lista: 'sectores', ruta: (s) => s, miga: 'Sectores' },
  recurso: { lista: 'recursos', ruta: (s) => `recursos/${s}`, miga: 'Recursos' },
};
const salir = (m) => { console.error(m); process.exit(1); };

if (!TIPOS[tipo] || !slug || !h1 || !descripcion) salir('Uso: node herramientas/nueva-pagina.mjs <sector|recurso> <slug> "<Título>" "<Descripción>" ["<Nombre corto>"]');
if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) salir('El slug debe ir en minúsculas, sin tildes ni espacios y con guiones (ejemplo: clinicas-veterinarias).');
if (descripcion.length < 70 || descripcion.length > 160) salir(`La descripción tiene ${descripcion.length} caracteres; debe tener entre 70 y 160.`);

const { lista, ruta: rutaDe, miga } = TIPOS[tipo];
const ruta = rutaDe(slug);
const carpeta = join(RAIZ, ruta);
if (existsSync(carpeta)) salir(`Ya existe la página "${ruta}".`);

const sitioPath = join(RAIZ, 'herramientas/sitio.json');
const sitio = JSON.parse(readFileSync(sitioPath, 'utf8'));
const nombre = nombreArg || h1;
const url = `${sitio.dominio}/${ruta}/`;
const p = '../'.repeat(ruta.split('/').length);
const hoy = new Date();
const fecha = hoy.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' }); // "diciembre de 2026"
const iso = hoy.toISOString().slice(0, 10);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ORG = {
  '@type': 'Organization', name: 'Influweb', url: `${sitio.dominio}/`, email: 'info@influweb.es',
  logo: `${sitio.dominio}/kit-grafico-influweb/assets/logo-influweb-light.svg`,
  address: { '@type': 'PostalAddress', addressLocality: 'Valencia', addressCountry: 'ES' },
};
const migas = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});
const hub = `${sitio.dominio}/${tipo === 'sector' ? 'sectores' : 'recursos'}/`;
const ld = tipo === 'sector'
  ? [
      { '@context': 'https://schema.org', '@type': 'Service', name: h1, url, description: descripcion, provider: ORG, areaServed: { '@type': 'Country', name: 'España' } },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: 'TODO: pregunta', acceptedAnswer: { '@type': 'Answer', text: 'TODO: respuesta' } }] },
      migas([['Inicio', `${sitio.dominio}/`], [miga, hub], [nombre, url]]),
    ]
  : [
      { '@context': 'https://schema.org', '@type': 'Article', headline: h1, description: descripcion, datePublished: iso, dateModified: iso, inLanguage: 'es', mainEntityOfPage: url, author: ORG, publisher: ORG },
      migas([['Inicio', `${sitio.dominio}/`], [miga, hub], [nombre, url]]),
    ];

const plantilla = readFileSync(join(RAIZ, `herramientas/plantillas/${tipo}.html`), 'utf8');
const valores = {
  TITULO_PAG: esc(`${h1} · Influweb`), DESC: esc(descripcion), URL: url, P: p,
  NOMBRE: esc(nombre), H1: esc(h1), FECHA: fecha, LD: JSON.stringify(ld, null, 2),
};
const html = plantilla.replace(/\{\{(\w+)\}\}/g, (_, k) => valores[k] ?? salir(`Falta el valor de {{${k}}}`));
mkdirSync(carpeta, { recursive: true });
writeFileSync(join(carpeta, 'index.html'), html);

sitio[lista].push({ ruta, ...(tipo === 'sector' ? { nombre } : {}), titulo: h1, descripcion });
writeFileSync(sitioPath, JSON.stringify(sitio, null, 2) + '\n');

console.log(`Creada ${ruta}/index.html y registrada en sitio.json (${lista}).\nSiguientes pasos:\n  1. Rellena los TODO de ${ruta}/index.html\n  2. Añade la página a llms.txt\n  3. node herramientas/comprobar.mjs`);
