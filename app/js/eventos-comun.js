// Piezas de la sección Eventos que comparten la principal (eventos.js) y los detalles
// (evento.js, noticia.js): cupo con personas, etiquetas, botón volver y movimiento.

import { modoDemo, parametro } from './reloj.js';
import { PERSONAS, personasPintadas, quedanLugares } from './novedades-datos.js';

const DURACION_PERSONA = 200; // ms, como en css/eventos.css
const DESFASE_PERSONA = 25;

// Con movimiento: sin prefers-reduced-motion, o con modo demo o ?animar=siempre.
export async function hayMovimiento() {
  return parametro('animar') === 'siempre'
    || (await modoDemo())
    || !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function crearEtiqueta(texto, tipo = '') {
  const etiqueta = document.createElement('span');
  etiqueta.className = `etiqueta t-etiqueta${tipo ? ` etiqueta--${tipo}` : ''}`;
  etiqueta.textContent = texto;
  return etiqueta;
}

// Cupo: "Quedan 6 lugares" · "14 de 20" y una fila de 15 personas (decorativa: una barra de
// progreso, no un conteo). Los números reales van en el texto.
// rol: clase de tipografía del texto principal; sufijo: " anotados" en el detalle.
export function crearCupo({ cupo }, { rol = 't-detalle-medio', sufijo = '' } = {}) {
  const plantilla = document.getElementById('plantilla-cupo').content.firstElementChild.cloneNode(true);
  const quedan = Math.max(0, cupo.total - cupo.anotados);
  const quedanTexto = plantilla.querySelector('[data-campo="quedan"]');
  quedanTexto.textContent = quedan ? quedanLugares(quedan) : 'Cupo completo';
  quedanTexto.classList.add(rol);
  plantilla.querySelector('[data-campo="anotados"]').textContent = `${cupo.anotados} de ${cupo.total}${sufijo}`;

  const ocupadas = personasPintadas(cupo.anotados, cupo.total);
  const fila = plantilla.querySelector('.cupo__personas');
  for (let i = 0; i < PERSONAS; i++) {
    const persona = document.createElement('span');
    persona.className = 'persona icono-mascara';
    persona.dataset.ocupada = String(i < ocupadas);
    persona.style.setProperty('--orden', i);
    fila.append(persona);
  }
  return plantilla;
}

// Pinta las personas ocupadas en secuencia (como las barras de la tarjeta del campus).
// Sin movimiento, ya están en su estado final.
export async function animarCupo(cupo, conMovimiento) {
  if (!conMovimiento) return;
  const ocupadas = [...cupo.querySelectorAll('.persona[data-ocupada="true"]')];
  if (!ocupadas.length) return;
  ocupadas.forEach((p) => { p.dataset.ocupada = 'false'; });
  cupo.classList.add('cupo--llenando');
  await window.finTransicionEntrada; // de js/transiciones.js
  cupo.getBoundingClientRect(); // fija el estado inicial antes de la transición
  ocupadas.forEach((p) => { p.dataset.ocupada = 'true'; });
  setTimeout(() => cupo.classList.remove('cupo--llenando'),
    (ocupadas.length - 1) * DESFASE_PERSONA + DURACION_PERSONA);
}

// Volver: a la pantalla anterior; si se entró por un enlace directo, a la principal.
export function activarVolver(boton, destino = 'eventos.html') {
  boton.addEventListener('click', () => {
    const vieneDeLaApp = document.referrer && new URL(document.referrer).origin === location.origin;
    if (vieneDeLaApp && history.length > 1) history.back();
    else location.href = destino;
  });
}
