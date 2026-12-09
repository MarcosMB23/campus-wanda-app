// Pruebas de app/js/novedades-datos.js. Correr con: node --test

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { personasPintadas } from '../app/js/novedades-datos.js';

// [inscriptos, cupo, personas pintadas de 15]
const casos = [
  [0, 20, 0], // nadie anotado: vacía
  [1, 40, 1], // 0,375 redondea a 0, pero con alguien anotado se pinta al menos 1
  [14, 20, 11], // 10,5 → 11
  [15, 20, 11], // 11,25 → 11
  [19, 20, 14], // 14,25 → 14
  [20, 20, 15], // completo: llena
  [39, 40, 14], // 14,6 redondea a 15, pero si queda un lugar no se ve llena
  [40, 40, 15], // completo: llena
];

for (const [inscriptos, cupo, pintadas] of casos) {
  test(`cupo ${inscriptos}/${cupo}: ${pintadas} de 15 personas pintadas`, () => {
    assert.equal(personasPintadas(inscriptos, cupo), pintadas);
  });
}

test('con más inscriptos que cupo, la fila queda llena', () => {
  assert.equal(personasPintadas(22, 20), 15);
});
