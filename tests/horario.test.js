// Pruebas de la tarjeta de estado del campus (estadoCampus en app/js/horario.js), con los datos
// de app/data/campus.json. Correr con: node --test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { estadoCampus } from '../app/js/horario.js';
import { aMinutos, sumarDias } from '../app/js/reloj.js';

const campus = JSON.parse(readFileSync(new URL('../app/data/campus.json', import.meta.url), 'utf8'));

const estado = (fecha, hora) => estadoCampus(campus, { fecha, dia: sumarDias(fecha, 0).dia, minutos: aMinutos(hora) });

// "pasado×12, actual×1, futuro×11"
function resumenBarras(barras) {
  const grupos = [];
  for (const b of barras) {
    const ultimo = grupos.at(-1);
    if (ultimo?.[0] === b) ultimo[1]++;
    else grupos.push([b, 1]);
  }
  return grupos.map(([b, n]) => `${b}×${n}`).join(', ');
}

const casos = [
  {
    nombre: 'lunes 14:25, abierto (mañana es feriado)',
    fecha: '2026-12-07', hora: '14:25',
    abierto: true, especial: false, resumen: 'Abierto. Cierra en 5 h 35 min.',
    filas: [['Cierra en', '5 h 35 min'], ['Horario de hoy', '8:00 a 20:00'], ['Mañana', 'Feriado · cerrado']],
    barras: 'pasado×12, actual×1, futuro×11',
  },
  {
    nombre: 'lunes 21:08, cerrado (abre el miércoles)',
    fecha: '2026-12-07', hora: '21:08',
    abierto: false, especial: false, resumen: 'Cerrado. Abre el miércoles a las 8:00.',
    filas: [['Abre en', '1 día y 10 h'], ['Próxima apertura', 'Mié 8:00'], ['Hoy', 'Cerró a las 20:00']],
    barras: 'cerrado×24',
  },
  {
    nombre: 'miércoles 6:00, antes de abrir',
    fecha: '2026-12-09', hora: '06:00',
    abierto: false, especial: false, resumen: 'Cerrado. Abre hoy a las 8:00.',
    filas: [['Abre en', '2 h'], ['Próxima apertura', 'Hoy 8:00'], ['Hoy', 'Abre a las 8:00']],
    barras: 'cerrado×24',
  },
  {
    nombre: 'jueves 10 (horario especial) 15:10, abierto',
    fecha: '2026-12-10', hora: '15:10',
    abierto: true, especial: true, resumen: 'Abierto, horario especial. Cierra en 2 h 50 min.',
    filas: [['Cierra en', '2 h 50 min'], ['Horario de hoy', 'Especial · 14:00 a 18:00'], ['Mañana', '8:00 a 20:00']],
    barras: 'fuera×12, pasado×2, actual×1, futuro×5, fuera×4',
  },
  {
    nombre: 'jueves 10 (horario especial) 10:00, antes de abrir',
    fecha: '2026-12-10', hora: '10:00',
    abierto: false, especial: true, resumen: 'Cerrado, horario especial. Abre hoy a las 14:00.',
    filas: [['Abre en', '4 h'], ['Próxima apertura', 'Hoy 14:00'], ['Hoy', 'Abre a las 14:00']],
    barras: 'fuera×12, cerrado×8, fuera×4',
  },
  {
    nombre: 'jueves 10 (horario especial) 18:30, después de cerrar',
    fecha: '2026-12-10', hora: '18:30',
    abierto: false, especial: true, resumen: 'Cerrado, horario especial. Abre mañana a las 8:00.',
    filas: [['Abre en', '13 h 30 min'], ['Próxima apertura', 'Mañana 8:00'], ['Hoy', 'Cerró a las 18:00']],
    barras: 'fuera×12, cerrado×8, fuera×4',
  },
  {
    nombre: 'feriado (martes 8) 12:00',
    fecha: '2026-12-08', hora: '12:00',
    abierto: false, especial: false, resumen: 'Cerrado. Abre mañana a las 8:00.',
    filas: [['Abre en', '20 h'], ['Próxima apertura', 'Mañana 8:00'], ['Hoy', 'Feriado']],
    barras: 'cerrado×24',
  },
  {
    nombre: 'domingo 12:00',
    fecha: '2026-12-13', hora: '12:00',
    abierto: false, especial: false, resumen: 'Cerrado. Abre mañana a las 8:00.',
    filas: [['Abre en', '20 h'], ['Próxima apertura', 'Mañana 8:00'], ['Hoy', 'Domingo']],
    barras: 'cerrado×24',
  },
  {
    nombre: 'sábado 21:00 (abre el lunes)',
    fecha: '2026-12-12', hora: '21:00',
    abierto: false, especial: false, resumen: 'Cerrado. Abre el lunes a las 8:00.',
    filas: [['Abre en', '1 día y 11 h'], ['Próxima apertura', 'Lun 8:00'], ['Hoy', 'Cerró a las 20:00']],
    barras: 'cerrado×24',
  },
  {
    nombre: 'miércoles 19:59, un minuto antes de cerrar (mañana horario especial)',
    fecha: '2026-12-09', hora: '19:59',
    abierto: true, especial: false, resumen: 'Abierto. Cierra en 1 min.',
    filas: [['Cierra en', '1 min'], ['Horario de hoy', '8:00 a 20:00'], ['Mañana', 'Especial · 14:00 a 18:00']],
    barras: 'pasado×23, actual×1',
  },
];

for (const caso of casos) {
  test(`tarjeta del campus: ${caso.nombre}`, () => {
    const r = estado(caso.fecha, caso.hora);
    assert.equal(r.abierto, caso.abierto);
    assert.equal(r.especial, caso.especial);
    assert.equal(r.resumen, caso.resumen);
    assert.deepEqual(r.filas, caso.filas);
    assert.deepEqual(r.extremos, ['8:00', '20:00']);
    assert.equal(resumenBarras(r.barras), caso.barras);
  });
}
