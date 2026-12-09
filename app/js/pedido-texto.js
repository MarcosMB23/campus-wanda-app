// Textos del pedido del Buffet, sin DOM: el precio con el formato de la app y el mensaje de
// WhatsApp. Lo usan pedido.js y buffet.js.

// "$1.200": símbolo pegado y punto de miles.
export const formatoPrecio = (precio) => `$${String(precio).replace(/\B(?=(\d{3})+$)/g, '.')}`;

const MENU_DEL_DIA = 'menu-del-dia';

// Una línea por producto: "x3 Gaseosa 500 ml (Línea Coca-Cola) · $5.400". El nombre va como
// en la carta (sin plural); sin descripción, sin paréntesis. El menú del día:
// "x1 Menú del día: Milanesa con puré · $4.500".
function lineaProducto({ cantidad, producto }) {
  const nombre = producto.categoria === MENU_DEL_DIA ? `Menú del día: ${producto.nombre}` : producto.nombre;
  const descripcion = producto.descripcion ? ` (${producto.descripcion})` : '';
  return `x${cantidad} ${nombre}${descripcion} · ${formatoPrecio(cantidad * producto.precio)}`;
}

// Mensaje completo, con saltos de línea \n. items: [{ cantidad, producto }] en el orden de la carta.
export function mensajePedido(items) {
  const total = items.reduce((suma, { cantidad, producto }) => suma + cantidad * producto.precio, 0);
  return [
    'Hola, quiero hacer este pedido en el Buffet del Campus:',
    '',
    ...items.map(lineaProducto),
    '',
    `*Total: ${formatoPrecio(total)}*`,
  ].join('\n');
}

// Enlace de WhatsApp con el mensaje.
export const enlaceWhatsapp = (numero, items) =>
  `https://wa.me/${numero}?text=${encodeURIComponent(mensajePedido(items))}`;
