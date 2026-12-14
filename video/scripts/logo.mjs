// Extrae los trazados del isologotipo (app/assets/img/logo-campus-con-texto.svg) a
// src/datos/logo.ts, para dibujarlo en el video con los colores de la marca. No modifica el
// archivo original: sus colores (#45AAE1 y #1D1F41) se reemplazan en el video por Celeste
// Campus (#34A9E1) y Azul concentración (#212646).
//
// Además, con Edge (playwright-core), mide el isotipo para animarlo como el lettering de la app:
// - grosor: grosor real del trazo, 2 × área / perímetro de la forma rellena;
// - trazo: el trazado guía corrido al centro de la forma (el original va hasta 2,5 unidades
//   corrido en algunos tramos). Se mide el ancho a los dos lados de la normal cada 2 unidades,
//   se corrige el desvío donde hay una sola pasada (en cruces y puntas se interpola) y se suaviza.
// Uso, desde video/:  node scripts/logo.mjs

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const ORIGEN = fileURLToPath(new URL('../../app/assets/img/logo-campus-con-texto.svg', import.meta.url));
const DESTINO = fileURLToPath(new URL('../src/datos/logo.ts', import.meta.url));

const svg = await readFile(ORIGEN, 'utf8');
const viewBox = svg.match(/viewBox="([^"]+)"/)[1];
const grupoIso = svg.match(/<g id="logo-campus">([\s\S]*?)<\/g>/)[1];
const isotipo = grupoIso.match(/id="logo" d="([^"]+)"/)[1];
const guia = grupoIso.match(/id="Trazado" d="([^"]+)"/)[1];
const grupoTexto = svg.match(/<g id="Capa_1"[^>]*>([\s\S]*?)<\/g>\s*<\/g>/)[1];
const letras = [...grupoTexto.matchAll(/<path d="([^"]+)"/g)].map((m) => m[1]);

// Medición en el navegador: muestras del trazado guía con el ancho de la forma a cada lado.
const medir = (pagina, trazo) =>
  pagina.evaluate(({ isotipo, trazo }) => {
    const ns = 'http://www.w3.org/2000/svg';
    const nuevo = (d) => { const p = document.createElementNS(ns, 'path'); p.setAttribute('d', d); document.querySelector('svg').append(p); return p; };
    document.querySelector('svg').replaceChildren();
    const forma = nuevo(isotipo);
    const guia = nuevo(trazo);
    const ESC = 10;
    const b = forma.getBBox();
    const lienzo = document.createElement('canvas');
    lienzo.width = Math.ceil(b.width * ESC) + 4;
    lienzo.height = Math.ceil(b.height * ESC) + 4;
    const ctx = lienzo.getContext('2d');
    ctx.setTransform(ESC, 0, 0, ESC, -b.x * ESC + 2, -b.y * ESC + 2);
    const camino = new Path2D(isotipo);
    ctx.fill(camino);
    const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height).data;
    let pixeles = 0;
    for (let k = 3; k < datos.length; k += 4) pixeles += datos[k] / 255;
    const area = pixeles / (ESC * ESC);
    const perimetro = forma.getTotalLength();
    const dentro = (x, y) => ctx.isPointInPath(camino, (x - b.x) * ESC + 2, (y - b.y) * ESC + 2);

    const largo = guia.getTotalLength();
    const muestras = [];
    const pasos = Math.round(largo / 2);
    for (let i = 0; i <= pasos; i++) {
      const s = (largo * i) / pasos;
      const a = guia.getPointAtLength(Math.max(0, s - 0.5));
      const c = guia.getPointAtLength(Math.min(largo, s + 0.5));
      const q = guia.getPointAtLength(s);
      let nx = -(c.y - a.y), ny = c.x - a.x;
      const m = Math.hypot(nx, ny) || 1;
      nx /= m; ny /= m;
      const marchar = (signo) => { let k = 0; while (k < 60 && dentro(q.x + signo * nx * k, q.y + signo * ny * k)) k += 0.125; return k; };
      muestras.push({ x: q.x, y: q.y, nx, ny, adentro: dentro(q.x, q.y), izq: marchar(1), der: marchar(-1) });
    }
    return { grosor: (2 * area) / perimetro, muestras };
  }, { isotipo, trazo });

