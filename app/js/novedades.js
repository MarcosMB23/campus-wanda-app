// Eventos y Noticias del Inicio.
// Lee data/novedades.json; qué se muestra y las etiquetas salen de novedades-datos.js (lo
// mismo que usa la sección Eventos). La fecha y la hora simuladas se manejan en reloj.js.
// Prueba del estado vacío: ?novedades=vacio.

import { formatoFechaCorta, ahora, cadaMinuto, cargarJSON, parametro } from './reloj.js';
import { etiquetaRelativa, eventosVigentes, hora, noticiasPublicadas } from './novedades-datos.js';
import { ponerFoto } from './imagenes.js';

const ANCHO_FOTO = '220px'; // ancho de la foto en la tarjeta (sizes del srcset)

function eventosVisibles(eventos, momento) {
  return eventosVigentes(eventos, momento).map((e) => ({
    ...e,
    href: `evento.html?id=${encodeURIComponent(e.id)}`,
    etiqueta: etiquetaRelativa(momento.fecha, e.fecha, { manana: true }),
    dato: `${formatoFechaCorta(e.fecha)} · ${hora(e.inicio)}`,
  }));
}

function noticiasVisibles(noticias, momento) {
  return noticiasPublicadas(noticias, momento).map((n) => ({
    ...n,
    href: `noticia.html?id=${encodeURIComponent(n.id)}`,
    etiqueta: etiquetaRelativa(momento.fecha, n.publicada, { ayer: true }),
    dato: 'Leer más',
    datoEsEnlace: true,
  }));
}

function crearTarjeta(plantilla, item) {
  const tarjeta = plantilla.content.firstElementChild.cloneNode(true);
  tarjeta.querySelector('a').href = item.href;
  if (item.imagen) {
    ponerFoto(tarjeta.querySelector('img'), item.imagen, { sizes: ANCHO_FOTO, alt: item.alt ?? '' });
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
