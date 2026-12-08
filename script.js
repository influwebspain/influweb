// Datos de contacto: rellénalos aquí y se aplican a toda la web.
// whatsapp: número con prefijo de país y sin espacios ni "+".
// whatsappActivo: ponlo a true cuando el número esté operativo; mientras tanto
// se ocultan los botones de WhatsApp.
// crm: dirección del panel privado. El formulario envía allí cada contacto; el panel lo guarda
// en el CRM, te avisa por correo y envía la confirmación al visitante.
const CONTACTO = {
  whatsapp: '34711546147',
  whatsappActivo: false,
  email: 'info@influweb.es',
  crm: 'https://influweb-panel.vercel.app/api/contacto',
};

const medir = (evento, datos) => window.medir?.(evento, datos);

document.documentElement.classList.add('js');

const conWhatsapp = CONTACTO.whatsappActivo && CONTACTO.whatsapp;
const waLink = (texto) => `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`;

document.querySelectorAll('[data-whatsapp]').forEach((a) => {
  if (!conWhatsapp) { a.hidden = true; return; }
  a.href = waLink('Hola, vengo de la web de Influweb. Quiero comentaros un proyecto.');
  a.target = '_blank';
  a.rel = 'noopener';
});

document.querySelectorAll('[data-email]').forEach((a) => {
  if (!CONTACTO.email) return;
  a.href = `mailto:${CONTACTO.email}`;
  a.textContent = CONTACTO.email;
});

// Clics en botones de llamada a la acción y en los contactos directos
document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a) return;
  if (a.matches('[data-whatsapp]')) medir('contact', { method: 'whatsapp' });
  else if (a.matches('[data-email]')) medir('contact', { method: 'email' });
  else if (a.classList.contains('btn')) medir('cta_click', { texto: a.textContent.trim(), destino: a.getAttribute('href') });
});

// Menú móvil
const toggle = document.getElementById('nav-toggle');
const links = document.getElementById('nav-links');
const setMenu = (open) => {
  links.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
};
toggle.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });

// Borde de la barra al hacer scroll
const nav = document.getElementById('nav');
const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 8);
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Aparición de bloques al entrar en pantalla
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add('visible'); io.unobserve(entry.target); }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Formulario de contacto
const form = document.getElementById('form');
const error = document.getElementById('form-error');
const ok = document.getElementById('form-ok');
const boton = form.querySelector('button[type="submit"]');
let empezado = false;

form.addEventListener('input', () => {
  if (empezado) return;
  empezado = true;
  medir('form_start');
});

const fallo = (texto, campo) => {
  error.textContent = texto;
  error.hidden = false;
  campo?.focus();
};

// Envía el contacto al panel (CRM + correos). Devuelve true si se ha recibido.
const guardarEnCrm = (registro) =>
  fetch(CONTACTO.crm, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registro),
    keepalive: true,
  }).then((r) => r.ok).catch(() => false);

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const datos = new FormData(form);
  if (datos.get('botcheck')) return;
  const nombre = String(datos.get('nombre') || '').trim();
  const contacto = String(datos.get('contacto') || '').trim();
  const mensaje = String(datos.get('mensaje') || '').trim();
  const tipo = String(datos.get('tipo'));
  if (!nombre) return fallo('Escribe tu nombre para continuar.', form.elements.nombre);
  if (!/@|\d{9}/.test(contacto.replace(/[\s+-]/g, ''))) {
    return fallo('Déjanos un email o un teléfono para poder contestarte.', form.elements.contacto);
  }
  error.hidden = true;

  const texto = [
    `Hola, soy ${nombre}. Vengo de la web de Influweb.`,
    `Me interesa: ${tipo}.`,
    mensaje && `Lo que necesito: ${mensaje}`,
    `Mi contacto: ${contacto}`,
  ].filter(Boolean).join('\n');

  const registro = { nombre, contacto, servicio: tipo, mensaje, pagina: location.href };

  boton.disabled = true;
  boton.textContent = 'Enviando…';
  const enviado = CONTACTO.crm ? await guardarEnCrm(registro) : false;
  if (enviado) {
    medir('generate_lead', { servicio: tipo, canal: 'formulario' });
    form.querySelectorAll('label, button, .muted, .legal').forEach((el) => { el.hidden = true; });
    ok.hidden = false;
    ok.focus();
    return;
  }

  // Si el panel no responde, no se pierde el contacto: se ofrece escribir por correo con todo rellenado.
  boton.disabled = false;
  boton.textContent = 'Quiero saber cuánto costaría';
  const enlace = document.createElement('a');
  enlace.href = `mailto:${CONTACTO.email}?subject=${encodeURIComponent('Propuesta Influweb')}&body=${encodeURIComponent(texto)}`;
  enlace.textContent = CONTACTO.email;
  error.replaceChildren('No se ha podido enviar el formulario. Escríbenos a ', enlace, ' y te contestamos igual.');
  error.hidden = false;
});

document.getElementById('year').textContent = new Date().getFullYear();
