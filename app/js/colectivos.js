// Pantalla Colectivos: una tarjeta por línea con el próximo colectivo y un acordeón con los
// siguientes horarios. Lee data/colectivos.json (el mismo de la tarjeta del Inicio).
// Horarios en horario.js; hora, ?hora=, ?dia=, ?fecha= y formatos en reloj.js.
//
// Acordeón: toda la cabecera es un <button> con aria-expanded y aria-controls. Una sola
// tarjeta abierta a la vez. Al abrir, la página se desplaza para que la cabecera quede arriba.
// Los tiempos se recalculan cada minuto sin anunciarse (no hay regiones aria-live).

import { ahora, cadaMinuto, cargarJSON, formatoHora, formatoRestante } from './reloj.js';
import { estadoLinea } from './horario.js';

// Orden fijo de las tarjetas: no se reordenan por horario.
const ORDEN = ['Pto. Wanda', 'Libertad', 'Esperanza'];
const MARGEN_SUPERIOR = 16; // px entre el borde de la pantalla y la tarjeta abierta

const clonar = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);
const campo = (elemento, nombre) => elemento.querySelector(`[data-campo="${nombre}"]`);
const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);
const posicion = (linea) => {
  const i = ORDEN.indexOf(linea.nombre);
  return i === -1 ? ORDEN.length : i;
};

// ---------- Acordeón ----------

const movimientoReducido = matchMedia('(prefers-reduced-motion: reduce)');

function cerrar(tarjeta) {
  delete tarjeta.dataset.abierta;
  tarjeta.querySelector('.linea__cabecera').setAttribute('aria-expanded', 'false');
}

function abrir(tarjeta, tarjetas) {
  // La que estaba abierta se cierra. Si está arriba, su alto se descuenta para calcular
  // dónde queda esta cuando terminen las animaciones. La posición se lee antes de cerrar:
  // sin animación, el cierre cambia el diseño en el acto.
  const topAntes = tarjeta.getBoundingClientRect().top + window.scrollY;
  let seCierraArriba = 0;
  for (const otra of tarjetas) {
    if (otra === tarjeta || otra.dataset.abierta === undefined) continue;
    if (otra.compareDocumentPosition(tarjeta) & Node.DOCUMENT_POSITION_FOLLOWING) {
      seCierraArriba += otra.querySelector('.linea__desplegable').getBoundingClientRect().height;
    }
    cerrar(otra);
  }

  tarjeta.dataset.abierta = '';
  tarjeta.querySelector('.linea__cabecera').setAttribute('aria-expanded', 'true');

  // La primera tarjeta ya está debajo del título: se vuelve al principio para que el título
  // siga a la vista. Las demás suben hasta arriba de la pantalla.
  const destino = Math.max(0, tarjeta === tarjetas[0]
    ? 0
    : topAntes - seCierraArriba - MARGEN_SUPERIOR);

  // Si la página no alcanza para subir la tarjeta hasta arriba, se agrega al final el espacio
  // que falta (--relleno-extra, en colectivos.css). Primero el que falta ahora: el
  // desplazamiento suave no pasa del alto que tiene la página al empezar. Cuando termina la
  // animación, se deja solo el necesario.
  ajustarRelleno(destino);
  window.scrollTo({ top: destino, behavior: movimientoReducido.matches ? 'auto' : 'smooth' });
  const desplegable = tarjeta.querySelector('.linea__desplegable');
  if (movimientoReducido.matches) return;
  desplegable.addEventListener('transitionend', function alTerminar(evento) {
    if (evento.propertyName !== 'grid-template-rows') return;
    desplegable.removeEventListener('transitionend', alTerminar);
    ajustarRelleno(destino);
  });
}

function ajustarRelleno(destino) {
  const main = document.querySelector('main');
  const actual = parseFloat(main.style.getPropertyValue('--relleno-extra')) || 0;
  const sinExtra = document.documentElement.scrollHeight - actual;
  const extra = Math.max(0, Math.ceil(destino + window.innerHeight - sinExtra));
  main.style.setProperty('--relleno-extra', `${extra}px`);
}

