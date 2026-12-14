// Constantes del video de demostración del MVP.

// Dirección del sitio: se muestra en la barra del navegador del celular.
// Para cambiarla, editá solo esta línea.
export const DIRECCION = "campuswanda.com";

export const FPS = 30;

// Transiciones: 0,7 s, con la misma curva que las transiciones entre pantallas de la app.
export const TRANSICION = 21;

// Colores de app/css/tokens.css. Texto: nunca celeste500 sobre blanco (2,66:1).
export const COLOR = {
  blanco: "#ffffff",
  celeste050: "#f1f9fd",
  celeste100: "#e1f2fa",
  celeste200: "#c6e7f7",
  celeste500: "#34a9e1", // Celeste Campus: fondos y detalles, no texto sobre blanco
  celeste600: "#308cbf",
  celeste700: "#2b6e9b", // texto de acento sobre blanco o celeste claro
  azul900: "#212646", // Azul concentración: texto principal
  azul700: "#5f637a",
  azul100: "#e4e5e9",
  amarillo: "#ffd723",
  amarilloSuave: "#fff3bd",
  rojo: "#e63922", // solo lettering y fondos sin texto
  bordo: "#49170f",
  rosa: "#f190bb",
  rosa300: "#f9d3e4",
  morado: "#365ba7",
  moradoOscuro: "#1d2343",
} as const;

export const FUENTE_MARCA = '"rustica", system-ui, sans-serif';
export const FUENTE_TEXTO = '"Inter", system-ui, sans-serif';

// Duración de cada escena en frames (30 por segundo). Las transiciones se superponen, así que
// el total es la suma menos 7 transiciones: 1992 − 7 × 21 = 1845 (61,5 s).
export const ESCENAS = {
  apertura: 201,
  inicio: 261,
  colectivos: 231,
  buffet: 291,
  eventos: 381,
  stream: 261,
  secciones: 141,
  cierre: 225,
} as const;

export const DURACION =
  Object.values(ESCENAS).reduce((suma, n) => suma + n, 0) -
  (Object.keys(ESCENAS).length - 1) * TRANSICION;
