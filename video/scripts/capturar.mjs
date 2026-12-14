// Capturas de la app real (carpeta ../app) para el video, con Playwright.
// Uso, desde video/:  node scripts/capturar.mjs
//
// - Sirve ../app con un servidor estático local (no modifica nada de app/).
// - La única diferencia con la app: data/config.json se responde con modoDemo false, para que
//   las animaciones queden en su estado final y no se capturen a mitad de camino.
// - Celular de 360 × 672 px con escala 3 (con las barras de estado y del navegador del video, da la proporción 0,467 de la pantalla de los mockups; las imágenes salen de 1080 × 2016).
// - Estado fijo con los parámetros de reloj.js: miércoles 9 de diciembre de 2026 a las 12:30;
//   el Stream, el lunes 7 a las 15:30 con ?vivo=1.
// - Las capturas quedan en public/capturas/.

import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const APP = fileURLToPath(new URL('../../app/', import.meta.url));
const SALIDA = fileURLToPath(new URL('../public/capturas/', import.meta.url));
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.ico': 'image/x-icon',
};

const servidor = createServer(async (pedido, respuesta) => {
  const ruta = decodeURIComponent(new URL(pedido.url, 'http://x').pathname);
  const archivo = normalize(join(APP, ruta === '/' ? 'index.html' : ruta));
  if (!archivo.startsWith(normalize(APP))) return respuesta.writeHead(403).end();
  try {
    let cuerpo = await readFile(archivo);
    if (ruta === '/data/config.json') {
      cuerpo = JSON.stringify({ ...JSON.parse(cuerpo), modoDemo: false });
    }
    respuesta.writeHead(200, { 'Content-Type': TIPOS[extname(archivo)] ?? 'application/octet-stream' }).end(cuerpo);
  } catch {
    respuesta.writeHead(404).end();
  }
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const BASE = `http://127.0.0.1:${servidor.address().port}/`;

const MIERCOLES = 'fecha=2026-12-09&hora=12:30';
const STREAM = 'fecha=2026-12-07&hora=15:30&vivo=1';

await mkdir(SALIDA, { recursive: true });
const navegador = await chromium.launch({ channel: 'msedge' });
const contexto = await navegador.newContext({
  viewport: { width: 360, height: 672 },
  deviceScaleFactor: 3,
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'reduce',
  locale: 'es-AR',
});
const pagina = await contexto.newPage();
pagina.on('pageerror', (error) => console.error('ERROR en la página:', error.message));

async function ir(ruta) {
  await pagina.goto(BASE + ruta, { waitUntil: 'networkidle' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.waitForTimeout(600);
}

async function capturar(nombre) {
  await pagina.waitForTimeout(400);
  await pagina.screenshot({ path: join(SALIDA, `${nombre}.png`) });
  console.log('✓', nombre);
}

// Fuente de marca: avisa si Rustica (Adobe Fonts) no cargó.
async function revisarFuentes() {
  const fuentes = await pagina.evaluate(() => ({
    rustica: document.fonts.check('700 22px rustica'),
    inter: document.fonts.check('400 16px Inter'),
  }));
  console.log('fuentes:', fuentes);
}

// ---------- Inicio ----------
await ir(`index.html?${MIERCOLES}&borrarInscripciones=1`);
await revisarFuentes();
await capturar('inicio');
await pagina.click('.estado__cabecera');
await capturar('inicio-estado-abierto');

// ---------- Colectivos ----------
await ir(`colectivos.html?${MIERCOLES}`);
await capturar('colectivos');
await pagina.click('.linea__cabecera');
await pagina.waitForTimeout(300);
await capturar('colectivos-abierta');

// ---------- Buffet ----------
await ir(`buffet.html?${MIERCOLES}`);
await capturar('buffet');
const agregar = async (texto, veces) => {
  const fila = pagina.locator('.producto, .resumen__tarjeta').filter({ hasText: texto }).first();
  await fila.locator('[data-accion="agregar"]').click();
  for (let i = 1; i < veces; i++) await fila.locator('[data-accion="sumar"]').click();
};
await agregar('Milanesa con puré', 1);
await agregar('Gaseosa 500 ml', 2);
await pagina.evaluate(() => document.querySelector('.carta').scrollIntoView({ block: 'start' }));
await pagina.evaluate(() => window.scrollBy(0, -16));
await capturar('buffet-pedido');
await pagina.click('.pedido__pedir');
await capturar('buffet-ticket');

// ---------- Eventos e inscripción ----------
await ir(`eventos.html?${MIERCOLES}`);
await capturar('eventos');
await ir(`evento.html?id=taller-radio&${MIERCOLES}`);
await capturar('evento');
await ir(`inscripcion.html?id=taller-radio&${MIERCOLES}`);
await pagina.fill('#nombre', 'Sol Benítez');
await pagina.fill('#telefono', '3751 456789');
await pagina.check('#consentimiento');
await pagina.locator('#nombre').blur();
await capturar('inscripcion-formulario');
await pagina.click('.formulario button[type="submit"]');
await pagina.waitForTimeout(300);
await pagina.evaluate(() => window.scrollTo(0, 0));
await capturar('inscripcion-confirmada');
await ir(`evento.html?id=taller-radio&${MIERCOLES}`);
await pagina.evaluate(() => document.querySelector('[data-campo="cupo"]').scrollIntoView({ block: 'start' }));
await pagina.evaluate(() => window.scrollBy(0, -16));
await capturar('evento-anotado');

// ---------- Stream ----------
await ir(`stream.html?${STREAM}`);
await capturar('stream');
await ir(`stream.html?${STREAM}#destacados`);
await capturar('stream-destacados');

await navegador.close();
servidor.close();
