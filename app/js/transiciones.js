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
//
// Tocar en la barra la pestaña de la página en la que ya estás no hace nada: no recarga, no hay
// transición ni vuelve a empezar el lettering. Se compara solo el nombre del archivo (sin la
// query de prueba, como ?hora=); una ruta que termina en "/" cuenta como index.html.

(() => {
  const ORDEN = ['index.html', 'colectivos.html', 'buffet.html', 'eventos.html', 'stream.html'];
  // Detalles: justo después de su sección (la inscripción, después del detalle). Al avanzar,
  // entran por la derecha; al volver, por la izquierda.
  const DETALLES = { 'evento.html': 3.5, 'noticia.html': 3.5, 'inscripcion.html': 3.75 };

  const archivoDe = (url) => new URL(url, location.href).pathname.split('/').pop() || 'index.html';

  const posicion = (url) => {
    if (!url) return -1;
    const archivo = archivoDe(url);
    return DETALLES[archivo] ?? ORDEN.indexOf(archivo);
  };

  // Pestaña de la página actual: no se navega. Otro archivo (por ejemplo, Eventos desde
  // evento.html, aunque tenga aria-current) navega como siempre.
  document.addEventListener('click', (evento) => {
    if (evento.defaultPrevented || evento.button !== 0) return;
    if (evento.ctrlKey || evento.shiftKey || evento.altKey || evento.metaKey) return;
    const enlace = evento.target.closest?.('a.nav__pestana[href]');
    if (enlace && archivoDe(enlace.href) === archivoDe(location.href)) evento.preventDefault();
  });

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
