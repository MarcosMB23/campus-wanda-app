// Pantalla del Buffet: tarjetas de resumen, filtros, buscador y carta.
// Lee data/buffet.json y data/campus.json (el buffet sigue el horario del campus).
// El pedido está en pedido.js; los horarios, en horario.js; la hora simulada, en reloj.js.

import { ahora, cadaMinuto, cargarJSON, formatoDiaYMes, normalizar } from './reloj.js';
import { estadoBuffet } from './horario.js';
import { MAXIMO, crearPedido, formatoPrecio } from './pedido.js';

const CATEGORIAS = [
  { id: 'menu-del-dia', nombre: 'Menú del día' },
  { id: 'bebidas', nombre: 'Bebidas' },
  { id: 'comidas', nombre: 'Comidas' },
];

const clonar = (id) => document.getElementById(id).content.firstElementChild.cloneNode(true);
const campo = (elemento, nombre) => elemento.querySelector(`[data-campo="${nombre}"]`);

// ---------- Control de cantidad ----------

// Botón "+" (o "Agregar") que se convierte en "−, cantidad, +" cuando el producto está en el pedido.
function crearControl(producto, pedido, texto = '') {
  const elemento = clonar('plantilla-control');
  const [agregar, quitar, sumar] = ['agregar', 'quitar', 'sumar']
    .map((accion) => elemento.querySelector(`[data-accion="${accion}"]`));

  agregar.setAttribute('aria-label', `Agregar ${producto.nombre}`);
  quitar.setAttribute('aria-label', `Quitar uno: ${producto.nombre}`);
  sumar.setAttribute('aria-label', `Agregar uno: ${producto.nombre}`);
  if (texto) {
    agregar.classList.add('control__agregar--texto', 't-etiqueta');
    agregar.append(texto);
  }

  elemento.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton || boton.getAttribute('aria-disabled') === 'true') return;
    pedido.cambiar(producto.id, boton === quitar ? -1 : 1);
    if (boton.offsetParent) return;
    // El botón tocado se ocultó: el foco pasa al que lo reemplaza.
    const siguiente = boton === quitar ? agregar : sumar;
    (siguiente.disabled ? document.getElementById('titulo-carta') : siguiente).focus({ preventScroll: true });
  });

  function actualizar(abierto) {
    const cantidad = pedido.cantidad(producto.id);
    agregar.hidden = cantidad > 0;
    agregar.disabled = !abierto;
    elemento.querySelector('.control__cantidad').hidden = cantidad === 0;
    elemento.querySelector('.control__numero').textContent = cantidad;
    sumar.disabled = !abierto;
    // aria-disabled y no disabled: al llegar al máximo no se pierde el foco.
    sumar.setAttribute('aria-disabled', String(cantidad >= MAXIMO));
  }

  return { elemento, actualizar };
}

// ---------- Carta ----------

function crearProducto(producto, control) {
  const fila = clonar('plantilla-producto');
  const descripcion = producto.disponible ? producto.descripcion : 'Sin stock hoy';
  campo(fila, 'nombre').textContent = producto.nombre;
  campo(fila, 'descripcion').textContent = descripcion;
  campo(fila, 'descripcion').hidden = !descripcion;
  campo(fila, 'precio').textContent = formatoPrecio(producto.precio);
  fila.classList.toggle('producto--sin-stock', !producto.disponible);
  if (control) campo(fila, 'control').replaceWith(control);
  else campo(fila, 'control').remove();
  return fila;
}

