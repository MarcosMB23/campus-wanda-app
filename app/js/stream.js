// Pantalla Stream: pestañas Ahora, Programación y Destacados, y la ventana de transmisión,
// imagen y clip. Lee data/stream.json. El estado en vivo lo da en-vivo.js (respeta ?vivo=);
// la fecha y la hora simuladas, reloj.js; las ventanas, dialogo.js.

import {
  ABREVIATURAS_DIA, aMinutos, ahora, cadaMinuto, cargarJSON, diasEntre, formatoDiaYMes,
  formatoHora, minutoFinal, porFechaYHora, sigueVigente,
} from './reloj.js';
import { estaEnVivo } from './en-vivo.js';
import { crearDialogo } from './dialogo.js';

const PESTANAS = ['ahora', 'programacion', 'destacados'];
const EN_RESUMEN = 3; // transmisiones en la lista de la pestaña Ahora

const clonar = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);
const campo = (elemento, nombre) => elemento.querySelector(`[data-campo="${nombre}"]`);
const abreviatura = (fecha) => ABREVIATURAS_DIA[new Date(`${fecha}T12:00:00Z`).getUTCDay()];
const delStream = (fecha) => `Stream del ${formatoDiaYMes(fecha)}`;

// ---------- Pestañas internas ----------

function activarPestanas() {
  const pestanas = PESTANAS.map((nombre) => document.getElementById(`pestana-${nombre}`));

  function seleccionar(nombre, { enfocar = false } = {}) {
    for (const pestana of pestanas) {
      const activa = pestana.dataset.panel === nombre;
      pestana.setAttribute('aria-selected', String(activa));
      pestana.tabIndex = activa ? 0 : -1;
      document.getElementById(`panel-${pestana.dataset.panel}`).hidden = !activa;
      if (activa && enfocar) pestana.focus({ preventScroll: true });
    }
  }

  // Cambiar de pestaña actualiza la dirección sin sumar entradas al historial de Volver.
  const elegir = (nombre, enfocar) => {
    seleccionar(nombre, { enfocar });
    history.replaceState(null, '', `#${nombre}`);
  };

  const desdeDireccion = () => {
    const nombre = location.hash.slice(1);
    return PESTANAS.includes(nombre) ? nombre : 'ahora';
  };

  for (const pestana of pestanas) pestana.addEventListener('click', () => elegir(pestana.dataset.panel, false));

  // Flechas, Inicio y Fin: mueven el foco y activan la pestaña.
  document.querySelector('[role="tablist"]').addEventListener('keydown', (evento) => {
    const actual = pestanas.indexOf(document.activeElement);
    const destino = { ArrowRight: actual + 1, ArrowLeft: actual - 1, Home: 0, End: pestanas.length - 1 }[evento.key];
    if (actual === -1 || destino === undefined) return;
    evento.preventDefault();
    elegir(PESTANAS[(destino + pestanas.length) % pestanas.length], true);
  });

  // "Ver todo" es un enlace a #programacion: cambia la dirección y acá se elige la pestaña.
  window.addEventListener('hashchange', () => {
    seleccionar(desdeDireccion(), { enfocar: true });
    window.scrollTo({ top: 0 });
  });

  seleccionar(desdeDireccion());
}

// ---------- Programación ----------

// Transmisión de hoy que lleva "EN VIVO AHORA": la que está en su horario o, si ninguna,
// la más cercana a la hora actual. Ninguna si no hay transmisión en vivo.
function transmisionEnVivo(programacion, enVivo, { fecha, minutos }) {
  if (!enVivo) return null;
  const distancia = (t) => Math.max(aMinutos(t.inicio) - minutos, minutos - minutoFinal(t), 0);
  const deHoy = programacion.filter((t) => t.fecha === fecha);
  return deHoy.sort((a, b) => distancia(a) - distancia(b))[0] ?? null;
}

