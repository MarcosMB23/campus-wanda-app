// Transiciones entre pantallas (View Transitions entre documentos; estilos en css/transiciones.css).
// Script clásico en el <head>, sin defer ni module: pagereveal se dispara antes del primer
// dibujado y un listener registrado más tarde no llega a asignar la dirección.
//
// Dirección según el orden de la barra: hacia una pestaña de más a la derecha, el contenido
// nuevo entra desde la derecha ("hacia-derecha"); al revés, "hacia-izquierda". Si no se puede
// determinar, "hacia-derecha".
//
// window.finTransicionEntrada: promesa que se cumple cuando termina la transición de entrada
// (o enseguida si no hay). La usa js/lettering.js.

(() => {
  const ORDEN = ['index.html', 'colectivos.html', 'buffet.html', 'eventos.html', 'stream.html'];
  // Detalles: justo después de su sección (la inscripción, después del detalle). Al avanzar,
  // entran por la derecha; al volver, por la izquierda.
  const DETALLES = { 'evento.html': 3.5, 'noticia.html': 3.5, 'inscripcion.html': 3.75 };

  const posicion = (url) => {
    if (!url) return -1;
    const archivo = new URL(url).pathname.split('/').pop() || 'index.html';
    return DETALLES[archivo] ?? ORDEN.indexOf(archivo);
  };

  // La página vieja: su contenido pasa a llamarse "salida" (ver css/transiciones.css).
  addEventListener('pageswap', (evento) => {
    if (evento.viewTransition) document.body.style.viewTransitionName = 'salida';
  });

  window.finTransicionEntrada = new Promise((cumplir) => {
    if (!('onpagereveal' in window)) {
      cumplir();
      return;
    }
    addEventListener(
      'pagereveal',
      (evento) => {
        // Al volver desde la caché (bfcache), la página todavía tiene el nombre "salida".
        document.body?.style.removeProperty('view-transition-name');
        const transicion = evento.viewTransition;
        if (transicion) {
          const desde = posicion(window.navigation?.activation?.from?.url);
          const hasta = posicion(location.href);
          // Entre dos detalles (de una noticia a su evento) también entra por la derecha.
          transicion.types.add(desde !== -1 && hasta !== -1 && hasta < desde ? 'hacia-izquierda' : 'hacia-derecha');
        }
        cumplir(transicion?.finished);
      }
      // Sin { once: true }: al volver con Atrás desde la caché (bfcache) se dispara de nuevo.
    );
  });
})();
