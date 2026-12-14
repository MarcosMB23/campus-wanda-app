// Recorridos reales de la app (carpeta ../app) para el video, grabados con Playwright.
// Uso, desde video/:  node scripts/grabar.mjs [inicio|colectivos|buffet|eventos|stream]
//
// - Sirve ../app con un servidor estático local (no modifica nada de app/). Única diferencia:
//   data/config.json se responde con modoDemo false (animaciones como en producción).
// - Celular de 360 × 672 px con escala 3 (con las barras de estado y del navegador del video, da la proporción 0,467 de la pantalla de los mockups), con movimiento (sin prefers-reduced-motion), para que
//   se vean las animaciones de la app: barras, acordeón, lettering, cupo y transiciones.
// - Al tocar la barra de navegación se pierden los parámetros de la URL, así que la hora se fija
//   con el reloj de Playwright: miércoles 9 de diciembre de 2026, 12:30 (Stream: lunes 7, 15:30).
//   La app calcula igual que con ?fecha= y ?hora=.
// - Graba cuadros a resolución completa (1080 × 2016) con el screencast del navegador y los une
//   en public/recorridos/<nombre>.mp4 a 30 cuadros por segundo con el ffmpeg de Remotion.
// - Guarda en src/datos/marcas.json, para cada recorrido, cuándo pasa cada cosa y dónde está
//   cada elemento (en px de la app), para que los señalamientos y los zooms apunten bien.

import { createServer } from 'node:http';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const APP = fileURLToPath(new URL('../../app/', import.meta.url));
const RAIZ = fileURLToPath(new URL('../', import.meta.url));
const SALIDA = join(RAIZ, 'public', 'recorridos');
const MARCAS = join(RAIZ, 'src', 'datos', 'marcas.json');
const FFMPEG = join(RAIZ, 'node_modules', '@remotion', `compositor-${process.platform}-${process.arch}${process.platform === 'win32' ? '-msvc' : ''}`,
  process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg');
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
    if (ruta === '/data/config.json') cuerpo = JSON.stringify({ ...JSON.parse(cuerpo), modoDemo: false });
    respuesta.writeHead(200, { 'Content-Type': TIPOS[extname(archivo)] ?? 'application/octet-stream' }).end(cuerpo);
  } catch {
    respuesta.writeHead(404).end();
  }
});
await new Promise((listo) => servidor.listen(0, '127.0.0.1', listo));
const BASE = `http://127.0.0.1:${servidor.address().port}/`;

const MIERCOLES = new Date('2026-12-09T12:30:00-03:00');
const LUNES_STREAM = new Date('2026-12-07T15:30:00-03:00');
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Grabación ----------

