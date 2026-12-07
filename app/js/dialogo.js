// Ventanas (<dialog>) con showModal(): se cierran con un botón [data-cerrar], con Escape
// (lo hace el navegador) y tocando el fondo. Al cerrarse, el foco vuelve al elemento que
// las abrió; si ya no está visible, a focoSiNoHayOrigen().
// La usan el ticket del Buffet y las ventanas de Stream.

export function crearDialogo(dialogo, { alCerrar, focoSiNoHayOrigen } = {}) {
  let origen = null;
  let abierto = false;

  // Limpieza y foco una sola vez, venga del botón, del fondo o del evento "close"
  // (que el navegador dispara aparte, por ejemplo con Escape).
  function terminar() {
    if (!abierto) return;
    abierto = false;
    alCerrar?.();
    const visible = origen?.isConnected && origen.offsetParent !== null;
    (visible ? origen : focoSiNoHayOrigen?.())?.focus();
    origen = null;
  }

  function cerrar() {
    dialogo.close();
    terminar();
  }

  dialogo.addEventListener('click', (evento) => {
    // Un toque en el fondo llega al <dialog> mismo, no a su contenido.
    if (evento.target === dialogo || evento.target.closest('[data-cerrar]')) cerrar();
  });
  dialogo.addEventListener('close', terminar);

  return {
    // "desde" se pasa explícito: en Safari, tocar un botón no le da el foco.
    abrir(desde = document.activeElement) {
      origen = desde;
      abierto = true;
      dialogo.showModal();
    },
    cerrar,
  };
}
