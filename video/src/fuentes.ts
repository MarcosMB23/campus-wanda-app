// Fuentes del video, las mismas de la app.
// - Inter (400 y 500) desde Google Fonts.
// - Rustica (600, 700 y 900) desde el kit de Adobe Fonts de la app. No se puede copiar el
//   archivo de la fuente (licencia de Adobe), así que se carga la hoja del kit y el render
//   espera a que esté lista. Si no carga, queda un aviso en la consola y en window.__rustica.

import { loadFont } from "@remotion/google-fonts/Inter";
import { continueRender, delayRender } from "remotion";

loadFont("normal", { weights: ["400", "500"], subsets: ["latin", "latin-ext"] });

const KIT_ADOBE = "https://use.typekit.net/mun5wrn.css";
const PESOS_RUSTICA = ["600", "700", "900"];

declare global {
  interface Window {
    __rustica?: "cargada" | "no cargó";
  }
}

const espera = delayRender("Cargando Rustica desde Adobe Fonts");

function terminar(estado: "cargada" | "no cargó") {
  window.__rustica = estado;
  if (estado === "no cargó") console.warn("Rustica no cargó: el video usa la fuente de reemplazo.");
  continueRender(espera);
}

const hoja = document.createElement("link");
hoja.rel = "stylesheet";
hoja.href = KIT_ADOBE;
hoja.onload = () => {
  Promise.all(PESOS_RUSTICA.map((peso) => document.fonts.load(`${peso} 40px rustica`)))
    .then((caras) => terminar(caras.every((c) => c.length > 0) ? "cargada" : "no cargó"))
    .catch(() => terminar("no cargó"));
};
hoja.onerror = () => terminar("no cargó");
document.head.appendChild(hoja);