const navegador = await chromium.launch({ channel: 'msedge' });
const pagina = await navegador.newPage();
await pagina.setContent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + viewBox + '"></svg>');

const { grosor, muestras } = await medir(pagina, guia);
const unaPasada = (m) => m.izq + m.der >= 0.75 * grosor && m.izq + m.der <= 1.25 * grosor;

// Desvío respecto del centro: medido donde hay una sola pasada, interpolado en cruces y puntas.
const desvio = muestras.map((m) => (unaPasada(m) ? (m.izq - m.der) / 2 : null));
const medidos = desvio.map((d, i) => (d === null ? null : i)).filter((i) => i !== null);
for (let i = 0; i < desvio.length; i++) {
  if (desvio[i] !== null) continue;
  const antes = medidos.filter((j) => j < i).at(-1);
  const despues = medidos.find((j) => j > i);
  if (antes === undefined) desvio[i] = desvio[despues];
  else if (despues === undefined) desvio[i] = desvio[antes];
  else desvio[i] = desvio[antes] + ((desvio[despues] - desvio[antes]) * (i - antes)) / (despues - antes);
}
const VENTANA = 4;
const suave = desvio.map((_, i) => {
  const tramo = desvio.slice(Math.max(0, i - VENTANA), i + VENTANA + 1);
  return tramo.reduce((s, d) => s + d, 0) / tramo.length;
});
const puntos = muestras.map((m, i) => [m.x + m.nx * suave[i], m.y + m.ny * suave[i]]);

// Curva suave por los puntos (Catmull-Rom pasada a Bézier cúbicas), un punto cada 4 unidades.
const elegidos = puntos.filter((_, i) => i % 2 === 0 || i === puntos.length - 1);
const r = (n) => +n.toFixed(2);
let trazo = `M${r(elegidos[0][0])},${r(elegidos[0][1])}`;
for (let i = 0; i < elegidos.length - 1; i++) {
  const p0 = elegidos[Math.max(0, i - 1)], p1 = elegidos[i], p2 = elegidos[i + 1], p3 = elegidos[Math.min(elegidos.length - 1, i + 2)];
  const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
  const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  trazo += `C${r(c1[0])},${r(c1[1])},${r(c2[0])},${r(c2[1])},${r(p2[0])},${r(p2[1])}`;
}

// Verificación: el trazado nuevo queda adentro de la forma y centrado.
const control = await medir(pagina, trazo);
await navegador.close();
const afuera = control.muestras.filter((m) => !m.adentro).length;
const desvios = control.muestras.filter(unaPasada).map((m) => Math.abs(m.izq - m.der) / 2);
const desvioOriginal = muestras.filter(unaPasada).map((m) => Math.abs(m.izq - m.der) / 2);
if (afuera > 0) throw new Error(`El trazado centrado sale de la forma en ${afuera} muestras`);

const ts = `// Generado por scripts/logo.mjs a partir de app/assets/img/logo-campus-con-texto.svg. No editar a mano.

export const LOGO = {
  viewBox: ${JSON.stringify(viewBox)},
  // Isotipo (forma rellena).
  isotipo: ${JSON.stringify(isotipo)},
  // Trazado guía del isotipo, de la punta de arriba a la de abajo a la derecha (orden de
  // escritura), corrido al centro de la forma.
  trazo: ${JSON.stringify(trazo)},
  // Grosor real del trazo del isotipo: 2 × área / perímetro, en unidades del viewBox.
  grosor: ${r(grosor)},
  // Logotipo "Campus Estudiantil": una forma por letra o grupo, de izquierda a derecha.
  letras: ${JSON.stringify(letras, null, 2)},
} as const;
`;
await mkdir(fileURLToPath(new URL('../src/datos/', import.meta.url)), { recursive: true });
await writeFile(DESTINO, ts);
const max = (a) => Math.max(...a).toFixed(2);
console.log(`✓ logo: isotipo, trazo y ${letras.length} formas de letras (viewBox ${viewBox})`);
console.log(`  grosor ${r(grosor)} · desvío máximo del centro: original ${max(desvioOriginal)}, centrado ${max(desvios)} · muestras afuera: ${afuera}`);
