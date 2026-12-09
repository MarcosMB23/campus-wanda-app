// Tarjeta de estado del campus en el Inicio: estado, barras del día y detalle desplegable.
// Lee data/campus.json. Los cálculos están en horario.js (estadoCampus); la fecha y la hora
// simuladas (?hora=, ?dia=, ?fecha=), en reloj.js.
//
// Movimiento (css/estado.css): llenado de las barras al cargar (después de la transición de
// pantalla), latido de la barra actual y del punto, y despliegue. Sin prefers-reduced-motion,
// o con modo demo o ?animar=siempre; si no, todo aparece en su estado final.

import { ahora, cadaMinuto, cargarJSON, modoDemo, parametro } from './reloj.js';
import { estadoCampus } from './horario.js';

const DURACION_BARRA = 200; // ms, como la transición de css/estado.css
const DESFASE_BARRA = 25; // ms entre una barra y la siguiente

const campo = (tarjeta, nombre) => tarjeta.querySelector(`[data-campo="${nombre}"]`);

// Barras: se crean de nuevo solo si cambia la cantidad (otro horario normal).
function barras(tarjeta, cantidad) {
  const contenedor = tarjeta.querySelector('.estado__barras');
  if (contenedor.children.length !== cantidad) {
    contenedor.replaceChildren(...Array.from({ length: cantidad }, () => {
      const barra = document.createElement('span');
      barra.className = 'estado__barra';
      return barra;
    }));
  }
  return [...contenedor.children];
}

// conLlenado: las pasado y la actual arrancan en futuro (las fuera y cerrado van directo).
function mostrar(tarjeta, estado, { conLlenado = false } = {}) {
  tarjeta.dataset.abierto = String(estado.abierto);
  campo(tarjeta, 'palabra').textContent = estado.palabra;
  campo(tarjeta, 'resumen').textContent = estado.resumen;
  tarjeta.querySelector('.estado__especial').hidden = !estado.especial;
  [campo(tarjeta, 'abre').textContent, campo(tarjeta, 'cierra').textContent] = estado.extremos;
  estado.filas.forEach(([rotulo, valor], i) => {
    campo(tarjeta, `rotulo-${i + 1}`).textContent = rotulo;
    campo(tarjeta, `valor-${i + 1}`).textContent = valor;
  });

  let orden = 0;
  barras(tarjeta, estado.barras.length).forEach((barra, i) => {
    const final = estado.barras[i];
    const seLlena = final === 'pasado' || final === 'actual';
    barra.dataset.barra = conLlenado && seLlena ? 'futuro' : final;
    barra.style.setProperty('--orden', seLlena ? orden++ : 0);
  });
  tarjeta.hidden = false;
  return orden; // cuántas barras se llenan
}

// Llenado y después latido. Devuelve cuándo termina el llenado (ms).
function llenar(tarjeta, estado) {
  tarjeta.classList.add('estado--llenando');
  // Forzar el estilo inicial (futuro) antes de pasar al final, para que haya transición.
  tarjeta.getBoundingClientRect();
  const llenadas = mostrar(tarjeta, estado);
  const duracion = llenadas ? (llenadas - 1) * DESFASE_BARRA + DURACION_BARRA : 0;
  setTimeout(() => {
    tarjeta.classList.remove('estado--llenando');
    if (estado.abierto) tarjeta.dataset.latido = '';
  }, duracion);
}

function activarDespliegue(tarjeta) {
  const boton = tarjeta.querySelector('.estado__cabecera');
  boton.addEventListener('click', () => {
    const desplegar = tarjeta.dataset.desplegada === undefined;
    tarjeta.toggleAttribute('data-desplegada', desplegar);
    boton.setAttribute('aria-expanded', String(desplegar));
  });
}

async function iniciar() {
  const tarjeta = document.querySelector('.estado');
  if (!tarjeta) return;

  let campus;
  try {
    campus = await cargarJSON('data/campus.json');
  } catch (error) {
    console.error('No se pudo cargar el horario del campus:', error);
    return;
  }

  const conMovimiento = parametro('animar') === 'siempre'
    || (await modoDemo())
    || !matchMedia('(prefers-reduced-motion: reduce)').matches;
  tarjeta.classList.toggle('estado--con-movimiento', conMovimiento);
  activarDespliegue(tarjeta);

  // Primera vez: con movimiento, las barras arrancan en futuro y se llenan cuando termina
  // la transición de pantalla. Después, cada minuto se actualiza sin animar.
  let primera = true;
  cadaMinuto(async () => {
    const estado = estadoCampus(campus, ahora());
    if (!primera || !conMovimiento) {
      mostrar(tarjeta, estado);
      return;
    }
    primera = false;
    mostrar(tarjeta, estado, { conLlenado: true });
    await window.finTransicionEntrada; // de js/transiciones.js
    llenar(tarjeta, estado);
  });
}

iniciar();
