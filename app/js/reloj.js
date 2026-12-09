// Hora del campus y utilidades de fecha, compartidas por los scripts del Inicio.
// Prueba en la URL:
//   ?hora=14:25          simula esa hora.
//   ?fecha=2026-12-08    simula esa fecha.
//   ?dia=dom             simula el próximo día de la semana pedido (lun, mar, mie, jue, vie, sab, dom).
//                        Si también viene ?fecha=, se ignora.
// Se pueden combinar: ?hora=21:00&dia=sab, ?fecha=2026-12-10&hora=15:00.

export const ZONA_HORARIA = 'America/Argentina/Buenos_Aires';

export const CLAVES_DIA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
export const NOMBRES_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const ABREVIATURAS_DIA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export const aMinutos = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const formatoHora = (minutos) =>
  `${Math.floor(minutos / 60)}:${String(minutos % 60).padStart(2, '0')}`;

// Duración: "45 min", "1 h 45 min", "2 h". Desde un día, sin minutos: "1 día", "1 día y 3 h",
// "2 días y 3 h".
export function formatoDuracion(minutos) {
  if (minutos >= 24 * 60) {
    const dias = Math.floor(minutos / (24 * 60));
    const horas = Math.floor((minutos % (24 * 60)) / 60);
    const texto = `${dias} ${dias === 1 ? 'día' : 'días'}`;
    return horas ? `${texto} y ${horas} h` : texto;
  }
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto ? `${horas} h ${resto} min` : `${horas} h`;
}

// Tiempo que falta: "en 45 min", "en 1 h 45 min", "en 2 h". 0 minutos: "ahora".
export const formatoRestante = (minutos) => (minutos <= 0 ? 'ahora' : `en ${formatoDuracion(minutos)}`);

const fechaUTC = (fecha) => {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d));
};

// Suma días a una fecha AAAA-MM-DD sin depender de la zona horaria del dispositivo.
export function sumarDias(fecha, dias) {
  const resultado = fechaUTC(fecha);
  resultado.setUTCDate(resultado.getUTCDate() + dias);
  return { fecha: resultado.toISOString().slice(0, 10), dia: resultado.getUTCDay() };
}

// Días de "desde" a "hasta" (negativo si "hasta" es anterior).
export const diasEntre = (desde, hasta) => Math.round((fechaUTC(hasta) - fechaUTC(desde)) / 86400000);

// Minutos en que termina algo que tiene "inicio" y quizás "fin": su fin o el final del día.
export const minutoFinal = ({ fin }) => (fin ? aMinutos(fin) : 24 * 60);

// Algo con fecha (y quizás "fin") sigue vigente hasta su fin o, si no tiene, hasta el final del día.
export function sigueVigente(item, { fecha, minutos }) {
  const dias = diasEntre(fecha, item.fecha);
  return dias > 0 || (dias === 0 && minutos < minutoFinal(item));
}

// Ordena por fecha y hora de inicio.
export const porFechaYHora = (a, b) => a.fecha.localeCompare(b.fecha) || aMinutos(a.inicio) - aMinutos(b.inicio);

// "08/12"
export function formatoDiaMes(fecha) {
  const [, m, d] = fecha.split('-');
  return `${d}/${m}`;
}

// "18 oct"
export function formatoDiaYMes(fecha) {
  const f = fechaUTC(fecha);
  return `${f.getUTCDate()} ${MESES[f.getUTCMonth()]}`;
}

// "Sáb 18 oct"
export const formatoFechaCorta = (fecha) => `${ABREVIATURAS_DIA[fechaUTC(fecha).getUTCDay()]} ${formatoDiaYMes(fecha)}`;

// Para comparar textos sin distinguir mayúsculas ni tildes.
export const normalizar = (texto) => texto.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

// ---------- Simulación por URL ----------

// Fuera del navegador (pruebas con node --test) no hay location: sin parámetros.
const parametros = new URLSearchParams(globalThis.location?.search ?? '');

// Valor de un parámetro de prueba de la URL (?novedades=vacio, ?vivo=1…), o null.
export const parametro = (nombre) => parametros.get(nombre);

function horaSimulada() {
  const valor = parametros.get('hora');
  const coincide = valor && /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(valor);
  return coincide ? Number(coincide[1]) * 60 + Number(coincide[2]) : null;
}

function fechaSimulada() {
  const valor = parametros.get('fecha');
  if (!valor || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return null;
  // Descarta fechas inexistentes, como 2026-02-30.
  return sumarDias(valor, 0).fecha === valor ? valor : null;
}

// Índice 0–6 (domingo = 0) a partir de ?dia=; acepta tildes y mayúsculas.
function diaSimulado() {
  const valor = parametros.get('dia');
  if (!valor) return null;
  const abreviado = normalizar(valor).slice(0, 3);
  const indice = CLAVES_DIA.findIndex((clave) => clave.startsWith(abreviado));
  return indice === -1 ? null : indice;
}

const HORA_SIMULADA = horaSimulada();
const FECHA_SIMULADA = fechaSimulada();
const DIA_SIMULADO = diaSimulado();

// Fecha (AAAA-MM-DD), día de la semana (0–6) y minutos del día en el campus,
// con la fecha, el día y la hora simulados si vienen en la URL.
export function ahora() {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: ZONA_HORARIA,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value])
  );

  let { fecha, dia } = sumarDias(FECHA_SIMULADA ?? `${partes.year}-${partes.month}-${partes.day}`, 0);
  if (FECHA_SIMULADA === null && DIA_SIMULADO !== null) {
    // Próxima fecha (desde hoy) que cae en el día pedido.
    ({ fecha, dia } = sumarDias(fecha, (DIA_SIMULADO - dia + 7) % 7));
  }

  return {
    fecha,
    dia,
    minutos: HORA_SIMULADA ?? Number(partes.hour) * 60 + Number(partes.minute),
  };
}

// Ejecuta la función ya y después cada minuto, salvo que la hora sea simulada.
export function cadaMinuto(funcion) {
  funcion();
  if (HORA_SIMULADA === null) setInterval(funcion, 60 * 1000);
}

// Cada archivo se descarga una sola vez aunque lo pidan varios scripts.
const descargas = new Map();

export function cargarJSON(ruta) {
  if (!descargas.has(ruta)) {
    descargas.set(ruta, fetch(ruta).then((respuesta) => {
      if (!respuesta.ok) throw new Error(`${ruta}: HTTP ${respuesta.status}`);
      return respuesta.json();
    }));
  }
  return descargas.get(ruta);
}

// Modo demo (data/config.json), para presentaciones: animaciones en cada visita y sin
// tener en cuenta prefers-reduced-motion. Si el archivo falla, modo normal.
export async function modoDemo() {
  try {
    return (await cargarJSON('data/config.json')).modoDemo === true;
  } catch (error) {
    console.error('No se pudo cargar la configuración:', error);
    return false;
  }
}
