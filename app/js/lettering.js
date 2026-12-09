// Lettering animado de los encabezados (svg.lettering en línea; estilos en css/lettering.css).
// - Una vez por sesión (sessionStorage). Si el almacenamiento falla, estático.
// - Con prefers-reduced-motion: reduce, estático.
// - Modo demo (data/config.json) o ?animar=siempre: en cada visita e ignora reduced-motion.
// - Arranca cuando termina la transición de entrada a la pantalla, si la hay (js/transiciones.js).

import { modoDemo, parametro } from './reloj.js';

// true solo la primera vez en la sesión; sin almacenamiento, false.
function primeraVezEnLaSesion(clave) {
  try {
    if (sessionStorage.getItem(clave)) return false;
    sessionStorage.setItem(clave, '1');
    return true;
  } catch {
    return false;
  }
}

async function iniciar(svg) {
  const siempre = parametro('animar') === 'siempre' || (await modoDemo());
  const animar =
    siempre ||
    (!matchMedia('(prefers-reduced-motion: reduce)').matches &&
      primeraVezEnLaSesion(`lettering-${svg.dataset.lettering}`));

  if (!animar) {
    svg.dataset.estado = 'estatico';
    return;
  }

  await window.finTransicionEntrada; // de js/transiciones.js

  svg.dataset.estado = 'dibujando';

  // Trazos, cruce de la "t" y fundido final. Animation.finished en lugar de animationend:
  // no depende del despacho de eventos.
  const dibujo = svg.getAnimations({ subtree: true }).map((animacion) => animacion.finished);
  await Promise.allSettled(dibujo);
  svg.dataset.estado = 'estatico';
}

document.querySelectorAll('.lettering').forEach(iniciar);