async function grabar(nombre, hora, pasos) {
  const navegador = await chromium.launch({ channel: 'msedge', headless: false, args: ['--window-position=-3000,0', '--force-device-scale-factor=3'] });
  const contexto = await navegador.newContext({
    viewport: { width: 360, height: 672 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'no-preference',
    locale: 'es-AR',
    timezoneId: 'America/Argentina/Buenos_Aires',
  });
  await contexto.clock.setFixedTime(hora);
  const pagina = await contexto.newPage();
  pagina.on('pageerror', (e) => console.error(`[${nombre}] error en la página:`, e.message));

  const carpeta = join(SALIDA, `${nombre}-cuadros`);
  await rm(carpeta, { recursive: true, force: true });
  await mkdir(carpeta, { recursive: true });

  const cdp = await contexto.newCDPSession(pagina);
  const cuadros = []; // { archivo, t }
  let inicio = null;
  cdp.on('Page.screencastFrame', async ({ data, metadata, sessionId }) => {
    const t = metadata.timestamp;
    inicio ??= t;
    const archivo = join(carpeta, `${String(cuadros.length).padStart(5, '0')}.jpg`);
    cuadros.push({ archivo, t: t - inicio });
    await writeFile(archivo, Buffer.from(data, 'base64'));
    await cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });

  // Marca: momento (s desde el primer cuadro) y caja del elemento en px de la app.
  const marcas = {};
  const reloj = () => (inicio === null ? 0 : Date.now() / 1000 - relojInicio);
  let relojInicio = 0;
  const marcar = async (clave, selector) => {
    const caja = selector ? await pagina.locator(selector).first().boundingBox() : null;
    marcas[clave] = { t: Number(reloj().toFixed(3)), ...(caja && { x: caja.x, y: caja.y, w: caja.width, h: caja.height }) };
  };

  const herramientas = { pagina, espera, marcar, BASE };
  await pasos.antes?.(herramientas);
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1080, maxHeight: 2016, everyNthFrame: 1 });
  while (inicio === null) await espera(20);
  relojInicio = Date.now() / 1000;
  await pasos.grabar(herramientas);
  await espera(400);
  await cdp.send('Page.stopScreencast');
  await espera(200);
  const duracion = cuadros.at(-1).t + 0.4;
  await navegador.close();

  // Cuadros con su duración real → MP4 de 30 cuadros por segundo.
  const lista = cuadros.map((c, i) => {
    const hasta = i + 1 < cuadros.length ? cuadros[i + 1].t : duracion;
    return `file '${c.archivo.replaceAll('\\', '/')}'\nduration ${(hasta - c.t).toFixed(4)}`;
  });
  lista.push(`file '${cuadros.at(-1).archivo.replaceAll('\\', '/')}'`);
  const archivoLista = join(carpeta, 'lista.txt');
  await writeFile(archivoLista, lista.join('\n'));
  const mp4 = join(SALIDA, `${nombre}.mp4`);
  // El ffmpeg que trae Remotion, llamado directo. Es una versión reducida: sin el filtro fps,
  // así que la frecuencia y el formato de color van con -r y -pix_fmt.
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', archivoLista,
    '-r', '30', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', mp4], { stdio: 'inherit' });
  await rm(carpeta, { recursive: true, force: true });

  console.log(`✓ ${nombre}: ${cuadros.length} cuadros, ${duracion.toFixed(2)} s`);
  return { duracion: Number(duracion.toFixed(3)), marcas };
}

// ---------- Recorridos ----------

const tocar = async (pagina, selector) => pagina.locator(selector).first().tap();
const scrollSuave = (pagina, y) => pagina.evaluate((y) => window.scrollTo({ top: y, behavior: 'smooth' }), y);

