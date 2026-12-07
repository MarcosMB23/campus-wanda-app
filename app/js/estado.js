// Estado del campus en la tarjeta del Inicio.
// Lee data/campus.json, calcula abierto / especial / cerrado y el avance de la barra.
// La fecha y la hora simuladas se manejan en reloj.js; los horarios, en horario.js.

import { formatoHora, ahora, cadaMinuto, cargarJSON } from './reloj.js';
import { esFeriado, horarioCampus, proximaApertura } from './horario.js';

// Fila de horarios: versión larga y corta de cada estado (docs/sistema-tipografico.md,
// "Filas de dos textos"). "fila" elige en estado.css el ancho en que se pasa a la corta.
function calcular(campus, { fecha, dia, minutos }) {
  const hoy = horarioCampus(campus, fecha, dia);
  const cerrado = { estado: 'cerrado', palabra: 'Cerrado', avance: 0 };
  // Días abreviados ("Abre mié 8:00"); "mañana" completo. Con día abreviado el texto es
  // más corto, así que la fila lleva el sufijo "-dia" y su propio ancho de corte.
  const reapertura = () => {
    const proximo = proximaApertura(fecha, (f, d) => horarioCampus(campus, f, d));
    if (!proximo) return { texto: '', sufijo: '' };
    return { texto: `Abre ${proximo.cuando} ${formatoHora(proximo.abre)}`, sufijo: proximo.dias === 1 ? '' : '-dia' };
  };

  // Abierto
  if (hoy && minutos >= hoy.abre && minutos < hoy.cierra) {
    const abre = formatoHora(hoy.abre);
    const cierra = `Cierra ${formatoHora(hoy.cierra)}`;
    return {
      estado: hoy.especial ? 'especial' : 'abierto',
      palabra: 'Abierto',
      fila: hoy.especial ? 'especial' : 'abierto',
      larga: [hoy.especial ? `Especial · ${abre}` : `Abre ${abre}`, cierra],
      corta: [`Abre ${abre}`, cierra],
      avance: (minutos - hoy.abre) / (hoy.cierra - hoy.abre),
    };
  }

  // Día con horario, antes de abrir
  if (hoy && minutos < hoy.abre) {
    const fila = ['', `Abre hoy ${formatoHora(hoy.abre)}`];
    return { ...cerrado, fila: 'antes', larga: fila, corta: fila };
  }

  // Después de cerrar, feriado o día sin horario: la corta deja solo cuándo reabre.
  const { texto, sufijo } = reapertura();
  const corta = ['', texto];
  if (hoy) {
    return { ...cerrado, fila: `tras-cierre${sufijo}`, larga: [`Cerró ${formatoHora(hoy.cierra)}`, texto], corta };
  }
  if (esFeriado(campus, fecha)) {
    return { ...cerrado, fila: `feriado${sufijo}`, larga: ['Feriado', texto], corta };
  }
  return { ...cerrado, fila: `sin-horario${sufijo}`, larga: ['Hoy cerrado', texto], corta };
}

function mostrar(tarjeta, resultado) {
  tarjeta.dataset.estado = resultado.estado;
  tarjeta.style.setProperty('--avance', resultado.avance.toFixed(4));
  tarjeta.querySelector('[data-campo="palabra"]').textContent = resultado.palabra;
  tarjeta.querySelector('.estado__horas').dataset.fila = resultado.fila;
  for (const version of ['larga', 'corta']) {
    const [izquierda, derecha] = tarjeta.querySelectorAll(`.estado__fila--${version} > span`);
    izquierda.textContent = resultado[version][0];
    derecha.textContent = resultado[version][1];
  }
  tarjeta.hidden = false;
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

  cadaMinuto(() => mostrar(tarjeta, calcular(campus, ahora())));
}

iniciar();
