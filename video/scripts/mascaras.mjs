// Máscaras de recorte de la pantalla para los mockups (public/mockups/).
// Las "· mascara.png" originales tienen las esquinas en punta y el vidrio del cuerpo está
// redondeado: con ellas, las esquinas de la captura asoman por fuera del bisel. Este script genera,
// sin tocar los originales, public/mockups/recorte/<ángulo>.png: el vidrio oscuro del cuerpo (la
// zona conectada con el centro de la pantalla), achicado unos píxeles para dejar un borde negro
// fino y suavizado. La captura sigue ocupando el cuadrilátero de las esquinas; el vidrio le
// redondea las puntas. (Cruzarlo con la máscara original deja las esquinas achaflanadas.)
// Uso, desde video/:  node scripts/mascaras.mjs

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { PNG } from 'pngjs';

const CARPETA = fileURLToPath(new URL('../public/mockups/', import.meta.url));
const ANGULOS = ['135-0-m25', '215-20-0', '200-15-15', '185-40-35', '140-0-0'];
const BORDE = 10; // px del PNG de 2160 entre la pantalla y el bisel
const SUAVIZADO = 2; // radio del desenfoque del borde, en px
const TOLERANCIA = 40; // cuánto más claro que el centro puede ser el vidrio (185-40-35 es gris, con degradé)

const leer = async (archivo) => PNG.sync.read(await readFile(CARPETA + archivo));

await mkdir(CARPETA + 'recorte', { recursive: true });
for (const angulo of ANGULOS) {
  const cuerpo = await leer(`${angulo} · cuerpo.png`);
  const mascara = await leer(`${angulo} · mascara.png`);
  const { width: an, height: al } = cuerpo;
  const n = an * al;

  // Color del vidrio: el del centro de la máscara.
  let sx = 0, sy = 0, c = 0;
  for (let i = 0; i < n; i++) if (mascara.data[i * 4 + 3] > 128) { sx += i % an; sy += Math.floor(i / an); c++; }
  const centro = (Math.round(sy / c) * an + Math.round(sx / c)) * 4;
  const vidrio = Math.max(cuerpo.data[centro], cuerpo.data[centro + 1], cuerpo.data[centro + 2]);

  // Adentro: del color del vidrio y conectado con el centro de la pantalla (relleno por inundación).
  const oscuro = (i) => {
    const p = i * 4;
    return cuerpo.data[p + 3] > 200 && Math.max(cuerpo.data[p], cuerpo.data[p + 1], cuerpo.data[p + 2]) <= vidrio + TOLERANCIA;
  };
  let adentro = new Uint8Array(n);
  const pila = [centro / 4];
  adentro[centro / 4] = 1;
  while (pila.length) {
    const i = pila.pop();
    const x = i % an;
    for (const j of [x > 0 ? i - 1 : -1, x < an - 1 ? i + 1 : -1, i - an, i + an]) {
      if (j >= 0 && j < n && !adentro[j] && oscuro(j)) {
        adentro[j] = 1;
        pila.push(j);
      }
    }
  }

  // Erosión con un disco de radio BORDE (no en cruz: esa achaflana las esquinas). Deja un borde
  // negro fino alrededor de la pantalla, del mismo ancho en las curvas.
  const disco = [];
  for (let dy = -BORDE; dy <= BORDE; dy++)
    for (let dx = -BORDE; dx <= BORDE; dx++) if (dx * dx + dy * dy <= BORDE * BORDE) disco.push(dy * an + dx);
  const sigue = adentro.slice();
  for (let y = 1; y < al - 1; y++)
    for (let x = 1; x < an - 1; x++) {
      const i = y * an + x;
      // Borde: adentro, con algún vecino afuera. Se borra el disco alrededor.
      if (adentro[i] && !(adentro[i - 1] && adentro[i + 1] && adentro[i - an] && adentro[i + an]))
        for (const d of disco) {
          const j = i + d;
          if (j >= 0 && j < n) sigue[j] = 0;
        }
    }
  adentro = sigue;

  // Suavizado del borde (desenfoque de caja, por filas y por columnas).
  const r = SUAVIZADO, lado = 2 * r + 1;
  const filas = new Float32Array(n);
  for (let y = 0; y < al; y++) {
    let s = 0;
    for (let x = -r; x <= r; x++) s += adentro[y * an + Math.min(an - 1, Math.max(0, x))];
    for (let x = 0; x < an; x++) {
      filas[y * an + x] = s / lado;
      s += adentro[y * an + Math.min(an - 1, x + r + 1)] - adentro[y * an + Math.max(0, x - r)];
    }
  }
  const salida = new PNG({ width: an, height: al });
  for (let x = 0; x < an; x++) {
    let s = 0;
    for (let y = -r; y <= r; y++) s += filas[Math.min(al - 1, Math.max(0, y)) * an + x];
    for (let y = 0; y < al; y++) {
      const p = (y * an + x) * 4;
      salida.data[p] = salida.data[p + 1] = salida.data[p + 2] = 255;
      salida.data[p + 3] = Math.round((s / lado) * 255);
      s += filas[Math.min(al - 1, y + r + 1) * an + x] - filas[Math.max(0, y - r) * an + x];
    }
  }
  await writeFile(`${CARPETA}recorte/${angulo}.png`, PNG.sync.write(salida));
  console.log(`✓ ${angulo}: vidrio ${vidrio}`);
}