const RECORRIDOS = {
  inicio: {
    hora: MIERCOLES,
    antes: async ({ pagina, BASE }) => {
      await pagina.goto(`${BASE}index.html?fecha=2026-12-09&hora=12:30&borrarInscripciones=1`, { waitUntil: 'networkidle' });
      await pagina.goto('about:blank');
    },
    grabar: async ({ pagina, espera, marcar, BASE }) => {
      await pagina.goto(`${BASE}index.html`, { waitUntil: 'networkidle' });
      await espera(1600); // se llenan las barras
      await marcar('tarjeta', '.estado');
      await marcar('accesos', '.accesos');
      await tocar(pagina, '.estado__cabecera');
      await espera(500);
      await marcar('tarjetaAbierta', '.estado');
      await espera(1700);
    },
  },
  colectivos: {
    hora: MIERCOLES,
    antes: async ({ pagina, BASE }) => pagina.goto(`${BASE}index.html`, { waitUntil: 'networkidle' }),
    grabar: async ({ pagina, espera, marcar }) => {
      await espera(500);
      await tocar(pagina, '.nav__pestana--colectivos');
      await pagina.waitForURL('**/colectivos.html');
      await espera(1100);
      await marcar('linea', '.linea');
      await marcar('pildora', '.linea .pildora');
      await tocar(pagina, '.linea__cabecera');
      await espera(700);
      await marcar('horarios', '.linea__horarios');
      await espera(1800);
    },
  },
  buffet: {
    hora: MIERCOLES,
    antes: async ({ pagina, BASE }) => pagina.goto(`${BASE}index.html`, { waitUntil: 'networkidle' }),
    grabar: async ({ pagina, espera, marcar }) => {
      await espera(400);
      await tocar(pagina, '.nav__pestana--buffet');
      await pagina.waitForURL('**/buffet.html');
      await marcar('nav', '.nav');
      await espera(4100); // se dibuja el lettering
      await marcar('menu', '.resumen__tarjeta[data-tarjeta="menu"]');
      await tocar(pagina, '.resumen__tarjeta[data-tarjeta="menu"] [data-accion="agregar"]');
      await espera(700);
      await scrollSuave(pagina, 330);
      await espera(900);
      const gaseosa = pagina.locator('.producto').filter({ hasText: 'Gaseosa 500 ml' }).first();
      await gaseosa.locator('[data-accion="agregar"]').tap();
      await espera(450);
      await gaseosa.locator('[data-accion="sumar"]').tap();
      await espera(600);
      await marcar('carta', '.carta');
      await marcar('barra', '.pedido__barra');
      await espera(700);
      await tocar(pagina, '.pedido__pedir');
      await espera(500);
      await marcar('whatsapp', '.ticket .ticket__boton.boton-whatsapp');
      await espera(1800);
    },
  },
  eventos: {
    hora: MIERCOLES,
    antes: async ({ pagina, BASE }) => pagina.goto(`${BASE}index.html?borrarInscripciones=1`, { waitUntil: 'networkidle' }),
    grabar: async ({ pagina, espera, marcar }) => {
      await espera(400);
      await tocar(pagina, '.nav__pestana--eventos');
      await pagina.waitForURL('**/eventos.html');
      await espera(1100);
      await marcar('dias', '[data-bloque="dias"]');
      await tocar(pagina, '.dia[aria-current="date"]');
      await espera(1200);
      await tocar(pagina, '[data-lista="dia"] a');
      await pagina.waitForURL('**/evento.html**');
      await espera(500);
      await scrollSuave(pagina, 300);
      await espera(700);
      await marcar('cupo', '.detalle__cupo');
      await espera(1300); // el cupo se llena persona por persona
      await scrollSuave(pagina, 2000);
      await espera(800);
      await tocar(pagina, '[data-accion="anotarme"]');
      await pagina.waitForURL('**/inscripcion.html**');
      await espera(900);
      await marcar('formulario', '.formulario__campos');
      await pagina.locator('#nombre').tap();
      await pagina.keyboard.type('Sol Benítez', { delay: 70 });
      await pagina.locator('#telefono').tap();
      await pagina.keyboard.type('3751 456789', { delay: 70 });
      await espera(300);
      await pagina.locator('#consentimiento').tap();
      await espera(500);
      await tocar(pagina, '.formulario button[type="submit"]');
      await espera(500);
      await marcar('confirmacion', '#titulo-confirmacion');
      await espera(2200);
    },
  },
  stream: {
    hora: LUNES_STREAM,
    antes: async ({ pagina, BASE }) => pagina.goto(`${BASE}index.html?vivo=1`, { waitUntil: 'networkidle' }),
    grabar: async ({ pagina, espera, marcar }) => {
      await espera(500);
      await marcar('pestanaStream', '.nav__pestana--stream');
      await tocar(pagina, '.nav__pestana--stream');
      await pagina.waitForURL('**/stream.html');
      await espera(4000); // se dibuja el lettering
      await marcar('vivo', '.vivo');
      await espera(800);
      await tocar(pagina, '#pestana-destacados');
      await espera(1400);
      await marcar('grilla', '[data-lista="grilla"]');
      await espera(1600);
    },
  },
};

// ---------- Principal ----------

await mkdir(SALIDA, { recursive: true });
await mkdir(join(RAIZ, 'src', 'datos'), { recursive: true });
const elegidos = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(RECORRIDOS);
const datos = existsSync(MARCAS) ? JSON.parse(await readFile(MARCAS, 'utf8')) : {};
for (const nombre of elegidos) {
  const { hora, ...pasos } = RECORRIDOS[nombre];
  datos[nombre] = await grabar(nombre, hora, pasos);
  await writeFile(MARCAS, JSON.stringify(datos, null, 2));
}
servidor.close();
