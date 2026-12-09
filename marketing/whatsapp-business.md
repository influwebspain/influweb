# WhatsApp Business de Influweb: configuración lista para copiar

Basado en la guía de configuración del curso (WhatsApp personal y Business en un mismo móvil) y adaptado a lo que ya promete la web. Sustituye lo que va entre [corchetes] y comprueba cada texto antes de pegarlo.

## 0. Decisión previa: qué número
Hoy hay **dos números** en circulación:
| Dónde | Número |
|---|---|
| `script.js` (botón de WhatsApp de la web, desactivado) | +34 711 54 61 47 |
| Ficha de Google | +34 642 81 56 57 |

Hay que elegir **uno solo** para la empresa y ponerlo igual en web, ficha de Google, directorios y firma de correo. Reglas de la guía que importan aquí:
- Un número solo puede estar activo en una cuenta: o en WhatsApp normal o en **WhatsApp Business**. Si el número elegido ya se usa en WhatsApp personal, hay que **migrarlo** a Business desde la propia app (se conservan los chats) y deja de usarse en el WhatsApp normal.
- Lo ideal es un número exclusivo para la empresa (dos líneas, SIM + eSIM, o Dual Space en Android).
- Si solo tenéis una línea, usad WhatsApp Business para todo.

## 1. Perfil de empresa
Ruta: Configuración → Herramientas para la empresa → Perfil de empresa.

| Campo | Qué poner |
|---|---|
| Nombre | **Influweb** (sin «.es» ni palabras clave) |
| Categoría | «Servicios profesionales» (elige la más parecida de la lista de la app) |
| Descripción | Estudio de Valencia: webs y landing pages que captan clientes, redes sociales, publicidad y automatización con IA. Propuesta con precio orientativo en 24 h. Precio cerrado por escrito antes de empezar: 50 % al empezar y 50 % cuando funciona. |
| Horario | El real, por ejemplo L–V 9:00–18:00 [confirmar]. No pongas 24 h. |
| Correo | info@influweb.es |
| Web | `https://influweb.es/?utm_source=whatsapp&utm_medium=perfil` (así GA4 sabe cuánta gente llega desde aquí) |
| Segundo enlace | Instagram o LinkedIn de Influweb, cuando existan |
| Dirección | Opcional. Como trabajáis en remoto, mejor dejarla vacía [decisión vuestra]. |
| Foto de perfil | `kit-grafico-influweb/assets/icon-influweb.svg` exportado a PNG cuadrado |

## 2. Mensajes automáticos
Ruta: Herramientas para la empresa → Mensaje de saludo / Mensaje de ausencia.

**Saludo** (a quien escribe por primera vez):
> ¡Hola! Soy Influweb, un estudio de Valencia. Cuéntanos en una frase qué necesitas (web, redes, anuncios o automatización) y en menos de 24 h te mandamos una propuesta con precio orientativo.

**Ausencia** (fuera de horario):
> Gracias por escribirnos. Ahora mismo estamos fuera de horario [L–V 9:00–18:00]. Te respondemos en cuanto abramos y, en cualquier caso, en menos de 24 h. Si quieres, déjanos tu nombre y qué necesitas.

## 3. Respuestas rápidas
Ruta: Herramientas para la empresa → Respuestas rápidas. Se usan escribiendo `/` y el atajo.

| Atajo | Texto |
|---|---|
| `/precio` | Una landing con formulario y respuesta automática parte de 490 € + IVA (orientativo). Una web de varias páginas depende de lo que necesites. Te damos un precio orientativo en menos de 24 h y lo cerramos por escrito antes de empezar. |
| `/plazo` | Una landing suele estar en 1-2 semanas y una web completa o un sistema con IA en 2-4 semanas. El plazo exacto va en la propuesta. |
| `/pago` | Pagas el 50 % al empezar y el 50 % cuando lo ves funcionando. Si al entregarlo no hace lo acordado por escrito, no pagas el segundo 50 %. |
| `/tuyo` | El dominio, la web y las cuentas quedan a tu nombre. No dependes de nosotros. |
| `/llamada` | Si encaja, cerramos alcance, plazos y precio fijo en una llamada de 30 minutos. ¿Qué día y hora te va bien? |
| `/resena` | Si estás contento con el resultado, nos ayuda mucho una reseña en Google: https://g.page/r/CblL0XME2fVWEBM/review. ¡Gracias! |

Todas repiten lo que ya dice la web: no añadas promesas nuevas.

## 4. Etiquetas (igual que el CRM)
Ruta: Herramientas para la empresa → Etiquetas. Crea: **Nuevo**, **Contactado**, **Propuesta enviada**, **Ganado**, **Perdido**. Son los mismos estados del panel, para no liarse.

## 5. Catálogo de servicios
Ruta: Herramientas para la empresa → Catálogo. Un artículo por servicio, con enlace a su página:
| Artículo | Descripción corta | Enlace |
|---|---|---|
| Diseño web y landing pages | Webs que convierten visitas en clientes. Landing desde 490 € + IVA (orientativo). | https://influweb.es/diseno-web/ |
| Redes sociales y contenido | Calendario, reels, carruseles y textos con tu voz. | https://influweb.es/redes-sociales/ |
| Automatización e IA | Respuestas, avisos y flujos automáticos con n8n o Make. | https://influweb.es/automatizacion-ia/ |
| Publicidad y SEO | Campañas en Google y Meta y posicionamiento local. | https://influweb.es/publicidad-seo/ |

## 6. Enlace y código QR
Ruta: Herramientas para la empresa → Enlace corto / Código QR. Úsalo en la ficha de Google (botón de mensajes), firma de correo y redes.

## 7. Activarlo en la web (cuando el número esté verificado en Business)
1. En `script.js`, objeto `CONTACTO`: poner el número elegido (con prefijo de país, sin «+» ni espacios) y `whatsappActivo: true`.
2. Ejecutar `node herramientas/comprobar.mjs` y revisar los botones en el navegador.
3. Actualizar el teléfono de la ficha de Google y de los directorios con ese mismo número.
4. Enviar un mensaje de prueba desde otro móvil: debe llegar el saludo y poder usarse `/precio`.

Los clics en el botón de WhatsApp ya se miden en GA4 (evento `contact`).

## 8. Lo que no se puede con presupuesto 0
La guía habla de chatbots con IA y análisis de sentimiento. En la app gratuita solo hay saludo, ausencia, respuestas rápidas, etiquetas y catálogo. Un chatbot con IA, o conectar WhatsApp con el CRM, exige la **API de WhatsApp Business** (se paga por conversación y necesita un proveedor). Mientras tanto, los contactos que lleguen por WhatsApp se apuntan a mano en el CRM.

## 9. Varios dispositivos
WhatsApp Business permite vincular más dispositivos (por ejemplo WhatsApp Web en el ordenador) para contestar desde el puesto de trabajo, sin tener el móvil delante.
