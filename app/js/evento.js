// Detalle de un evento: evento.html?id=…  Lee data/novedades.json y las inscripciones hechas
// desde este navegador (inscripciones.js, simuladas para el MVP). Botones según el caso:
//   ya anotado acá: tarjeta "Ya te anotaste", "Agendar" (principal) y "Cancelar inscripción";
//   con lugares: "Anotarme" (principal, lleva a inscripcion.html) y "Agendar" (secundario);
//   cupo completo: solo el aviso "Cupo completo: ya no quedan lugares.";
//   entrada libre: aviso "No hace falta anotarse" y "Agendar" como botón principal.
// El cupo suma las inscripciones locales.

import { ahora, cargarJSON } from './reloj.js';
import { estadoCupo, etiquetaDia, fechaCorta, horario } from './novedades-datos.js';
import { ponerFoto } from './imagenes.js';
import { agendar, etiquetaAgendar } from './agendar.js';
import { crearDialogo } from './dialogo.js';
import { activarVolver, animarCupo, crearCupo, crearEtiqueta, hayMovimiento } from './eventos-comun.js';
import { cancelar, conInscripciones, guardar, inscripcionPropia, leerVigentes, ocultarTelefono } from './inscripciones.js';

const campo = (nombre) => document.querySelector(`.detalle [data-campo="${nombre}"]`);
const accion = (nombre) => document.querySelector(`[data-accion="${nombre}"]`);

function mostrarError() {
  document.querySelector('.detalle-error').hidden = false;
  document.title = `Evento no encontrado · ${document.title.split(' · ').pop()}`;
}

let base; // el evento del JSON
let eventos;
let conMovimiento = false;
let cupoAnimado = false;

// Cupo, inscripción propia y botones: se vuelve a dibujar al cancelar.
function mostrarSegunInscripcion() {
  const { lista } = leerVigentes(eventos, ahora());
  const evento = conInscripciones(base, lista);
  const cupo = estadoCupo(evento);
  const propia = inscripcionPropia(lista, base.id);

  // Etiquetas
  campo('etiquetas').replaceChildren(
    crearEtiqueta(etiquetaDia(ahora().fecha, evento.fecha)),
    crearEtiqueta(cupo.tipo === 'pocos' ? 'Con inscripción' : cupo.texto),
  );

  // Cupo con personas
  const caja = campo('cupo');
  caja.hidden = !evento.cupo;
  if (evento.cupo) {
    const cupoEl = crearCupo(evento, { rol: 't-titulo-tarjeta', sufijo: ' anotados' });
    caja.replaceChildren(cupoEl);
    animarCupo(cupoEl, conMovimiento && !cupoAnimado);
    cupoAnimado = true;
  }

  // Inscripción propia
  campo('anotado').hidden = !propia;
  if (propia) campo('anotado-dato').textContent = `${propia.nombre} · ${ocultarTelefono(propia.telefono)}`;

  // Aviso y botones
  const aviso = campo('aviso');
  const anotarme = accion('anotarme');
  const botonAgendar = accion('agendar');
  const botonCancelar = accion('cancelar');
  aviso.hidden = true;
  anotarme.hidden = true;
  botonCancelar.hidden = !propia;
  botonAgendar.hidden = false;
  botonAgendar.classList.remove('boton--oscuro');

  if (propia || cupo.tipo === 'libre') {
    botonAgendar.classList.add('boton--oscuro');
    if (!propia) {
      aviso.textContent = 'No hace falta anotarse: vení directamente.';
      aviso.hidden = false;
    }
  } else if (cupo.tipo === 'completo') {
    aviso.textContent = 'Cupo completo: ya no quedan lugares.';
    aviso.hidden = false;
    botonAgendar.hidden = true;
  } else {
    anotarme.href = `inscripcion.html?id=${encodeURIComponent(base.id)}`;
    anotarme.hidden = false;
  }
  return propia;
}

function activarCancelar() {
  const dialogo = document.querySelector('.confirmar');
  document.getElementById('titulo-cancelar').textContent = `¿Cancelar tu inscripción a ${base.titulo}?`;
  const ventana = crearDialogo(dialogo, { focoSiNoHayOrigen: () => accion('agendar') });
  accion('cancelar').addEventListener('click', (e) => ventana.abrir(e.currentTarget));
  accion('si-cancelar').addEventListener('click', () => {
    const { lista } = leerVigentes(eventos, ahora());
    const propia = inscripcionPropia(lista, base.id);
    if (propia) guardar(cancelar(lista, propia));
    ventana.cerrar();
    mostrarSegunInscripcion();
    // El botón "Cancelar" ya no está: el foco va al primero de las acciones.
    document.querySelector('.acciones .boton:not([hidden])')?.focus();
  });
}

async function iniciar() {
  const id = new URLSearchParams(location.search).get('id');
  try {
    ({ eventos } = await cargarJSON('data/novedades.json'));
  } catch (error) {
    console.error('No se pudo cargar el evento:', error);
    mostrarError();
    return;
  }
  base = eventos.find((e) => e.id === id);
  if (!base) {
    mostrarError();
    return;
  }

  document.title = `${base.titulo} · ${document.title.split(' · ').pop()}`;
  const foto = campo('foto');
  if (base.imagen) ponerFoto(foto, base.imagen, { sizes: 'min(100vw - 32px, 448px)', alt: base.alt ?? '' });
  else foto.remove();
  activarVolver(document.querySelector('.volver'));

  campo('titulo').textContent = base.titulo;
  campo('fecha').textContent = fechaCorta(base.fecha);
  campo('horario').textContent = horario(base);
  campo('lugar').textContent = base.lugar ?? '';
  campo('organiza').textContent = base.organiza ?? '';
  campo('descripcion').textContent = base.descripcion ?? '';

  conMovimiento = await hayMovimiento();
  mostrarSegunInscripcion();

  const botonAgendar = accion('agendar');
  botonAgendar.setAttribute('aria-label', etiquetaAgendar(base.titulo));
  botonAgendar.addEventListener('click', () => agendar(base));
  activarCancelar();
  // Al volver con Atrás desde la caché (bfcache), por ejemplo después de anotarse.
  addEventListener('pageshow', (e) => { if (e.persisted) mostrarSegunInscripcion(); });

  document.querySelector('.detalle').hidden = false;
}

iniciar();
