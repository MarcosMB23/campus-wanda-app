// "Agendar": lleva el evento directo al calendario, sin menú. Compartido por Stream
// (programación) y Eventos (detalle).
//   iPhone y iPad: descarga un .ics, que el sistema abre en su calendario.
//   Cualquier otro dispositivo: abre Google Calendar en una pestaña nueva.
// Para probar en la computadora: ?calendario=ics o ?calendario=google fuerzan cada caso.
// item: { id, titulo, fecha (AAAA-MM-DD), inicio y fin ("HH:MM"), lugar, descripcion }.

import { ZONA_HORARIA, aMinutos, parametro } from './reloj.js';

const DURACION_SIN_FIN = 60; // minutos

// iPadOS se identifica como Mac: se lo distingue por la pantalla táctil.
const esApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

// "ics" o "google"
export function modoCalendario() {
  const forzado = parametro('calendario');
  if (forzado === 'ics' || forzado === 'google') return forzado;
  return esApple() ? 'ics' : 'google';
}

// Nombre accesible del botón: avisa si se abre en otra pestaña.
export const etiquetaAgendar = (titulo) =>
  `Agendar ${titulo}${modoCalendario() === 'google' ? ' en Google Calendar (se abre en otra pestaña)' : ''}`;

export function agendar(item) {
  if (modoCalendario() === 'ics') descargarIcs(item);
  else window.open(enlaceGoogle(item), '_blank', 'noopener');
}

// ---------- Google Calendar ----------

const minutosFin = (item) => (item.fin ? aMinutos(item.fin) : aMinutos(item.inicio) + DURACION_SIN_FIN);

// Hora local del campus (con ctz): "20261209T150000".
const local = (fecha, minutos) =>
  `${fecha.replaceAll('-', '')}T${String(Math.floor(minutos / 60)).padStart(2, '0')}${String(minutos % 60).padStart(2, '0')}00`;

function enlaceGoogle(item) {
  const datos = new URLSearchParams({
    action: 'TEMPLATE',
    text: item.titulo,
    dates: `${local(item.fecha, aMinutos(item.inicio))}/${local(item.fecha, minutosFin(item))}`,
    ctz: ZONA_HORARIA,
    details: item.descripcion ?? '',
    location: item.lugar ?? '',
  });
  return `https://calendar.google.com/calendar/render?${datos}`;
}

// ---------- Archivo .ics ----------

// La hora de Argentina es UTC−3 todo el año.
const utc = (fecha, minutos) => {
  const [a, m, d] = fecha.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d, 3, minutos)).toISOString().replace(/[-:]|\.\d{3}/g, '');
};

const escapar = (texto = '') => texto.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

function descargarIcs(item) {
  const lineas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Campus Estudiantil Wanda//App//ES', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${item.id}-${item.fecha}@campus-wanda`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${utc(item.fecha, aMinutos(item.inicio))}`,
    `DTEND:${utc(item.fecha, minutosFin(item))}`,
    `SUMMARY:${escapar(item.titulo)}`,
    `LOCATION:${escapar(item.lugar)}`,
    `DESCRIPTION:${escapar(item.descripcion)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([lineas.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  enlace.download = `${item.id}.ics`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}
