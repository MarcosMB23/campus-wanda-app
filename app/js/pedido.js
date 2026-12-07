// Pedido del Buffet: cantidades guardadas en sessionStorage, barra fija y ticket.
// Lo usa buffet.js, que le pasa los productos y el estado del buffet.

import { ahora, formatoFechaCorta, formatoHora } from './reloj.js';
import { crearDialogo } from './dialogo.js';

const CLAVE = 'pedido-buffet';
export const MAXIMO = 10;

// "$1.200": símbolo pegado y punto de miles.
export const formatoPrecio = (precio) => `$${String(precio).replace(/\B(?=(\d{3})+$)/g, '.')}`;

function leerGuardado() {
  try {
    return JSON.parse(sessionStorage.getItem(CLAVE)) ?? {};
  } catch {
    return {}; // sin acceso a sessionStorage o dato dañado: pedido vacío
  }
}

function guardar(cantidades) {
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(cantidades));
  } catch {
    // Sin sessionStorage el pedido funciona igual, pero no se conserva al cambiar de pantalla.
  }
}

// Recupera el pedido guardado. Los productos sin stock salen y se devuelven para avisar.
function recuperar(productos) {
  const guardado = leerGuardado();
  const cantidades = {};
  const sinStock = [];
  for (const producto of productos) {
    const cantidad = guardado[producto.id];
    if (!Number.isInteger(cantidad) || cantidad < 1) continue;
    if (producto.disponible) cantidades[producto.id] = Math.min(cantidad, MAXIMO);
    else sinStock.push(producto.nombre);
  }
  if (sinStock.length) guardar(cantidades);
  return { cantidades, sinStock };
}

// alCambiar se llama después de cada cambio, para redibujar los controles de la carta.
export function crearPedido({ productos, whatsapp, alCambiar }) {
  const { cantidades, sinStock } = recuperar(productos);
  let estado = null;

  const seccion = document.querySelector('.pedido');
  const pedir = seccion.querySelector('.pedido__pedir');
  const ticket = document.querySelector('.ticket');
  // Al cerrarse, el foco vuelve a "Pedir por"; si ya no está (cerró el buffet), a la barra.
  const dialogo = crearDialogo(ticket, { focoSiNoHayOrigen: () => seccion });

  const cantidad = (id) => cantidades[id] ?? 0;
  const lineas = () => productos
    .filter((p) => cantidad(p.id))
    .map((p) => ({ texto: `${cantidad(p.id)} × ${p.nombre}`, precio: cantidad(p.id) * p.precio }));
  const total = () => formatoPrecio(lineas().reduce((suma, linea) => suma + linea.precio, 0));

  // ---------- Barra ----------

  // Solo escribe si cambió, para que el lector de pantalla no repita el resumen cada minuto.
  function escribir(campo, texto) {
    const elemento = seccion.querySelector(`[data-campo="${campo}"]`);
    if (elemento.textContent !== texto) elemento.textContent = texto;
    elemento.hidden = !texto;
  }

  function mostrarBarra() {
    const unidades = Object.values(cantidades).reduce((suma, n) => suma + n, 0);
    const listo = estado.abierto && unidades > 0;
    const cerrado = estado.desde ? `Pedidos desde ${estado.desde}` : 'Buffet cerrado';

    seccion.dataset.estado = listo ? 'listo' : 'inactivo';
    pedir.hidden = !listo;
    escribir('mensaje', listo ? '' : estado.abierto ? 'Elegí productos para armar tu pedido' : cerrado);
    escribir('unidades', listo ? `${unidades} ${unidades === 1 ? 'producto' : 'productos'}` : '');
    escribir('total', listo ? `Total: ${total()}` : '');
    if (!listo && ticket.open) dialogo.cerrar(); // el buffet cerró con el ticket abierto
  }

  // ---------- Ticket ----------

  function crearFila({ texto, precio }) {
    const fila = document.createElement('li');
    for (const [clase, contenido] of [['t-detalle', texto], ['t-detalle-medio', formatoPrecio(precio)]]) {
      const parte = document.createElement('span');
      parte.className = clase;
      parte.textContent = contenido;
      fila.append(parte, ' ');
    }
    return fila;
  }

  function abrirTicket() {
    const { fecha, minutos } = ahora();
    ticket.querySelector('[data-campo="fecha"]').textContent = `${formatoFechaCorta(fecha)} · ${formatoHora(minutos)}`;
    ticket.querySelector('[data-campo="total"]').textContent = total();
    ticket.querySelector('.ticket__filas').replaceChildren(...lineas().map(crearFila));

    const mensaje = [
      'Hola, quiero hacer este pedido en el Buffet del Campus:',
      ...lineas().map(({ texto, precio }) => `- ${texto}: ${formatoPrecio(precio)}`),
      `Total: ${total()}`,
    ].join('\n');
    ticket.querySelector('a').href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(mensaje)}`;
    dialogo.abrir(pedir);
  }

  pedir.addEventListener('click', abrirTicket);

  // ---------- Aviso de productos sin stock ----------

  const aviso = seccion.querySelector('.pedido__aviso');
  if (sinStock.length) {
    const nombres = new Intl.ListFormat('es').format(sinStock);
    aviso.querySelector('p').textContent = sinStock.length === 1
      ? `${nombres} se quedó sin stock y lo sacamos de tu pedido.`
      : `${nombres} se quedaron sin stock y los sacamos de tu pedido.`;
    aviso.hidden = false;
  }
  aviso.querySelector('button').addEventListener('click', () => {
    aviso.hidden = true;
    seccion.focus();
  });

  return {
    cantidad,
    cambiar(id, diferencia) {
      const nueva = Math.min(Math.max(cantidad(id) + diferencia, 0), MAXIMO);
      if (nueva) cantidades[id] = nueva;
      else delete cantidades[id];
      guardar(cantidades);
      mostrarBarra();
      alCambiar();
    },
    actualizarEstado(nuevo) {
      estado = nuevo;
      mostrarBarra();
    },
  };
}
