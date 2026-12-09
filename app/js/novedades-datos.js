// Datos de eventos y noticias (data/novedades.json), compartidos por el Inicio (novedades.js)
// y la sección Eventos (eventos.js, evento.js, noticia.js). Sin DOM.

import {
  ABREVIATURAS_DIA, NOMBRES_DIA, aMinutos, diasEntre, formatoDiaMes, formatoDiaYMes, formatoHora,
  porFechaYHora, sigueVigente, sumarDias,
} from './reloj.js';

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const PERSONAS = 15; // íconos de la fila del cupo, siempre los mismos
const POCOS_LUGARES = 5;

export const hora = (hhmm) => formatoHora(aMinutos(hhmm)); // "09:00" → "9:00"
const diaDeLaSemana = (fecha) => sumarDias(fecha, 0).dia;

// Eventos que no terminaron (hasta "fin" o el final del día), por fecha y hora.
export const eventosVigentes = (eventos, momento) =>
  eventos.filter((e) => sigueVigente(e, momento)).sort(porFechaYHora);

// Noticias ya publicadas, de la más nueva a la más vieja.
export const noticiasPublicadas = (noticias, { fecha }) =>
  noticias.filter((n) => diasEntre(fecha, n.publicada) <= 0).sort((a, b) => b.publicada.localeCompare(a.publicada));

// "Hoy", "Mañana" (con manana) / "Ayer" (con ayer) o "dd/mm".
export function etiquetaRelativa(hoy, fecha, { manana = false, ayer = false } = {}) {
  const dias = diasEntre(hoy, fecha);
  if (dias === 0) return 'Hoy';
  if (manana && dias === 1) return 'Mañana';
  if (ayer && dias === -1) return 'Ayer';
  return formatoDiaMes(fecha);
}

// Publicación de una noticia: "Hoy", "Ayer" o "28 nov".
export function publicacionRelativa(hoy, fecha) {
  const dias = diasEntre(hoy, fecha);
  if (dias === 0) return 'Hoy';
  if (dias === -1) return 'Ayer';
  return formatoDiaYMes(fecha);
}

// "Mié 9 dic"
export const fechaCorta = (fecha) => `${ABREVIATURAS_DIA[diaDeLaSemana(fecha)]} ${formatoDiaYMes(fecha)}`;

// "Mié" (abreviatura del día)
export const abreviaturaDia = (fecha) => ABREVIATURAS_DIA[diaDeLaSemana(fecha)];

// Etiqueta del día de un evento: "Hoy", "Mañana" o "Jue 10/12".
export function etiquetaDia(hoy, fecha) {
  const dias = diasEntre(hoy, fecha);
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Mañana';
  return `${abreviaturaDia(fecha)} ${formatoDiaMes(fecha)}`;
}

// "miércoles 9 de diciembre"
export function fechaCompleta(fecha) {
  const [, m, d] = fecha.split('-').map(Number);
  return `${NOMBRES_DIA[diaDeLaSemana(fecha)]} ${d} de ${MESES[m - 1]}`;
}

// "Sala de streaming · planta baja" → "Sala de streaming" (en las tarjetas compactas).
export const lugarCorto = (lugar = '') => lugar.split(' · ')[0];

// "15:00 a 17:00" o "15:00".
export const horario = (evento) => (evento.fin ? `${hora(evento.inicio)} a ${hora(evento.fin)}` : hora(evento.inicio));

// Etiqueta de estado del evento.
//   tipo: "libre" | "inscripcion" | "pocos" | "completo"
export function estadoCupo(evento) {
  const { cupo } = evento;
  if (!cupo) return { tipo: 'libre', texto: 'Entrada libre', quedan: null };
  const quedan = Math.max(0, cupo.total - cupo.anotados);
  if (quedan === 0) return { tipo: 'completo', texto: 'Cupo completo', quedan };
  if (quedan <= POCOS_LUGARES) return { tipo: 'pocos', texto: quedanLugares(quedan), quedan };
  return { tipo: 'inscripcion', texto: 'Con inscripción', quedan };
}

export const quedanLugares = (n) => (n === 1 ? 'Queda 1 lugar' : `Quedan ${n} lugares`);

// Cupo como barra de progreso de personas (no un conteo): siempre "total" íconos.
// Cuántos se pintan: 0 sin inscriptos; todos con el cupo completo; si no, la proporción
// redondeada, entre 1 y total − 1 (nunca parece vacío si hay alguien, ni lleno si queda lugar).
export function personasPintadas(inscriptos, cupo, total = PERSONAS) {
  if (inscriptos <= 0) return 0;
  if (inscriptos >= cupo) return total;
  return Math.min(total - 1, Math.max(1, Math.round((inscriptos / cupo) * total)));
}

// Último día (domingo) de la semana de "fecha": límite de "Esta semana".
export function finDeSemana(fecha) {
  const dia = diaDeLaSemana(fecha);
  return sumarDias(fecha, (7 - dia) % 7).fecha;
}
