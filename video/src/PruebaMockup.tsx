// Composición de prueba: un celular quieto, sin señales, para revisar el encaje de la pantalla
// en cada ángulo de los mockups. No forma parte del video.

import { AbsoluteFill } from "remotion";
import { Celular } from "./componentes/Celular";
import { COLOR } from "./constantes";
import type { Angulo } from "./datos/mockups";

export const PruebaMockup: React.FC<{ angulo: Angulo; archivo: string }> = ({ angulo, archivo }) => (
  <AbsoluteFill style={{ background: COLOR.celeste100, alignItems: "center", justifyContent: "center" }}>
    <Celular pantalla={{ tipo: "captura", archivo }} angulo={angulo} alto={1000} flotar={false} entradaDesde={-100} />
  </AbsoluteFill>
);
