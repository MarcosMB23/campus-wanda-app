// Prepara el QR del cierre a partir de app/assets/img/qr-campuswanda.png, sin generar uno nuevo
// ni modificar el original:
// - lo decodifica e informa a qué dirección lleva;
// - lo recorta al código más 4 módulos de margen blanco por lado y lo guarda a 1 px por módulo
//   (cada módulo se toma del centro del módulo original), así en el video se agranda con
//   image-rendering: pixelated sin bordes borrosos;
// - vuelve a decodificar el resultado y comprueba que lleve a la misma dirección.
// Uso, desde video/:  node scripts/qr.mjs

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

const ORIGEN = fileURLToPath(new URL('../../app/assets/img/qr-campuswanda.png', import.meta.url));
const DESTINO = fileURLToPath(new URL('../public/marca/qr.png', import.meta.url));
const MARGEN = 4; // módulos de margen blanco

const leer = (png) => jsQR(new Uint8ClampedArray(png.data), png.width, png.height);

const original = PNG.sync.read(readFileSync(ORIGEN));
const lectura = leer(original);
if (!lectura) throw new Error('No se pudo decodificar el QR original.');
console.log(`QR original: ${original.width} × ${original.height} px, versión ${lectura.version}, lleva a: ${lectura.data}`);

// Límites del código: primer y último píxel oscuro.
const oscuro = (x, y) => original.data[(y * original.width + x) * 4] < 128;
let x1 = original.width, y1 = original.height, x2 = 0, y2 = 0;
for (let y = 0; y < original.height; y++) {
  for (let x = 0; x < original.width; x++) {
    if (oscuro(x, y)) { x1 = Math.min(x1, x); y1 = Math.min(y1, y); x2 = Math.max(x2, x); y2 = Math.max(y2, y); }
  }
}
const modulos = 17 + 4 * lectura.version; // versión 4 → 33
const paso = (x2 - x1 + 1) / modulos;
const lado = modulos + 2 * MARGEN;
const salida = new PNG({ width: lado, height: lado });
for (let fila = 0; fila < lado; fila++) {
  for (let col = 0; col < lado; col++) {
    const mx = col - MARGEN, my = fila - MARGEN;
    const negro = mx >= 0 && my >= 0 && mx < modulos && my < modulos
      && oscuro(Math.round(x1 + (mx + 0.5) * paso), Math.round(y1 + (my + 0.5) * paso));
    const i = (fila * lado + col) * 4;
    salida.data[i] = salida.data[i + 1] = salida.data[i + 2] = negro ? 0 : 255;
    salida.data[i + 3] = 255;
  }
}
mkdirSync(fileURLToPath(new URL('../public/marca/', import.meta.url)), { recursive: true });
writeFileSync(DESTINO, PNG.sync.write(salida));

// Se agranda ×10 solo para comprobar la lectura (jsQR necesita varios px por módulo).
const grande = new PNG({ width: lado * 10, height: lado * 10 });
for (let y = 0; y < lado * 10; y++) for (let x = 0; x < lado * 10; x++) {
  const o = (Math.floor(y / 10) * lado + Math.floor(x / 10)) * 4, d = (y * lado * 10 + x) * 4;
  grande.data[d] = salida.data[o]; grande.data[d + 1] = salida.data[o + 1]; grande.data[d + 2] = salida.data[o + 2]; grande.data[d + 3] = 255;
}
const comprobacion = leer(grande);
if (comprobacion?.data !== lectura.data) throw new Error(`El QR recortado no lleva a la misma dirección (${comprobacion?.data}).`);
console.log(`✓ QR recortado: ${modulos} módulos + ${MARGEN} de margen por lado = ${lado} × ${lado} px (1 px por módulo, ${paso.toFixed(2)} px por módulo en el original). Comprobado: ${comprobacion.data}`);
