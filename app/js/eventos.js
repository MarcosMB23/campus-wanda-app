// Pantalla principal de Eventos: chips Todo / Eventos / Noticias, franja de 14 días, evento
// destacado, "Esta semana", "Más adelante" y noticias. Lee data/novedades.json.
// Los filtros viven en un solo estado (eventos-filtros.js) y la pantalla se dibuja siempre a
// partir de él. Qué eventos y noticias se muestran sale de novedades-datos.js (lo mismo que el
// Inicio); la fecha y la hora simuladas (?hora=, ?dia=, ?fecha=), de reloj.js.
// ?ver=eventos | noticias elige el chip al entrar (los "Ver todos" del Inicio).

import { ahora, cadaMinuto, cargarJSON, formatoDiaYMes, parametro, sumarDias } from './reloj.js';
import {
  abreviaturaDia, estadoCupo, etiquetaDia, eventosVigentes, fechaCompleta, finDeSemana, hora,
  lugarCorto, noticiasPublicadas, publicacionRelativa,
} from './novedades-datos.js';
import { estadoInicial, elegirVista, quitarDia, tocarDia, visibles } from './eventos-filtros.js';
import { fondoFoto, ponerFoto } from './imagenes.js';
import { animarCupo, crearCupo, crearEtiqueta, hayMovimiento } from './eventos-comun.js';
import { conInscripciones, leerVigentes } from './inscripciones.js';

const DIAS_FRANJA = 14;
const NOTICIAS_EN_TODO = 3; // con el chip Todo; "Ver todas" muestra el resto

const clonar = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);
const campo = (elemento, nombre) => elemento.querySelector(`[data-campo="${nombre}"]`);
const bloque = (nombre) => document.querySelector(`[data-bloque="${nombre}"]`);
const lista = (nombre) => document.querySelector(`[data-lista="${nombre}"]`);
const vacio = (nombre) => document.querySelector(`[data-vacio="${nombre}"]`);
const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

// Todo lo que cambia la pantalla está acá.
const pantalla = {
  filtros: estadoInicial(parametro('ver')),
  datos: null,
  movimiento: false,
  cupoAnimado: false, // el llenado del cupo del destacado, una sola vez por carga
  dibujado: '', // lo último dibujado: cada minuto se redibuja solo si cambió
};

// ---------- Tarjetas ----------

const enlaceEvento = (e) => `evento.html?id=${encodeURIComponent(e.id)}`;
const enlaceNoticia = (n) => `noticia.html?id=${encodeURIComponent(n.id)}`;

function crearFilaEvento(evento) {
  const fila = clonar('plantilla-evento');
  fila.querySelector('a').href = enlaceEvento(evento);
  const [dia, mes] = formatoDiaYMes(evento.fecha).split(' ');
  campo(fila, 'dia').textContent = dia;
  campo(fila, 'mes').textContent = mes;
  const fecha = fila.querySelector('.bloque-fecha');
  if (evento.imagen) {
    fecha.classList.add('bloque-fecha--foto');
    fecha.style.backgroundImage = fondoFoto(evento.imagen);
  }
  campo(fila, 'titulo').textContent = evento.titulo;
  // La fecha completa va en el texto (el bloque de fecha es decorativo para los lectores).
  campo(fila, 'dato').append(
    Object.assign(document.createElement('span'), { className: 'visualmente-oculto', textContent: `${fechaCompleta(evento.fecha)}, ` }),
    `${abreviaturaDia(evento.fecha)} · ${hora(evento.inicio)} · ${lugarCorto(evento.lugar)}`,
  );
  const cupo = estadoCupo(evento);
  const etiqueta = campo(fila, 'estado');
  etiqueta.textContent = cupo.texto;
  etiqueta.classList.add(`etiqueta--${cupo.tipo}`);
  return fila;
}

