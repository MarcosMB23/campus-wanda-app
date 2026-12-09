// Horarios del campus, del buffet y de los colectivos: semanal, feriados, horarios especiales
// y próxima apertura. Compartido por estado.js, accesos.js, buffet.js y colectivos.js.

import { ABREVIATURAS_DIA, CLAVES_DIA, NOMBRES_DIA, aMinutos, formatoDuracion, formatoHora, sumarDias } from './reloj.js';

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

// ---------- Tarjeta de estado del campus (Inicio) ----------

const MINUTOS_POR_BARRA = 30;
const MINUTOS_DEL_DIA = 24 * 60;
const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);
const franja = ({ abre, cierra }) => `${formatoHora(abre)} a ${formatoHora(cierra)}`;

// Horario semanal más común (para feriados y días sin horario): el que más se repite.
function horarioMasComun(campus) {
  const cuenta = new Map();
  for (const h of Object.values(campus.horarioSemanal)) {
    if (!h) continue;
    const clave = `${h.abre}-${h.cierra}`;
    cuenta.set(clave, (cuenta.get(clave) ?? 0) + 1);
  }
  const [clave] = [...cuenta].sort((a, b) => b[1] - a[1])[0];
  const [abre, cierra] = clave.split('-');
  return rango({ abre, cierra });
}

// Horario normal del día: el semanal, sin feriados ni horarios especiales. Si ese día no
// tiene, el semanal más común. Define las barras y sus extremos.
function horarioNormal(campus, dia) {
  const semanal = campus.horarioSemanal[CLAVES_DIA[dia]];
  return semanal ? rango(semanal) : horarioMasComun(campus);
}

// Cómo se describe un día en las filas: "8:00 a 20:00", "Especial · 14:00 a 18:00",
// "Feriado · cerrado" o "Cerrado (domingo)".
function describirDia(campus, fecha, dia) {
  const horario = horarioCampus(campus, fecha, dia);
  if (horario) return horario.especial ? `Especial · ${franja(horario)}` : franja(horario);
  return esFeriado(campus, fecha) ? 'Feriado · cerrado' : `Cerrado (${NOMBRES_DIA[dia]})`;
}

// Estado de cada barra de 30 min del horario normal:
//   abierto: pasado / actual / futuro, y "fuera" las que quedan fuera del horario especial.
//   cerrado: "cerrado" (las de un horario especial) o "fuera" (fuera del horario especial).
function barras(normal, hoy, abierto, minutos) {
  const estados = [];
  for (let inicio = normal.abre; inicio < normal.cierra; inicio += MINUTOS_POR_BARRA) {
    const fin = inicio + MINUTOS_POR_BARRA;
    const dentro = !hoy?.especial || (inicio < hoy.cierra && fin > hoy.abre);
    if (!dentro) estados.push('fuera');
    else if (!abierto) estados.push('cerrado');
    else if (fin <= minutos) estados.push('pasado');
    else if (inicio <= minutos) estados.push('actual');
    else estados.push('futuro');
  }
  return estados;
}

