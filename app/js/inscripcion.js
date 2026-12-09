// Inscripción a un evento: inscripcion.html?id=…  (simulada para el MVP: se guarda en este
// navegador). Formulario → confirmación en la misma página. Las reglas y el guardado están en
// inscripciones.js; esta vista solo muestra.
//
// Validación: al salir de cada campo y al enviar. Error: borde de 2 px y mensaje debajo,
// aria-invalid y aria-describedby; al enviar con errores, el foco va al primero.

import { ahora, cargarJSON } from './reloj.js';
import { fechaCompleta, fechaCorta, hora, lugarCorto, quedanLugares } from './novedades-datos.js';
import { ponerFoto } from './imagenes.js';
import { agendar, etiquetaAgendar } from './agendar.js';
import { activarVolver } from './eventos-comun.js';
import {
  MENSAJES, guardar, inscribir, leerVigentes, lugaresLibres, validar,
} from './inscripciones.js';

const vista = (nombre) => document.querySelector(`[data-vista="${nombre}"]`);
const campo = (raiz, nombre) => raiz.querySelector(`[data-campo="${nombre}"]`);
const CAMPOS = ['nombre', 'telefono', 'consentimiento'];

let evento;
let eventos;

const leerLista = () => leerVigentes(eventos, ahora());

// ---------- Resumen del evento (formulario y confirmación) ----------

function textoCupo(lista) {
  const libres = lugaresLibres(evento, lista);
  return libres === Infinity ? 'Entrada libre' : libres ? quedanLugares(libres) : 'Cupo completo';
}

function mostrarResumen(lista) {
  for (const lugar of document.querySelectorAll('[data-lugar="resumen"]')) {
    const resumen = document.getElementById('plantilla-resumen').content.firstElementChild.cloneNode(true);
    const img = resumen.querySelector('img');
    if (evento.imagen) ponerFoto(img, evento.imagen, { sizes: '56px', alt: '' });
    else img.remove();
    campo(resumen, 'titulo').textContent = evento.titulo;
    campo(resumen, 'dato').textContent = `${fechaCorta(evento.fecha)} · ${hora(evento.inicio)} · ${lugarCorto(evento.lugar)}`;
    campo(resumen, 'cupo').textContent = textoCupo(lista);
    lugar.replaceChildren(resumen);
  }
}

// ---------- Errores por campo ----------

function controlDe(nombre) {
  return document.getElementById(nombre);
}

function marcar(nombre, mensaje) {
  const control = controlDe(nombre);
  const error = document.getElementById(`${nombre}-error`);
  const ayuda = nombre === 'telefono' ? 'telefono-ayuda' : '';
  error.textContent = mensaje ?? '';
  error.hidden = !mensaje;
  if (mensaje) {
    control.setAttribute('aria-invalid', 'true');
    control.setAttribute('aria-describedby', [ayuda, error.id].filter(Boolean).join(' '));
  } else {
    control.removeAttribute('aria-invalid');
    if (ayuda) control.setAttribute('aria-describedby', ayuda);
    else control.removeAttribute('aria-describedby');
  }
}

const datosDelFormulario = () => ({
  nombre: controlDe('nombre').value,
  telefono: controlDe('telefono').value,
  consentimiento: controlDe('consentimiento').checked,
});

// Al salir de un campo se valida solo ese (si ya se escribió algo o ya tenía error).
function validarCampo(nombre) {
  const control = controlDe(nombre);
  const tocado = control.type === 'checkbox' ? true : control.value.trim() !== '' || control.hasAttribute('aria-invalid');
  if (!tocado) return;
  marcar(nombre, validar(datosDelFormulario())[nombre]);
}

// ---------- Vistas ----------

function mostrarAviso(texto) {
  const aviso = campo(document, 'aviso');
  campo(aviso, 'aviso-texto').textContent = texto;
  aviso.hidden = false;
  document.querySelector('.formulario').hidden = true;
}

function mostrarConfirmacion(lista) {
  mostrarResumen(lista);
  vista('formulario').hidden = true;
  campo(document, 'cuando').textContent =
    `Te esperamos el ${fechaCompleta(evento.fecha)} a las ${hora(evento.inicio)} en ${lugarCorto(evento.lugar)}.`;
  const boton = document.querySelector('[data-accion="agendar"]');
  boton.setAttribute('aria-label', etiquetaAgendar(evento.titulo));
  boton.addEventListener('click', () => agendar(evento));
  vista('confirmacion').hidden = false;
  document.getElementById('titulo-confirmacion').focus();
  window.scrollTo({ top: 0 });
}

function mostrarSinGuardar() {
  vista('formulario').hidden = true;
  vista('sin-guardar').hidden = false;
  campo(document, 'sin-guardar').focus();
}

// ---------- Envío ----------

function enviar(evento_) {
  evento_.preventDefault();
  // El cupo se vuelve a calcular con lo guardado ahora (otra pestaña pudo anotar a alguien).
  const { lista, disponible } = leerLista();
  const resultado = inscribir(lista, evento, datosDelFormulario());

  if (!resultado.ok) {
    if (resultado.motivo === 'cupo') {
      mostrarResumen(lista);
      mostrarAviso(MENSAJES.cupo);
      campo(document, 'aviso').querySelector('a').focus();
      return;
    }
    for (const nombre of CAMPOS) marcar(nombre, resultado.errores[nombre]);
    const primero = CAMPOS.find((nombre) => resultado.errores[nombre]);
    controlDe(primero)?.focus();
    return;
  }

  if (!disponible || !guardar(resultado.lista)) {
    mostrarSinGuardar();
    return;
  }
  mostrarConfirmacion(resultado.lista);
}

async function iniciar() {
  const id = new URLSearchParams(location.search).get('id');
  try {
    ({ eventos } = await cargarJSON('data/novedades.json'));
  } catch (error) {
    console.error('No se pudo cargar el evento:', error);
  }
  evento = eventos?.find((e) => e.id === id);
  if (!evento) {
    document.querySelector('.detalle-error').hidden = false;
    return;
  }

  const enlaceEvento = `evento.html?id=${encodeURIComponent(evento.id)}`;
  for (const enlace of document.querySelectorAll('[data-campo="volver-evento"]')) enlace.href = enlaceEvento;
  activarVolver(document.querySelector('.volver'), enlaceEvento);
  document.title = `Anotarme: ${evento.titulo} · ${document.title.split(' · ').pop()}`;

  const { lista } = leerLista();
  mostrarResumen(lista);
  if (!evento.cupo) mostrarAviso('Este evento es de entrada libre: no hace falta anotarse.');
  else if (lugaresLibres(evento, lista) <= 0) mostrarAviso('Cupo completo: ya no quedan lugares.');

  const formulario = document.querySelector('.formulario');
  formulario.addEventListener('submit', enviar);
  for (const nombre of CAMPOS) {
    const control = controlDe(nombre);
    control.addEventListener('blur', () => validarCampo(nombre));
    if (control.type === 'checkbox') control.addEventListener('change', () => validarCampo(nombre));
  }

  document.querySelector('main:not(.detalle-error)').hidden = false;
}

iniciar();
