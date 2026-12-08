// Medición de la web. Rellena los identificadores cuando tengas cada cuenta;
// lo que esté vacío no se carga. Las herramientas de Google y Clarity solo se
// activan si el visitante acepta las cookies (modo de consentimiento v2).
const MEDICION = {
  ga4: 'G-1C3GMFB93Y',              // Google Analytics 4, p. ej. 'G-XXXXXXXXXX'
  googleAds: '',        // Google Ads, p. ej. 'AW-123456789'
  googleAdsLead: '',    // etiqueta de la conversión "contacto", p. ej. 'AbC-D_efG-h12_34-567'
  clarity: 'zpwq8nfbit',        // Microsoft Clarity (mapas de calor), p. ej. 'abcd1234ef'
};

(() => {
  const CLAVE = 'influweb-cookies';
  const necesitaConsentimiento = Boolean(MEDICION.ga4 || MEDICION.googleAds || MEDICION.clarity);
  let cargado = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function gtag() { window.dataLayer.push(arguments); };
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });

  const script = (src) => {
    const s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  };

  const cargar = () => {
    if (cargado) return;
    cargado = true;
    gtag('consent', 'update', {
      ad_storage: 'granted',
      ad_user_data: 'granted',
      ad_personalization: 'granted',
      analytics_storage: 'granted',
    });
    const id = MEDICION.ga4 || MEDICION.googleAds;
    if (id) {
      script(`https://www.googletagmanager.com/gtag/js?id=${id}`);
      gtag('js', new Date());
      if (MEDICION.ga4) gtag('config', MEDICION.ga4);
      if (MEDICION.googleAds) gtag('config', MEDICION.googleAds);
    }
    if (MEDICION.clarity) {
      window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
      window.clarity('consentv2', { ad_Storage: 'granted', analytics_Storage: 'granted' });
      script(`https://www.clarity.ms/tag/${MEDICION.clarity}`);
    }
  };

  const guardar = (valor) => {
    try { localStorage.setItem(CLAVE, valor); } catch { /* navegación privada */ }
  };
  const leer = () => {
    try { return localStorage.getItem(CLAVE); } catch { return null; }
  };

  const banner = () => {
    if (document.getElementById('cookies')) return;
    const raiz = document.querySelector('script[src*="analytics.js"]').getAttribute('src').replace(/analytics\.js.*$/, '');
    const el = document.createElement('div');
    el.id = 'cookies';
    el.className = 'cookies';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Preferencias de cookies');
    el.innerHTML = `
      <p>Usamos cookies de medición para saber qué partes de la web funcionan y cuáles no, y para medir nuestros anuncios.
      Si las rechazas, la web funciona igual. <a href="${raiz}privacidad/#cookies">Política de cookies</a></p>
      <div class="cookies-actions">
        <button type="button" class="btn btn-ghost btn-sm" data-cookies="denied">Rechazar</button>
        <button type="button" class="btn btn-primary btn-sm" data-cookies="granted">Aceptar</button>
      </div>`;
    el.addEventListener('click', (e) => {
      const valor = e.target.closest('[data-cookies]')?.dataset.cookies;
      if (!valor) return;
      const antes = leer();
      guardar(valor);
      el.remove();
      if (valor === 'granted') cargar();
      else if (antes === 'granted') location.reload();
    });
    document.body.appendChild(el);
  };

  // Eventos de conversión: se envían solo si hay consentimiento y herramientas cargadas.
  window.medir = (evento, datos = {}) => {
    if (!cargado) return;
    gtag('event', evento, datos);
    if (evento === 'generate_lead' && MEDICION.googleAds && MEDICION.googleAdsLead) {
      gtag('event', 'conversion', { send_to: `${MEDICION.googleAds}/${MEDICION.googleAdsLead}` });
    }
    if (MEDICION.clarity && window.clarity) window.clarity('event', evento);
  };

  const iniciar = () => {
    document.querySelectorAll('[data-cookies-abrir]').forEach((b) => {
      b.hidden = !necesitaConsentimiento;
      b.addEventListener('click', banner);
    });
    if (!necesitaConsentimiento) return;
    const decision = leer();
    if (decision === 'granted') cargar();
    else if (!decision) banner();
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