// Todo lo que muestra la tarjeta: estado, resumen para lectores de pantalla, barras,
// extremos y las tres filas del detalle ([rótulo, valor]).
export function estadoCampus(campus, { fecha, dia, minutos }) {
  const hoy = horarioCampus(campus, fecha, dia);
  const normal = horarioNormal(campus, dia);
  const abierto = Boolean(hoy && minutos >= hoy.abre && minutos < hoy.cierra);
  const especial = Boolean(hoy?.especial);
  const comun = {
    especial,
    barras: barras(normal, hoy, abierto, minutos),
    extremos: [formatoHora(normal.abre), formatoHora(normal.cierra)],
  };
  const conEspecial = especial ? ', horario especial' : '';

  if (abierto) {
    const falta = formatoDuracion(hoy.cierra - minutos);
    const manana = sumarDias(fecha, 1);
    return {
      ...comun,
      abierto: true,
      palabra: 'Abierto',
      resumen: `Abierto${conEspecial}. Cierra en ${falta}.`,
      filas: [
        ['Cierra en', falta],
        ['Horario de hoy', especial ? `Especial · ${franja(hoy)}` : franja(hoy)],
        ['Mañana', describirDia(campus, manana.fecha, manana.dia)],
      ],
    };
  }

  // Cerrado: la próxima apertura es hoy (antes de abrir) o un día siguiente.
  const antesDeAbrir = hoy && minutos < hoy.abre;
  const proxima = antesDeAbrir ? { ...hoy, dias: 0, dia, cuando: 'hoy' } : proximaApertura(fecha, (f, d) => horarioCampus(campus, f, d));
  let filaHoy;
  if (antesDeAbrir) filaHoy = `Abre a las ${formatoHora(hoy.abre)}`;
  else if (hoy) filaHoy = `Cerró a las ${formatoHora(hoy.cierra)}`;
  else filaHoy = esFeriado(campus, fecha) ? 'Feriado' : mayuscula(NOMBRES_DIA[dia]);

  if (!proxima) {
    return { ...comun, abierto: false, palabra: 'Cerrado', resumen: `Cerrado${conEspecial}.`, filas: [['Abre en', '—'], ['Próxima apertura', '—'], ['Hoy', filaHoy]] };
  }
  const falta = formatoDuracion(proxima.dias * MINUTOS_DEL_DIA + proxima.abre - minutos);
  const hora = formatoHora(proxima.abre);
  // Para leer en voz alta, el día completo: "el miércoles".
  const cuandoLeido = proxima.dias <= 1 ? proxima.cuando : `el ${NOMBRES_DIA[proxima.dia]}`;
  return {
    ...comun,
    abierto: false,
    palabra: 'Cerrado',
    resumen: `Cerrado${conEspecial}. Abre ${cuandoLeido} a las ${hora}.`,
    filas: [
      ['Abre en', falta],
      ['Próxima apertura', `${mayuscula(proxima.cuando)} ${hora}`],
      ['Hoy', filaHoy],
    ],
  };
}

// ---------- Colectivos ----------

// Pasadas de una línea en un día de la semana (minutos, ordenados). Vacío si ese día no pasa.
export const pasadasDeLinea = (linea, dia) =>
  linea.dias.includes(CLAVES_DIA[dia]) ? linea.pasadas.map(aMinutos).sort((a, b) => a - b) : [];

// Pasadas de todas las líneas en un día, ordenadas por hora.
function pasadasDelDia(colectivos, dia) {
  return colectivos.lineas
    .flatMap((linea) => pasadasDeLinea(linea, dia).map((minutos) => ({ minutos, linea })))
    .sort((a, b) => a.minutos - b.minutos);
}

// Tarjeta del Inicio: la próxima pasada de cualquier línea.
// "14:25" · "Línea Esperanza"; sin más hoy: "6:10" · "Mañana · Línea Esperanza" o "Lunes · …".
export function proximoColectivo({ colectivos }, { fecha, dia, minutos }) {
  const siguiente = pasadasDelDia(colectivos, dia).find((p) => p.minutos >= minutos);
  if (siguiente) {
    return { valor: formatoHora(siguiente.minutos), detalle: `Línea ${siguiente.linea.nombre}` };
  }

  const primera = proximaApertura(fecha, (f, d) => pasadasDelDia(colectivos, d)[0] ?? null);
  if (!primera) return { valor: '', detalle: '' };
  const nombreDia = NOMBRES_DIA[primera.dia];
  const cuando = primera.dias === 1 ? 'Mañana' : nombreDia[0].toUpperCase() + nombreDia.slice(1);
  return { valor: formatoHora(primera.minutos), detalle: `${cuando} · Línea ${primera.linea.nombre}` };
}

// Pantalla Colectivos: una línea ahora.
//   futuras    pasadas de hoy que todavía no pasaron (minutos).
//   proximoDia si hoy no pasa más: { cuando: "mañana" | "lun"…, pasadas } del próximo día con servicio.
export function estadoLinea(linea, { fecha, dia, minutos }) {
  const futuras = pasadasDeLinea(linea, dia).filter((m) => m >= minutos);
  if (futuras.length) return { futuras, proximoDia: null };
  const proximo = proximaApertura(fecha, (f, d) => {
    const pasadas = pasadasDeLinea(linea, d);
    return pasadas.length ? { pasadas } : null;
  });
  return { futuras, proximoDia: proximo && { cuando: proximo.cuando, pasadas: proximo.pasadas } };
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
