// Inscripción a eventos (simulada para el MVP).
// Primera parte: funciones puras, sin DOM ni almacenamiento (se prueban en
// tests/inscripciones.test.js). Segunda parte: el guardado local en localStorage, lo único
// que hay que reemplazar cuando las inscripciones vayan al servidor.
//
// Reglas (CLAUDE.md): sin cuenta, nombre y apellido + teléfono. El par nombre + teléfono es
// único por evento, comparando el nombre sin mayúsculas, tildes ni espacios de más; un mismo
// teléfono puede anotar a varias personas. Los datos se borran después del evento.
//
// Inscripción: { eventoId, nombre, telefono (10 dígitos), fecha (ISO) }.

import { normalizar, parametro, sigueVigente } from './reloj.js';

// ---------- Funciones puras ----------

// "3751 45-6789" → "3751456789": sin espacios, guiones ni paréntesis.
export const normalizarTelefono = (telefono) => String(telefono ?? '').replace(/[\s\-()]/g, '');

export const telefonoValido = (telefono) => /^\d{10}$/.test(normalizarTelefono(telefono));

// Para comparar nombres: sin mayúsculas, tildes ni espacios de más.
export const normalizarNombre = (nombre) => normalizar(String(nombre ?? '')).trim().replace(/\s+/g, ' ');

const palabras = (nombre) => String(nombre ?? '').trim().split(/\s+/).filter(Boolean);
export const nombreValido = (nombre) => palabras(nombre).length >= 2;

export const MENSAJES = {
  nombreVacio: 'Escribí tu nombre y apellido.',
  nombreIncompleto: 'Escribí tu nombre y también tu apellido.',
  telefonoVacio: 'Escribí tu teléfono.',
  telefonoInvalido: 'Tiene que tener 10 números: código de área sin 0 y número sin 15.',
  consentimiento: 'Para anotarte tenés que aceptar el uso de estos datos.',
  duplicado: 'Ya hay una inscripción con este nombre y este teléfono en este evento.',
  cupo: 'Justo se completó el cupo de este evento.',
  sinGuardar: 'En este navegador no se pudo guardar la inscripción.',
};

// Errores de cada campo: { nombre?, telefono?, consentimiento? } (vacío si está todo bien).
export function validar({ nombre, telefono, consentimiento }) {
  const errores = {};
  if (!palabras(nombre).length) errores.nombre = MENSAJES.nombreVacio;
  else if (!nombreValido(nombre)) errores.nombre = MENSAJES.nombreIncompleto;
  if (!normalizarTelefono(telefono)) errores.telefono = MENSAJES.telefonoVacio;
  else if (!telefonoValido(telefono)) errores.telefono = MENSAJES.telefonoInvalido;
  if (!consentimiento) errores.consentimiento = MENSAJES.consentimiento;
  return errores;
}

export const inscripcionesDe = (lista, eventoId) => lista.filter((i) => i.eventoId === eventoId);

export const yaInscripto = (lista, eventoId, { nombre, telefono }) =>
  inscripcionesDe(lista, eventoId).some((i) =>
    normalizarNombre(i.nombre) === normalizarNombre(nombre)
    && normalizarTelefono(i.telefono) === normalizarTelefono(telefono));

// El evento con el cupo que se muestra: los anotados del JSON más las inscripciones locales.
export function conInscripciones(evento, lista) {
  if (!evento.cupo) return evento;
  const locales = inscripcionesDe(lista, evento.id).length;
  return { ...evento, cupo: { ...evento.cupo, anotados: evento.cupo.anotados + locales } };
}

// Lugares que quedan (Infinity si es de entrada libre).
export function lugaresLibres(evento, lista) {
  const { cupo } = conInscripciones(evento, lista);
  return cupo ? Math.max(0, cupo.total - cupo.anotados) : Infinity;
}

// Intenta anotar. Devuelve { ok: true, lista, inscripcion } o { ok: false, motivo, errores }.
//   motivo: "datos" (errores por campo), "duplicado" (error en nombre) o "cupo".
export function inscribir(lista, evento, datos, fecha = new Date().toISOString()) {
  const errores = validar(datos);
  if (Object.keys(errores).length) return { ok: false, motivo: 'datos', errores };
  if (yaInscripto(lista, evento.id, datos)) {
    return { ok: false, motivo: 'duplicado', errores: { nombre: MENSAJES.duplicado } };
  }
  if (lugaresLibres(evento, lista) <= 0) return { ok: false, motivo: 'cupo', errores: {} };
  const inscripcion = {
    eventoId: evento.id,
    nombre: palabras(datos.nombre).join(' '),
    telefono: normalizarTelefono(datos.telefono),
    fecha,
  };
  return { ok: true, lista: [...lista, inscripcion], inscripcion };
}

// La inscripción hecha desde este navegador para un evento (la última, si hay varias).
export const inscripcionPropia = (lista, eventoId) => inscripcionesDe(lista, eventoId).at(-1) ?? null;

export const cancelar = (lista, inscripcion) =>
  lista.filter((i) => !(i.eventoId === inscripcion.eventoId && i.fecha === inscripcion.fecha
    && i.telefono === inscripcion.telefono && i.nombre === inscripcion.nombre));

// Se quedan solo las de eventos que existen y no terminaron (misma regla que la pantalla
// principal: hasta "fin" o el final del día).
export function vigentes(lista, eventos, momento) {
  const porId = new Map(eventos.map((e) => [e.id, e]));
  return lista.filter((i) => porId.has(i.eventoId) && sigueVigente(porId.get(i.eventoId), momento));
}

// "3751456789" → "3751 ···789"
export const ocultarTelefono = (telefono) => {
  const t = normalizarTelefono(telefono);
  return `${t.slice(0, 4)} ···${t.slice(-3)}`;
};

// ---------- Guardado local (reemplazable por el servidor) ----------

const CLAVE = 'inscripciones';

// { lista, disponible }. Si el almacenamiento no está disponible, lista vacía.
// ?borrarInscripciones=1 (pruebas) vacía las inscripciones locales.
export function leerGuardadas() {
  try {
    if (parametro('borrarInscripciones') === '1') localStorage.removeItem(CLAVE);
    const lista = JSON.parse(localStorage.getItem(CLAVE)) ?? [];
    return { lista: Array.isArray(lista) ? lista : [], disponible: true };
  } catch {
    return { lista: [], disponible: false };
  }
}

// true si se pudo guardar.
export function guardar(lista) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
    return true;
  } catch {
    return false;
  }
}

// Lee y borra las de eventos ya terminados. Es lo que usan las pantallas.
export function leerVigentes(eventos, momento) {
  const { lista, disponible } = leerGuardadas();
  const quedan = vigentes(lista, eventos, momento);
  if (disponible && quedan.length !== lista.length) guardar(quedan);
  return { lista: quedan, disponible };
}
