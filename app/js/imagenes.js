// Fotos optimizadas (assets/img): WebP con el ancho en el nombre. La versión grande mide 720 px
// de ancho como máximo (o el ancho original, si es menor): "foto-720.webp"; la chica, 360 px:
// "foto-360.webp". Los datos guardan la ruta de la grande.

const ANCHO = /-(\d+)\.webp$/;
const ANCHO_CHICA = 360;

// Ruta de la versión de 360 px, o null si la foto no tiene (es de 360 px o menos).
export function chica(ruta) {
  const coincide = ANCHO.exec(ruta);
  if (!coincide || Number(coincide[1]) <= ANCHO_CHICA) return null;
  return ruta.replace(ANCHO, `-${ANCHO_CHICA}.webp`);
}

// Pone la foto en un <img> con srcset: el navegador elige la versión según el ancho que ocupa
// ("sizes", en px de CSS) y la densidad de la pantalla.
export function ponerFoto(img, ruta, { sizes, alt = '' }) {
  const ancho = Number(ANCHO.exec(ruta)?.[1]);
  const rutaChica = chica(ruta);
  img.src = ruta;
  if (rutaChica) {
    img.srcset = `${rutaChica} ${ANCHO_CHICA}w, ${ruta} ${ancho}w`;
    img.sizes = sizes;
  }
  img.alt = alt;
}

// Para un fondo de CSS (background-image): la chica en pantallas comunes y la grande en las de
// alta densidad.
export function fondoFoto(ruta) {
  const rutaChica = chica(ruta);
  return rutaChica
    ? `image-set(url("${rutaChica}") 1x, url("${ruta}") 2x)`
    : `url("${ruta}")`;
}