function crearDestacado(evento, momento) {
  const tarjeta = clonar('plantilla-destacado');
  tarjeta.href = enlaceEvento(evento);
  const img = tarjeta.querySelector('img');
  if (evento.imagen) ponerFoto(img, evento.imagen, { sizes: 'min(100vw - 34px, 446px)', alt: evento.alt ?? '' });
  else img.remove();
  const cupo = estadoCupo(evento);
  const cuando = etiquetaDia(momento.fecha, evento.fecha);
  campo(tarjeta, 'etiquetas').append(
    crearEtiqueta(cuando, 'foto'),
    crearEtiqueta(cupo.tipo === 'pocos' ? 'Con inscripción' : cupo.texto, 'foto'),
  );
  campo(tarjeta, 'titulo').textContent = evento.titulo;
  campo(tarjeta, 'dato').textContent = `${cuando} · ${hora(evento.inicio)} · ${lugarCorto(evento.lugar)}`;
  const lugarCupo = campo(tarjeta, 'cupo');
  if (evento.cupo) lugarCupo.replaceWith(crearCupo(evento));
  else lugarCupo.remove();
  return tarjeta;
}

function crearFilaNoticia(noticia, momento) {
  const fila = clonar('plantilla-noticia');
  fila.querySelector('a').href = enlaceNoticia(noticia);
  const img = fila.querySelector('img');
  if (noticia.imagen) ponerFoto(img, noticia.imagen, { sizes: '64px', alt: noticia.alt ?? '' });
  else img.remove();
  campo(fila, 'titulo').textContent = noticia.titulo;
  campo(fila, 'dato').textContent = publicacionRelativa(momento.fecha, noticia.publicada);
  return fila;
}

// ---------- Franja de días ----------

const cantidad = (n) => (n === 0 ? 'sin eventos' : n === 1 ? '1 evento' : `${n} eventos`);

// Hoy y elegido son estados distintos: hoy lleva "Hoy" y borde (aria-current="date");
// el elegido, fondo oscuro (aria-pressed="true").
function crearDia(fecha, esHoy, n, elegido) {
  const boton = clonar('plantilla-dia');
  boton.dataset.fecha = fecha;
  campo(boton, 'nombre').textContent = esHoy ? 'Hoy' : abreviaturaDia(fecha);
  campo(boton, 'numero').textContent = Number(fecha.slice(8));
  boton.toggleAttribute('data-con-eventos', n > 0);
  if (esHoy) boton.setAttribute('aria-current', 'date');
  boton.setAttribute('aria-pressed', String(elegido));
  boton.setAttribute('aria-label', `${esHoy ? 'Hoy, ' : ''}${mayuscula(fechaCompleta(fecha))}, ${cantidad(n)}`);
  boton.addEventListener('click', () => {
    cambiar(tocarDia(pantalla.filtros, fecha));
    // La franja se dibujó de nuevo: el foco vuelve al mismo día.
    document.querySelector(`.dia[data-fecha="${fecha}"]`)?.focus({ preventScroll: true });
  });
  return boton;
}

// "el martes 8"
const elDia = (fecha) => `el ${fechaCompleta(fecha).split(' ').slice(0, 2).join(' ')}`;

// ---------- Dibujo ----------

