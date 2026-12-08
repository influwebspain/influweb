// Datos de contacto: rellénalos aquí y se aplican a toda la web.
// whatsapp: número con prefijo de país y sin espacios ni "+".
// whatsappActivo: ponlo a true cuando el número esté operativo; mientras tanto
// se ocultan los botones de WhatsApp y el formulario se envía por email.
const CONTACTO = {
  whatsapp: '34711546147',
  whatsappActivo: false,
  email: 'info@influweb.es',
};

document.documentElement.classList.add('js');

const conWhatsapp = CONTACTO.whatsappActivo && CONTACTO.whatsapp;
const waLink = (texto) => `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(texto)}`;

document.querySelectorAll('[data-whatsapp]').forEach((a) => {
  if (!conWhatsapp) { a.hidden = true; return; }
  a.href = waLink('Hola, vengo de la web de Influweb. Quiero comentaros un proyecto.');
  a.target = '_blank';
  a.rel = 'noopener';
});

if (!conWhatsapp) document.getElementById('form-canal').textContent = 'tu correo';

document.querySelectorAll('[data-email]').forEach((a) => {
  if (!CONTACTO.email) return;
  a.href = `mailto:${CONTACTO.email}`;
  a.textContent = CONTACTO.email;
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

// Formulario: abre WhatsApp con el mensaje ya escrito
const form = document.getElementById('form');
const error = document.getElementById('form-error');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const datos = new FormData(form);
  const nombre = String(datos.get('nombre') || '').trim();
  if (!nombre) {
    error.textContent = 'Escribe tu nombre para continuar.';
    error.hidden = false;
    form.elements.nombre.focus();
    return;
  }
  error.hidden = true;
  const mensaje = String(datos.get('mensaje') || '').trim();
  const texto = [
    `Hola, soy ${nombre}. Vengo de la web de Influweb.`,
    `Me interesa: ${datos.get('tipo')}.`,
    mensaje && `Lo que necesito: ${mensaje}`,
    '¿Me decís cuánto costaría?',
  ].filter(Boolean).join('\n');

  if (conWhatsapp) {
    window.open(waLink(texto), '_blank', 'noopener');
  } else if (CONTACTO.email) {
    window.location.href = `mailto:${CONTACTO.email}?subject=${encodeURIComponent('Propuesta Influweb')}&body=${encodeURIComponent(texto)}`;
  } else {
    error.textContent = 'El contacto aún no está configurado.';
    error.hidden = false;
  }
});

document.getElementById('year').textContent = new Date().getFullYear();
