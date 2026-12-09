// Pruebas de app/js/inscripciones.js (funciones puras). Correr con: node --test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MENSAJES, conInscripciones, inscribir, lugaresLibres, normalizarTelefono, ocultarTelefono,
  telefonoValido, validar, vigentes,
} from '../app/js/inscripciones.js';

const taller = { id: 'taller-radio', fecha: '2026-12-09', inicio: '15:00', fin: '17:00', cupo: { total: 20, anotados: 14 } };
const charla = { id: 'charla', fecha: '2026-12-10', inicio: '10:00', fin: '11:30', cupo: { total: 30, anotados: 2 } };
const completo = { id: 'ping-pong', fecha: '2026-12-11', inicio: '17:00', cupo: { total: 16, anotados: 16 } };
const datos = (nombre, telefono) => ({ nombre, telefono, consentimiento: true });

test('normaliza el teléfono: "3751 45-6789" → "3751456789"', () => {
  assert.equal(normalizarTelefono('3751 45-6789'), '3751456789');
  assert.equal(normalizarTelefono('(3751) 456-789'), '3751456789');
  assert.equal(telefonoValido('3751 45-6789'), true);
});

test('rechaza un teléfono de 9 o de 11 dígitos', () => {
  assert.equal(telefonoValido('375145678'), false);
  assert.equal(telefonoValido('37514567890'), false);
  assert.equal(validar(datos('Martina Gómez', '375145678')).telefono, MENSAJES.telefonoInvalido);
  assert.equal(validar(datos('Martina Gómez', '37514567890')).telefono, MENSAJES.telefonoInvalido);
});

test('mismo nombre y teléfono: rechazado en el mismo evento y aceptado en otro', () => {
  const primera = inscribir([], taller, datos('Martina Gómez', '3751 456789'));
  assert.equal(primera.ok, true);

  // Mismo par, aunque cambien mayúsculas, tildes, espacios y el formato del teléfono.
  const repetida = inscribir(primera.lista, taller, datos('  martina   GOMEZ ', '3751-45-6789'));
  assert.equal(repetida.ok, false);
  assert.equal(repetida.motivo, 'duplicado');
  assert.equal(repetida.errores.nombre, MENSAJES.duplicado);

  const otroEvento = inscribir(primera.lista, charla, datos('Martina Gómez', '3751456789'));
  assert.equal(otroEvento.ok, true);
});

test('mismo teléfono con otro nombre: se acepta (por ejemplo, hermanos)', () => {
  const primera = inscribir([], taller, datos('Martina Gómez', '3751456789'));
  const hermano = inscribir(primera.lista, taller, datos('Tomás Gómez', '3751456789'));
  assert.equal(hermano.ok, true);
  assert.equal(hermano.lista.length, 2);
});

test('el cupo suma las inscripciones locales del evento', () => {
  const lista = [
    { eventoId: 'taller-radio', nombre: 'A B', telefono: '3751000001', fecha: 'x' },
    { eventoId: 'taller-radio', nombre: 'C D', telefono: '3751000002', fecha: 'y' },
    { eventoId: 'charla', nombre: 'E F', telefono: '3751000003', fecha: 'z' },
  ];
  assert.deepEqual(conInscripciones(taller, lista).cupo, { total: 20, anotados: 16 });
  assert.equal(lugaresLibres(taller, lista), 4);
  assert.equal(lugaresLibres({ id: 'libre', cupo: null }, lista), Infinity);
});

test('rechaza la inscripción cuando el cupo está completo', () => {
  const resultado = inscribir([], completo, datos('Martina Gómez', '3751456789'));
  assert.equal(resultado.ok, false);
  assert.equal(resultado.motivo, 'cupo');

  // También cuando se completa con las inscripciones locales.
  const casiLleno = { ...taller, cupo: { total: 15, anotados: 14 } };
  const ultima = inscribir([], casiLleno, datos('Martina Gómez', '3751456789'));
  assert.equal(ultima.ok, true);
  assert.equal(inscribir(ultima.lista, casiLleno, datos('Tomás Gómez', '3751456789')).motivo, 'cupo');
});

test('valida nombre con dos palabras, teléfono y consentimiento', () => {
  assert.deepEqual(validar({ nombre: '', telefono: '', consentimiento: false }), {
    nombre: MENSAJES.nombreVacio, telefono: MENSAJES.telefonoVacio, consentimiento: MENSAJES.consentimiento,
  });
  assert.equal(validar(datos('Martina', '3751456789')).nombre, MENSAJES.nombreIncompleto);
  assert.deepEqual(validar(datos('Martina Gómez', '3751456789')), {});
});

test('borra las inscripciones de eventos terminados o que ya no existen', () => {
  const lista = [
    { eventoId: 'taller-radio', nombre: 'A B', telefono: '3751000001', fecha: 'x' },
    { eventoId: 'charla', nombre: 'C D', telefono: '3751000002', fecha: 'y' },
    { eventoId: 'borrado', nombre: 'E F', telefono: '3751000003', fecha: 'z' },
  ];
  // 9 de diciembre a las 17:30: el taller (hasta las 17:00) ya terminó.
  const quedan = vigentes(lista, [taller, charla], { fecha: '2026-12-09', minutos: 17 * 60 + 30 });
  assert.deepEqual(quedan.map((i) => i.eventoId), ['charla']);
});

test('oculta parte del teléfono: "3751 ···789"', () => {
  assert.equal(ocultarTelefono('3751456789'), '3751 ···789');
});
