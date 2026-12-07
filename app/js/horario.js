// Horarios del campus y del buffet: semanal, feriados, horarios especiales y próxima apertura.
// Compartido por estado.js, accesos.js y buffet.js.

import { ABREVIATURAS_DIA, CLAVES_DIA, aMinutos, formatoHora, sumarDias } from './reloj.js';

const DIAS_A_BUSCAR = 14;

const rango = ({ abre, cierra }) => ({ abre: aMinutos(abre), cierra: aMinutos(cierra) });

export const esFeriado = (campus, fecha) => campus.feriados.includes(fecha);

// Horario del campus en una fecha. null = cerrado todo el día.
export function horarioCampus(campus, fecha, dia) {
  if (esFeriado(campus, fecha)) return null;
  const especial = campus.horariosEspeciales.find((h) => h.fecha === fecha);
  if (especial) return { ...rango(especial), especial: true };
  const semanal = campus.horarioSemanal[CLAVES_DIA[dia]];
  return semanal ? { ...rango(semanal), especial: false } : null;
}

// Horario efectivo del buffet: la parte de su horario que coincide con la del campus.
export function horarioBuffet(buffet, campus, fecha, dia) {
  const delCampus = horarioCampus(campus, fecha, dia);
  const propio = buffet.horarioSemanal[CLAVES_DIA[dia]];
  if (!delCampus || !propio) return null;
  const { abre, cierra } = rango(propio);
  const efectivo = { abre: Math.max(abre, delCampus.abre), cierra: Math.min(cierra, delCampus.cierra) };
  return efectivo.abre < efectivo.cierra ? efectivo : null;
}

// Próximo día después de "fecha" para el que horarioDe(fecha, dia) devuelve algo (no null).
// Agrega: "dias" (cuántos días faltan), "dia" (0–6) y "cuando" ("mañana" o "lun").
export function proximaApertura(fecha, horarioDe) {
  for (let dias = 1; dias <= DIAS_A_BUSCAR; dias++) {
    const siguiente = sumarDias(fecha, dias);
    const horario = horarioDe(siguiente.fecha, siguiente.dia);
    if (horario) {
      const cuando = dias === 1 ? 'mañana' : ABREVIATURAS_DIA[siguiente.dia].toLowerCase();
      return { ...horario, dias, dia: siguiente.dia, cuando };
    }
  }
  return null;
}

// Estado del buffet ahora. "horario" es el de hoy o, si hoy no abre, el del próximo día.
// "desde" dice cuándo reabre, para usar en una frase: "mañana 8:00" o "el lun 8:00".
export function estadoBuffet({ buffet, campus }, { fecha, dia, minutos }) {
  const horarioDe = (f, d) => horarioBuffet(buffet, campus, f, d);
  const hoy = horarioDe(fecha, dia);

  if (hoy && minutos >= hoy.abre && minutos < hoy.cierra) {
    return { abierto: true, valor: 'Abierto', detalle: `Hasta las ${formatoHora(hoy.cierra)}`, desde: '', horario: hoy };
  }

  const proximo = hoy && minutos < hoy.abre ? { ...hoy, dias: 0, cuando: 'hoy' } : proximaApertura(fecha, horarioDe);
  if (!proximo) return { abierto: false, valor: 'Cerrado', detalle: '', desde: '', horario: hoy };

  const abre = `${proximo.cuando} ${formatoHora(proximo.abre)}`;
  return {
    abierto: false,
    valor: 'Cerrado',
    detalle: `Abre ${abre}`,
    desde: proximo.dias > 1 ? `el ${abre}` : abre,
    horario: hoy ?? proximo,
  };
}
