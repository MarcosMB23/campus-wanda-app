// Detalle de una noticia: noticia.html?id=…  Lee data/novedades.json.
// "Publicada ayer · Mar 8 dic" y el cuerpo en párrafos. Con eventoRelacionado, "Ver el evento".

import { ahora, cargarJSON, diasEntre } from './reloj.js';
import { fechaCorta, publicacionRelativa } from './novedades-datos.js';
import { ponerFoto } from './imagenes.js';
import { activarVolver } from './eventos-comun.js';

const campo = (nombre) => document.querySelector(`.detalle [data-campo="${nombre}"]`);

function mostrarError() {
  document.querySelector('.detalle-error').hidden = false;
  document.title = `Noticia no encontrada · ${document.title.split(' · ').pop()}`;
}

// "Publicada hoy · Mar 8 dic", "Publicada ayer · Lun 7 dic" o "Publicada el mié 25 nov".
function publicada(hoy, fecha) {
  const dias = diasEntre(hoy, fecha);
  if (dias === 0 || dias === -1) return `Publicada ${publicacionRelativa(hoy, fecha).toLowerCase()} · ${fechaCorta(fecha)}`;
  return `Publicada el ${fechaCorta(fecha).toLowerCase()}`;
}

async function iniciar() {
  const id = new URLSearchParams(location.search).get('id');
  let novedades;
  try {
    novedades = await cargarJSON('data/novedades.json');
  } catch (error) {
    console.error('No se pudo cargar la noticia:', error);
    mostrarError();
    return;
  }
  const noticia = novedades.noticias.find((n) => n.id === id);
  if (!noticia) {
    mostrarError();
    return;
  }

  document.title = `${noticia.titulo} · ${document.title.split(' · ').pop()}`;
  const foto = campo('foto');
  if (noticia.imagen) ponerFoto(foto, noticia.imagen, { sizes: 'min(100vw - 32px, 448px)', alt: noticia.alt ?? '' });
  else foto.remove();
  activarVolver(document.querySelector('.volver'), 'eventos.html?ver=noticias');

  campo('titulo').textContent = noticia.titulo;
  campo('publicada').textContent = publicada(ahora().fecha, noticia.publicada);
  campo('cuerpo').replaceChildren(...(noticia.cuerpo ?? []).map((texto) => {
    const parrafo = document.createElement('p');
    parrafo.className = 't-parrafo';
    parrafo.textContent = texto;
    return parrafo;
  }));

  const relacionado = novedades.eventos.find((e) => e.id === noticia.eventoRelacionado);
  if (relacionado) {
    const boton = document.querySelector('[data-accion="evento"]');
    boton.href = `evento.html?id=${encodeURIComponent(relacionado.id)}`;
    boton.hidden = false;
  }

  document.querySelector('.detalle').hidden = false;
}

iniciar();