function dibujar({ forzar = false } = {}) {
  const { filtros, datos } = pantalla;
  const momento = ahora();
  // El cupo suma las inscripciones hechas en este navegador (simuladas para el MVP).
  const { lista: inscripciones } = leerVigentes(datos.eventos, momento);
  const vigentes = eventosVigentes(datos.eventos, momento).map((e) => conInscripciones(e, inscripciones));
  const noticias = noticiasPublicadas(datos.noticias, momento);

  // Cada minuto se vuelve a calcular todo, pero el DOM se toca solo si algo cambió (así no
  // se pierde el foco ni la posición de la franja).
  const firma = JSON.stringify([filtros, momento.fecha, vigentes.map((e) => [e.id, e.cupo?.anotados]), noticias.map((n) => n.id)]);
  if (!forzar && firma === pantalla.dibujado) return;
  pantalla.dibujado = firma;

  const ver = visibles(filtros);

  // Chips
  for (const chip of document.querySelectorAll('.chip')) {
    chip.setAttribute('aria-pressed', String(chip.dataset.ver === filtros.vista));
  }

  // Franja de días
  const fechas = Array.from({ length: DIAS_FRANJA }, (_, i) => sumarDias(momento.fecha, i).fecha);
  bloque('dias').replaceChildren(...fechas.map((fecha, i) =>
    crearDia(fecha, i === 0, vigentes.filter((e) => e.fecha === fecha).length, filtros.dia === fecha)));
  bloque('dias').hidden = !ver.dias;

  // Eventos de un día (el destacado incluido)
  bloque('dia').hidden = !ver.eventosDelDia;
  if (ver.eventosDelDia) {
    const delDia = vigentes.filter((e) => e.fecha === filtros.dia);
    document.getElementById('titulo-dia').textContent = mayuscula(fechaCompleta(filtros.dia));
    lista('dia').replaceChildren(...delDia.map(crearFilaEvento));
    lista('dia').hidden = !delDia.length;
    vacio('dia').hidden = delDia.length > 0;
    campo(vacio('dia'), 'texto').textContent = `No hay eventos ${elDia(filtros.dia)}.`;
  }

  // Sin día: destacado (el marcado o el próximo con foto) y el resto agrupado por semana.
  const destacado = vigentes.find((e) => e.destacado) ?? vigentes.find((e) => e.imagen) ?? null;
  const resto = vigentes.filter((e) => e !== destacado);
  const limite = finDeSemana(momento.fecha);
  const semana = resto.filter((e) => e.fecha <= limite);
  const adelante = resto.filter((e) => e.fecha > limite);

  bloque('destacado').hidden = !ver.eventos || !destacado;
  bloque('destacado').replaceChildren(...(ver.eventos && destacado ? [crearDestacado(destacado, momento)] : []));
  const cupo = bloque('destacado').querySelector('.cupo');
  if (cupo && !pantalla.cupoAnimado) {
    pantalla.cupoAnimado = true;
    animarCupo(cupo, pantalla.movimiento);
  }
  bloque('semana').hidden = !ver.eventos || !semana.length;
  lista('semana').replaceChildren(...semana.map(crearFilaEvento));
  bloque('adelante').hidden = !ver.eventos || !adelante.length;
  lista('adelante').replaceChildren(...adelante.map(crearFilaEvento));
  vacio('eventos').hidden = !ver.eventos || vigentes.length > 0;

  // Noticias: tres con Todo; todas con el chip Noticias.
  bloque('noticias').hidden = !ver.noticias;
  const todas = filtros.vista === 'noticias';
  lista('noticias').replaceChildren(...(todas ? noticias : noticias.slice(0, NOTICIAS_EN_TODO)).map((n) => crearFilaNoticia(n, momento)));
  vacio('noticias').hidden = noticias.length > 0;
  document.querySelector('[data-ver-todas]').hidden = todas || noticias.length <= NOTICIAS_EN_TODO;
}

// Toda acción pasa por acá: nuevo estado, dirección y dibujo.
function cambiar(filtros) {
  const anterior = pantalla.filtros;
  pantalla.filtros = filtros;
  // La dirección refleja el chip, sin sumar entradas al historial de Volver.
  const url = new URL(location.href);
  if (filtros.vista === 'todo') url.searchParams.delete('ver');
  else url.searchParams.set('ver', filtros.vista);
  history.replaceState(null, '', url);
  dibujar({ forzar: true });
  if (filtros.dia !== anterior.dia) {
    document.querySelector('[data-campo="anuncio"]').textContent = filtros.dia
      ? `Eventos del ${fechaCompleta(filtros.dia)}`
      : 'Sin filtro de día';
  }
}

async function iniciar() {
  try {
    pantalla.datos = await cargarJSON('data/novedades.json');
  } catch (error) {
    console.error('No se pudieron cargar los eventos y noticias:', error);
    return;
  }
  pantalla.movimiento = await hayMovimiento();

  for (const chip of document.querySelectorAll('.chip')) {
    chip.addEventListener('click', () => cambiar(elegirVista(pantalla.filtros, chip.dataset.ver)));
  }
  document.querySelector('[data-ver-todas]').addEventListener('click', () => {
    cambiar(elegirVista(pantalla.filtros, 'noticias'));
    document.getElementById('titulo-noticias').scrollIntoView({ block: 'start' });
  });
  document.querySelector('[data-quitar-dia]').addEventListener('click', () => cambiar(quitarDia(pantalla.filtros)));

  cadaMinuto(() => dibujar());
  // Al volver con Atrás desde la caché (bfcache), el cupo puede haber cambiado.
  addEventListener('pageshow', (e) => { if (e.persisted) dibujar({ forzar: true }); });
}

iniciar();