// "La próxima es hoy a las 18:00" / "mañana a las…" / "el sáb 12 dic a las 16:00".
function textoProxima(programacion, momento) {
  const proxima = programacion
    .filter((t) => diasEntre(momento.fecha, t.fecha) > 0 || (t.fecha === momento.fecha && aMinutos(t.inicio) > momento.minutos))
    .sort(porFechaYHora)[0];
  if (!proxima) return 'Por ahora no hay transmisiones programadas.';
  const dias = diasEntre(momento.fecha, proxima.fecha);
  const cuando = dias === 0 ? 'hoy' : dias === 1 ? 'mañana'
    : `el ${abreviatura(proxima.fecha).toLowerCase()} ${formatoDiaYMes(proxima.fecha)}`;
  return `La próxima es ${cuando} a las ${formatoHora(aMinutos(proxima.inicio))}`;
}

// Archivo .ics armado en el navegador. La hora de Argentina es UTC−3 todo el año.
function descargarIcs(transmision) {
  const utc = (fecha, minutos) => {
    const [a, m, d] = fecha.split('-').map(Number);
    return new Date(Date.UTC(a, m - 1, d, 3, minutos)).toISOString().replace(/[-:]|\.\d{3}/g, '');
  };
  const inicio = aMinutos(transmision.inicio);
  const fin = transmision.fin ? aMinutos(transmision.fin) : inicio + 60; // sin fin: 1 hora
  const escapar = (texto = '') => texto.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');
  const lineas = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Campus Estudiantil Wanda//Stream//ES', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${transmision.id}-${transmision.fecha}@campus-wanda`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART:${utc(transmision.fecha, inicio)}`,
    `DTEND:${utc(transmision.fecha, fin)}`,
    `SUMMARY:${escapar(transmision.titulo)}`,
    `LOCATION:${escapar(transmision.lugar)}`,
    `DESCRIPTION:${escapar(transmision.descripcion)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ];
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([lineas.join('\r\n')], { type: 'text/calendar;charset=utf-8' }));
  enlace.download = `${transmision.id}.ics`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

function llenarFecha(elemento, transmision, { esHoy, enVivo }) {
  const [dia, mes] = formatoDiaYMes(transmision.fecha).split(' ');
  const caja = elemento.querySelector('.fecha');
  caja.querySelector('.fecha__dia').textContent = esHoy ? 'Hoy' : dia;
  caja.querySelector('.fecha__mes').textContent = esHoy ? '' : mes;
  caja.classList.toggle('fecha--hoy', esHoy);
  caja.classList.toggle('fecha--en-vivo', enVivo);
  elemento.querySelector('.agendar').setAttribute('aria-label', `Agendar ${transmision.titulo}`);
  elemento.querySelector('.agendar').addEventListener('click', () => descargarIcs(transmision));
}

const cuando = (transmision, esHoy) => {
  const hora = formatoHora(aMinutos(transmision.inicio));
  return esHoy ? hora : `${abreviatura(transmision.fecha)} · ${hora}`;
};

function crearFila(transmision, momento) {
  const fila = clonar('plantilla-fila');
  const esHoy = transmision.fecha === momento.fecha;
  llenarFecha(fila, transmision, { esHoy, enVivo: false });
  campo(fila, 'titulo').textContent = transmision.titulo;
  campo(fila, 'cuando').textContent = cuando(transmision, esHoy);
  return fila;
}

function crearTransmision(transmision, momento, enVivo) {
  const tarjeta = clonar('plantilla-transmision');
  const esHoy = transmision.fecha === momento.fecha;
  llenarFecha(tarjeta, transmision, { esHoy, enVivo });
  tarjeta.querySelector('.en-vivo').hidden = !enVivo;
  campo(tarjeta, 'titulo').textContent = transmision.titulo;
  campo(tarjeta, 'descripcion').textContent = transmision.descripcion ?? '';
  campo(tarjeta, 'cuando').textContent = cuando(transmision, esHoy);
  campo(tarjeta, 'lugar').textContent = transmision.lugar ?? '';
  return tarjeta;
}

// Redibuja solo si cambió algo, para no perder el foco de un botón "Agendar".
let firmaAnterior = '';
function mostrarProgramacion(stream, enVivo, momento) {
  const vivo = transmisionEnVivo(stream.programacion, enVivo, momento);
  const visibles = stream.programacion.filter((t) => t === vivo || sigueVigente(t, momento)).sort(porFechaYHora);
  const firma = JSON.stringify([momento.fecha, vivo?.id, visibles.map((t) => t.id)]);
  if (firma === firmaAnterior) return;
  firmaAnterior = firma;

  const deHoy = visibles.filter((t) => t.fecha === momento.fecha);
  const proximas = visibles.filter((t) => t.fecha !== momento.fecha);
  const lista = (nombre) => document.querySelector(`[data-lista="${nombre}"]`);

  lista('resumen').replaceChildren(...visibles.filter((t) => t !== vivo).slice(0, EN_RESUMEN).map((t) => crearFila(t, momento)));
  lista('resumen').hidden = !lista('resumen').children.length;
  lista('hoy').replaceChildren(...deHoy.map((t) => crearTransmision(t, momento, t === vivo)));
  lista('proximas').replaceChildren(...proximas.map((t) => crearTransmision(t, momento, false)));
  document.querySelector('[data-grupo="hoy"]').hidden = !deHoy.length;
  document.querySelector('[data-grupo="proximas"]').hidden = !proximas.length;
  campo(document, 'sin-programacion').hidden = visibles.length > 0;
  campo(document, 'proxima').textContent = textoProxima(stream.programacion, momento);
}

// ---------- Ventana: transmisión, imagen y clip ----------

const visor = document.querySelector('.visor');
const cuerpoVisor = visor.querySelector('.visor__cuerpo');
// Al cerrar se borra el contenido: el <iframe> desaparece y el audio se corta.
const dialogo = crearDialogo(visor, { alCerrar: () => cuerpoVisor.replaceChildren() });

function crearReproductor(src, titulo) {
  const iframe = document.createElement('iframe');
  iframe.src = src;
  iframe.title = titulo;
  iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  iframe.allowFullscreen = true;
  return iframe;
}

const embed = (id) => `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;

function abrirVisor(contenido, origen) {
  cuerpoVisor.replaceChildren(contenido);
  dialogo.abrir(origen);
}

function llenarTransmision(contenido, transmision) {
  campo(contenido, 'titulo').textContent = transmision.titulo;
  campo(contenido, 'desde').textContent = `Desde las ${formatoHora(aMinutos(transmision.desde))}`;
  campo(contenido, 'etiquetas').replaceChildren(...transmision.etiquetas.map((texto) => {
    const etiqueta = document.createElement('li');
    etiqueta.className = 't-etiqueta';
    etiqueta.textContent = texto;
    return etiqueta;
  }));
}

// Sin video, en el lugar del reproductor va un aviso y "Ver en YouTube" lleva al canal.
function avisoSinVideo(texto) {
  const aviso = document.createElement('p');
  aviso.className = 'reproductor__aviso t-parrafo';
  aviso.textContent = texto;
  return aviso;
}

function abrirTransmision(transmision, canalUrl, origen) {
  const contenido = clonar('plantilla-visor-transmision');
  const { videoId } = transmision;
  llenarTransmision(contenido, transmision);
  campo(contenido, 'reproductor').append(videoId
    ? crearReproductor(embed(videoId), `Transmisión en vivo: ${transmision.titulo}`)
    : avisoSinVideo('La transmisión se ve en el canal de YouTube.'));
  campo(contenido, 'youtube').href = videoId ? `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}` : canalUrl;
  abrirVisor(contenido, origen);
}

function abrirDestacado(destacado, canalUrl, origen) {
  if (destacado.tipo === 'imagen') {
    const contenido = clonar('plantilla-visor-imagen');
    contenido.querySelector('img').src = destacado.imagen;
    contenido.querySelector('img').alt = destacado.alt ?? '';
    campo(contenido, 'titulo').textContent = destacado.titulo;
    campo(contenido, 'fecha').textContent = delStream(destacado.fecha);
    abrirVisor(contenido, origen);
    return;
  }
  // Clip: misma regla que la transmisión cuando no hay youtubeId.
  const contenido = clonar('plantilla-visor-clip');
  campo(contenido, 'titulo').textContent = destacado.titulo;
  campo(contenido, 'origen').textContent = `Del stream: ${destacado.stream} · ${formatoDiaYMes(destacado.fecha)}`;
  campo(contenido, 'descripcion').textContent = destacado.descripcion ?? '';
  campo(contenido, 'reproductor').append(destacado.youtubeId
    ? crearReproductor(embed(destacado.youtubeId), `Clip: ${destacado.titulo}`)
    : avisoSinVideo('El clip se ve en el canal de YouTube.'));
  campo(contenido, 'youtube').href = destacado.youtubeId
    ? `https://www.youtube.com/shorts/${encodeURIComponent(destacado.youtubeId)}`
    : canalUrl;
  abrirVisor(contenido, origen);
}

// ---------- Destacados ----------

function crearDestacado(destacado, { alto, conFecha, canalUrl }) {
  const tarjeta = clonar('plantilla-destacado');
  tarjeta.classList.add(`destacado--${destacado.tipo}`);
  const miniatura = tarjeta.querySelector('.destacado__miniatura');
  miniatura.style.setProperty('--alto', `${alto}px`);
  if (destacado.tipo === 'imagen') miniatura.style.backgroundImage = `url("${destacado.imagen}")`;
  campo(tarjeta, 'tipo').textContent = destacado.tipo === 'clip' ? 'Clip' : 'Imagen';
  campo(tarjeta, 'titulo').textContent = destacado.titulo;
  campo(tarjeta, 'fecha').textContent = conFecha ? delStream(destacado.fecha) : '';
  campo(tarjeta, 'fecha').hidden = !conFecha;
  const boton = tarjeta.querySelector('button');
  boton.addEventListener('click', () => abrirDestacado(destacado, canalUrl, boton));
  return tarjeta;
}

function mostrarDestacados(stream) {
  const { destacados, canalUrl } = stream;
  // Carrusel de la pestaña Ahora: título y fecha.
  document.querySelector('[data-lista="carrusel"]').replaceChildren(...destacados.map((d) =>
    crearDestacado(d, { alto: d.tipo === 'clip' ? 220 : 150, conFecha: true, canalUrl })));

  // Grilla de dos columnas, como en Figma: el primero alto y el resto bajos; cada uno va
  // a la columna más corta.
  const columnas = ['columna-a', 'columna-b'].map((nombre) => ({ lista: document.querySelector(`[data-lista="${nombre}"]`), alto: 0 }));
  destacados.forEach((d, i) => {
    const alto = i === 0 ? 280 : 158;
    const columna = columnas[0].alto <= columnas[1].alto ? columnas[0] : columnas[1];
    columna.lista.append(crearDestacado(d, { alto, conFecha: false, canalUrl }));
    columna.alto += alto;
  });
}

// ---------- Ahora: tarjeta de la transmisión ----------

function mostrarAhora(stream, enVivo) {
  for (const enlace of document.querySelectorAll('[data-canal]')) enlace.href = stream.canalUrl;
  document.querySelector('.vivo').hidden = !enVivo;
  document.querySelector('.sin-vivo').hidden = enVivo;
  if (!enVivo) return;

  const { transmision } = stream;
  const tarjeta = document.querySelector('.vivo');
  tarjeta.querySelector('.vivo__foto').src = transmision.imagen;
  llenarTransmision(tarjeta, transmision);
  // "Ver en vivo" abre siempre la ventana, haya o no videoId.
  const boton = tarjeta.querySelector('.vivo__ver');
  boton.addEventListener('click', () => abrirTransmision(transmision, stream.canalUrl, boton));
}

// ---------- Inicio ----------

async function iniciar() {
  activarPestanas();
  let stream, enVivo;
  try {
    [stream, enVivo] = await Promise.all([cargarJSON('data/stream.json'), estaEnVivo()]);
  } catch (error) {
    console.error('No se pudo cargar el stream:', error);
    return;
  }
  mostrarAhora(stream, enVivo);
  mostrarDestacados(stream);
  cadaMinuto(() => mostrarProgramacion(stream, enVivo, ahora()));
}

iniciar();