// El chip activo y el buscador se combinan. Las categorías sin resultados se ocultan.
function activarFiltros(filas) {
  const chips = [...document.querySelectorAll('.chip')];
  const buscar = document.getElementById('buscar');

  function filtrar() {
    const { categoria } = chips.find((chip) => chip.getAttribute('aria-pressed') === 'true').dataset;
    const texto = normalizar(buscar.value.trim());
    for (const { producto, fila } of filas) {
      const coincide = normalizar(`${producto.nombre} ${producto.descripcion}`).includes(texto);
      fila.hidden = !coincide || (categoria !== '' && producto.categoria !== categoria);
    }
    for (const seccion of document.querySelectorAll('.categoria')) {
      seccion.hidden = !seccion.querySelector('.producto:not([hidden])');
    }
    document.querySelector('.carta__vacio').hidden = filas.some(({ fila }) => !fila.hidden);
  }

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      for (const otro of chips) otro.setAttribute('aria-pressed', String(otro === chip));
      filtrar();
    });
  }
  buscar.addEventListener('input', filtrar);
  filtrar(); // al volver, el navegador puede restaurar el texto del buscador
}

// ---------- Tarjeta Horario ----------

function mostrarHorario(estado, minutos) {
  const tarjeta = document.querySelector('[data-tarjeta="horario"]');
  campo(tarjeta, 'valor').textContent = estado.valor;
  campo(tarjeta, 'detalle').textContent = estado.detalle;

  const horas = [];
  for (let hora = estado.horario?.abre; hora < estado.horario?.cierra; hora += 60) {
    const marca = document.createElement('span');
    marca.classList.toggle('pasada', estado.abierto && hora + 60 <= minutos);
    horas.push(marca);
  }
  campo(tarjeta, 'horas').replaceChildren(...horas);
}

// ---------- Inicio ----------

async function iniciar() {
  let buffet, campus;
  try {
    [buffet, campus] = await Promise.all([cargarJSON('data/buffet.json'), cargarJSON('data/campus.json')]);
  } catch (error) {
    console.error('No se pudo cargar el buffet:', error);
    return;
  }

  let abierto = false;
  const controles = [];
  const actualizarControles = () => controles.forEach((control) => control.actualizar(abierto));
  const pedido = crearPedido({ productos: buffet.productos, whatsapp: buffet.whatsapp, alCambiar: actualizarControles });

  // null si el producto no tiene stock: no se muestra ningún botón.
  function nuevoControl(producto, texto) {
    if (!producto.disponible) return null;
    const control = crearControl(producto, pedido, texto);
    controles.push(control);
    return control.elemento;
  }

  // Tarjeta Menú del día: el mismo producto y la misma cantidad que en la carta.
  const tarjetaMenu = document.querySelector('[data-tarjeta="menu"]');
  const menu = buffet.productos.find((p) => p.categoria === 'menu-del-dia');
  tarjetaMenu.hidden = !menu;
  if (menu) {
    campo(tarjetaMenu, 'nombre').textContent = menu.nombre;
    campo(tarjetaMenu, 'precio').textContent = menu.disponible ? formatoPrecio(menu.precio) : 'Sin stock hoy';
    campo(tarjetaMenu, 'control').replaceWith(nuevoControl(menu, 'Agregar') ?? '');
  }

  // Carta
  campo(document, 'precios').textContent = `Precios del ${formatoDiaYMes(buffet.preciosActualizados)}`;
  const filas = [];
  document.querySelector('.carta__categorias').append(...CATEGORIAS.map(({ id, nombre }) => {
    const seccion = clonar('plantilla-categoria');
    seccion.dataset.categoria = id;
    seccion.querySelector('h3').textContent = nombre;
    for (const producto of buffet.productos.filter((p) => p.categoria === id)) {
      const fila = crearProducto(producto, nuevoControl(producto));
      filas.push({ producto, fila });
      seccion.querySelector('ul').append(fila);
    }
    return seccion;
  }));
  activarFiltros(filas);

  cadaMinuto(() => {
    const momento = ahora();
    const estado = estadoBuffet({ buffet, campus }, momento);
    abierto = estado.abierto;
    mostrarHorario(estado, momento.minutos);
    pedido.actualizarEstado(estado);
    actualizarControles();
  });
}

iniciar();
