// Accesos rápidos del Inicio: próximo colectivo y estado del buffet.
// Lee data/colectivos.json, data/buffet.json y data/campus.json (el buffet sigue el horario del campus).
// La fecha y la hora simuladas se manejan en reloj.js; los horarios, en horario.js.

import { CLAVES_DIA, NOMBRES_DIA, aMinutos, formatoHora, ahora, cadaMinuto, cargarJSON } from './reloj.js';
import { estadoBuffet, proximaApertura } from './horario.js';

// ---------- Colectivos ----------

// Pasadas de un día de la semana, ordenadas por hora.
function pasadasDelDia(colectivos, dia) {
  return colectivos.lineas
    .filter((linea) => linea.dias.includes(CLAVES_DIA[dia]))
    .flatMap((linea) => linea.pasadas.map((hora) => ({ minutos: aMinutos(hora), linea })))
    .sort((a, b) => a.minutos - b.minutos);
}

function proximoColectivo({ colectivos }, { fecha, dia, minutos }) {
  const siguiente = pasadasDelDia(colectivos, dia).find((p) => p.minutos >= minutos);
  if (siguiente) {
    return { valor: formatoHora(siguiente.minutos), detalle: `Línea ${siguiente.linea.nombre}` };
  }

  // Primera pasada del próximo día con servicio: "6:10" · "Mañana · Línea Esperanza" o "Lunes · Línea Esperanza".
  const primera = proximaApertura(fecha, (f, d) => pasadasDelDia(colectivos, d)[0] ?? null);
  if (!primera) return { valor: '', detalle: '' };
  const nombreDia = NOMBRES_DIA[primera.dia];
  const cuando = primera.dias === 1 ? 'Mañana' : nombreDia[0].toUpperCase() + nombreDia.slice(1);
  return { valor: formatoHora(primera.minutos), detalle: `${cuando} · Línea ${primera.linea.nombre}` };
}

// ---------- Pantalla ----------

function mostrar(tarjeta, { valor, detalle }) {
  tarjeta.querySelector('[data-campo="valor"]').textContent = valor;
  tarjeta.querySelector('[data-campo="detalle"]').textContent = detalle;
}

// rutas: { nombre del dato: archivo JSON }
async function iniciarAcceso(nombre, rutas, calcular) {
  const tarjeta = document.querySelector(`[data-acceso="${nombre}"]`);
  if (!tarjeta) return;
  try {
    const claves = Object.keys(rutas);
    const valores = await Promise.all(claves.map((clave) => cargarJSON(rutas[clave])));
    const datos = Object.fromEntries(claves.map((clave, i) => [clave, valores[i]]));
    cadaMinuto(() => mostrar(tarjeta, calcular(datos, ahora())));
  } catch (error) {
    console.error(`No se pudieron cargar los datos de ${nombre}:`, error);
  }
}

iniciarAcceso('colectivo', { colectivos: 'data/colectivos.json' }, proximoColectivo);
iniciarAcceso('buffet', { buffet: 'data/buffet.json', campus: 'data/campus.json' }, estadoBuffet);
