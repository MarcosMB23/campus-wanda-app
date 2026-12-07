// Estado "en vivo" de la pestaña Stream de la barra. Se carga en todas las pantallas.
// Lee data/stream.json. Pruebas:
//   ?vivo=1 / ?vivo=0     fuerza el estado (tiene prioridad sobre el JSON).
//   ?animar=siempre       repite la animación sin límite e ignora prefers-reduced-motion.
// Con "modoDemo": true en el JSON, la barra recibe data-demo="true": animación continua
// en todas las pantallas, sin tener en cuenta prefers-reduced-motion (para presentaciones).

import { cargarJSON, parametro } from './reloj.js';

// Exportada para stream.html, así la pantalla y la barra usan la misma lectura.
export async function estaEnVivo() {
  const forzado = parametro('vivo');
  if (forzado === '1') return true;
  if (forzado === '0') return false;
  try {
    return (await cargarJSON('data/stream.json')).enVivo === true;
  } catch (error) {
    console.error('No se pudo cargar el estado del stream:', error);
    return false;
  }
}

async function modoDemo() {
  try {
    return (await cargarJSON('data/stream.json')).modoDemo === true;
  } catch {
    return false; // el error ya lo informa estaEnVivo()
  }
}

async function iniciar() {
  const nav = document.querySelector('.nav');
  const pestana = nav?.querySelector('.nav__pestana--stream');
  if (!pestana) return;

  const [enVivo, demo] = await Promise.all([estaEnVivo(), modoDemo()]);
  nav.dataset.enVivo = String(enVivo);
  if (parametro('animar') === 'siempre') nav.dataset.animar = 'siempre';
  if (demo) nav.dataset.demo = 'true';

  // La etiqueta visible cambia; el nombre accesible la incluye ("en vivo") y agrega contexto.
  pestana.querySelector('.nav__texto').textContent = enVivo ? 'En vivo' : 'Stream';
  if (enVivo) pestana.setAttribute('aria-label', 'Stream, en vivo ahora');
  else pestana.removeAttribute('aria-label');
}

iniciar();