// ---------- Contenido ----------

function crearHorario(hora, falta) {
  const fila = clonar('plantilla-horario');
  campo(fila, 'hora').textContent = hora;
  campo(fila, 'falta').textContent = falta;
  return fila;
}

function mostrarLinea(tarjeta, linea, momento) {
  const { futuras, proximoDia } = estadoLinea(linea, momento);
  const horarios = tarjeta.querySelector('.linea__horarios');
  const sinServicio = futuras.length === 0;
  tarjeta.classList.toggle('linea--sin-servicio', sinServicio);

  if (!sinServicio) {
    const [proxima, ...siguientes] = futuras;
    campo(tarjeta, 'rotulo').textContent = 'Próximo colectivo';
    campo(tarjeta, 'hora').textContent = formatoHora(proxima);
    campo(tarjeta, 'falta').textContent = formatoRestante(proxima - momento.minutos);
    campo(tarjeta, 'aviso').textContent = siguientes.length ? '' : 'Es el último del día';
    // Siguientes horarios, sin repetir el próximo. El último dice "Último del día".
    campo(tarjeta, 'subtitulo').textContent = 'Siguientes horarios';
    horarios.replaceChildren(...siguientes.map((minutos, i) => {
      const falta = formatoRestante(minutos - momento.minutos);
      return crearHorario(formatoHora(minutos), i === siguientes.length - 1 ? `Último del día · ${falta}` : falta);
    }));
    campo(tarjeta, 'vacio').textContent = siguientes.length ? '' : 'No hay más horarios hoy.';
    return;
  }

  // Hoy no pasa más: el próximo día de servicio, en gris y sin píldora ni tiempo restante.
  campo(tarjeta, 'rotulo').textContent = 'Hoy no pasa más';
  campo(tarjeta, 'falta').textContent = '';
  campo(tarjeta, 'aviso').textContent = '';
  if (!proximoDia) {
    campo(tarjeta, 'hora').textContent = '';
    campo(tarjeta, 'subtitulo').textContent = '';
    horarios.replaceChildren();
    campo(tarjeta, 'vacio').textContent = 'Sin horarios cargados para los próximos días.';
    return;
  }
  const cuando = mayuscula(proximoDia.cuando);
  campo(tarjeta, 'hora').textContent = `${cuando} ${formatoHora(proximoDia.pasadas[0])}`;
  campo(tarjeta, 'subtitulo').textContent = cuando;
  horarios.replaceChildren(...proximoDia.pasadas.map((minutos) => crearHorario(formatoHora(minutos), '')));
  campo(tarjeta, 'vacio').textContent = '';
}

function crearTarjeta(linea, indice) {
  const tarjeta = clonar('plantilla-linea');
  const id = `horarios-linea-${indice + 1}`;
  campo(tarjeta, 'nombre').textContent = `Línea ${linea.nombre}`;
  campo(tarjeta, 'destino').textContent = `Hacia ${linea.destino}`;
  tarjeta.querySelector('.linea__desplegable').id = id;
  tarjeta.querySelector('.linea__cabecera').setAttribute('aria-controls', id);
  return tarjeta;
}

async function iniciar() {
  const contenedor = document.querySelector('.lineas');
  try {
    const { lineas } = await cargarJSON('data/colectivos.json');
    const ordenadas = [...lineas].sort((a, b) => posicion(a) - posicion(b));
    const tarjetas = ordenadas.map(crearTarjeta);
    contenedor.replaceChildren(...tarjetas);

    tarjetas.forEach((tarjeta) => {
      tarjeta.querySelector('.linea__cabecera').addEventListener('click', () => {
        if (tarjeta.dataset.abierta !== undefined) cerrar(tarjeta);
        else abrir(tarjeta, tarjetas);
      });
    });

    cadaMinuto(() => {
      const momento = ahora();
      ordenadas.forEach((linea, i) => mostrarLinea(tarjetas[i], linea, momento));
    });
  } catch (error) {
    console.error('No se pudieron cargar los horarios de colectivos:', error);
  }
}

iniciar();
