// Eventos y Noticias del Inicio.
// Lee data/novedades.json. La fecha y la hora simuladas se manejan en reloj.js.
// Prueba del estado vacío: ?novedades=vacio.

import { diasEntre, formatoDiaMes, formatoFechaCorta, ahora, cadaMinuto, cargarJSON, parametro, porFechaYHora, sigueVigente } from './reloj.js';

// "Hoy", "Mañana" / "Ayer" o "dd/mm".
function etiquetaRelativa(hoy, fecha, { manana, ayer }) {
  const dias = diasEntre(hoy, fecha);
  if (dias === 0) return 'Hoy';
  if (manana && dias === 1) return 'Mañana';
  if (ayer && dias === -1) return 'Ayer';
  return formatoDiaMes(fecha);
}

// Eventos que no terminaron: se muestran hasta "fin" o, si no tiene, hasta el final del día.
function eventosVisibles(eventos, momento) {
  const { fecha } = momento;
  return eventos
    .filter((e) => sigueVigente(e, momento))
    .sort(porFechaYHora)
    .map((e) => ({
      ...e,
      href: `eventos.html#${e.id}`,
      etiqueta: etiquetaRelativa(fecha, e.fecha, { manana: true }),
      dato: `${formatoFechaCorta(e.fecha)} · ${e.inicio.replace(/^0/, '')}`,
    }));
}

// Noticias ya publicadas, de la más nueva a la más vieja.
function noticiasVisibles(noticias, { fecha }) {
  return noticias
    .filter((n) => diasEntre(fecha, n.fecha) <= 0)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
    .map((n) => ({
      ...n,
      href: `eventos.html#${n.id}`,
      etiqueta: etiquetaRelativa(fecha, n.fecha, { ayer: true }),
      dato: 'Leer más',
      datoEsEnlace: true,
    }));
}

function crearTarjeta(plantilla, item) {
  const tarjeta = plantilla.content.firstElementChild.cloneNode(true);
  tarjeta.querySelector('a').href = item.href;
  if (item.imagen) {
    const img = tarjeta.querySelector('img');
    img.src = item.imagen;
    img.alt = item.alt ?? '';
  } else {
    tarjeta.querySelector('img').remove();
  }
  for (const campo of ['etiqueta', 'titulo', 'dato']) {
    tarjeta.querySelector(`[data-campo="${campo}"]`).textContent = item[campo];
  }
  // "Leer más" usa el rol Enlace chico; la fecha de un evento, Meta (el de la plantilla).
  if (item.datoEsEnlace) tarjeta.querySelector('[data-campo="dato"]').classList.replace('t-meta', 't-enlace-chico');
  return tarjeta;
}

// Redibuja una sección solo si cambió, para no perder el foco ni la posición del carrusel.
function mostrarSeccion(seccion, plantilla, items) {
  const firma = JSON.stringify(items.map((i) => [i.id, i.etiqueta]));
  if (seccion.dataset.firma === firma) return;
  seccion.dataset.firma = firma;

  const vacia = items.length === 0;
  seccion.querySelector('.carrusel').replaceChildren(...items.map((item) => crearTarjeta(plantilla, item)));
  seccion.querySelector('.carrusel').hidden = vacia;
  seccion.querySelector('.seccion__ver-todos').hidden = vacia;
  seccion.querySelector('.vacio').hidden = !vacia;
}

async function iniciar() {
  const plantilla = document.getElementById('plantilla-novedad');
  const eventos = document.querySelector('[data-seccion="eventos"]');
  const noticias = document.querySelector('[data-seccion="noticias"]');
  if (!plantilla || !eventos || !noticias) return;

  // Con Tab, el navegador no desplaza una tarjeta que ya se ve en parte: se la trae completa.
  for (const seccion of [eventos, noticias]) {
    seccion.querySelector('.carrusel').addEventListener('focusin', (evento) => {
      evento.target.closest('li')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
  }

  let datos;
  try {
    datos = parametro('novedades') === 'vacio'
      ? { eventos: [], noticias: [] }
      : await cargarJSON('data/novedades.json');
  } catch (error) {
    console.error('No se pudieron cargar las novedades:', error);
    return;
  }

  cadaMinuto(() => {
    const momento = ahora();
    mostrarSeccion(eventos, plantilla, eventosVisibles(datos.eventos, momento));
    mostrarSeccion(noticias, plantilla, noticiasVisibles(datos.noticias, momento));
  });
}

iniciar();
