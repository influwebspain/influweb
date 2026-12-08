// Datos de contacto: rellénalos aquí y se aplican a toda la web.
// whatsapp: número con prefijo de país y sin espacios ni "+".
// whatsappActivo: ponlo a true cuando el número esté operativo; mientras tanto
// se ocultan los botones de WhatsApp.
// web3forms: clave de acceso de web3forms.com. Con ella, el formulario llega a
// tu email sin que el visitante tenga que enviar nada; sin ella, se abre su
// correo (o WhatsApp) con el mensaje ya escrito.
const CONTACTO = {
  whatsapp: '34711546147',
  whatsappActivo: false,
  email: 'info@influweb.es',
  web3forms: 'b4880f82-9102-40cc-8a1c-dcae11e53dc6',
  // CRM privado: cada contacto se guarda también en el panel de gestión.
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

// Guarda el contacto en el CRM. Si falla no se avisa al visitante: el correo es la vía principal.
const guardarEnCrm = (registro) =>
  fetch(CONTACTO.crm, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(registro),
    keepalive: true,
  }).then((r) => r.ok).catch(() => false);

const abrirCanal = (texto) => {
  if (conWhatsapp) window.open(waLink(texto), '_blank', 'noopener');
  else window.location.href = `mailto:${CONTACTO.email}?subject=${encodeURIComponent('Propuesta Influweb')}&body=${encodeURIComponent(texto)}`;
};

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

  if (!CONTACTO.web3forms) {
    guardarEnCrm(registro);
    medir('generate_lead', { servicio: tipo, canal: conWhatsapp ? 'whatsapp' : 'email' });
    abrirCanal(texto);
    return;
  }

  boton.disabled = true;
  boton.textContent = 'Enviando…';
  try {
    // Correo y CRM en paralelo: basta con que uno de los dos funcione para no perder el contacto.
    const [r, enCrm] = await Promise.all([
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: CONTACTO.web3forms,
          subject: `Nuevo contacto web: ${nombre} (${tipo})`,
          from_name: 'Web Influweb',
          nombre, contacto, servicio: tipo, mensaje,
          pagina: location.href,
        }),
      }).catch(() => null),
      guardarEnCrm(registro),
    ]);
    if (!(r && r.ok) && !enCrm) throw new Error('no enviado');
    medir('generate_lead', { servicio: tipo, canal: 'formulario' });
    form.querySelectorAll('label, button, .muted, .legal').forEach((el) => { el.hidden = true; });
    ok.hidden = false;
    ok.focus();
  } catch {
    boton.disabled = false;
    boton.textContent = 'Quiero saber cuánto costaría';
    fallo(`No se ha podido enviar. Escríbenos a ${CONTACTO.email} y te contestamos igual.`);
  }
});

document.getElementById('year').textContent = new Date().getFullYear();
