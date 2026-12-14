// Fondo de cada escena, con los colores de cada sección de la app y dos manchas de luz que se
// mueven despacio (todo con useCurrentFrame, sin animaciones CSS).

import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR } from "../constantes";

export type Tema = "campus" | "celeste" | "buffet" | "stream";

const FONDOS: Record<Tema, { base: string; luz1: string; luz2: string }> = {
  celeste: {
    base: `linear-gradient(170deg, ${COLOR.celeste100} 0%, ${COLOR.celeste200} 45%, ${COLOR.celeste500} 110%)`,
    luz1: COLOR.blanco,
    luz2: COLOR.celeste100,
  },
  campus: {
    base: `linear-gradient(170deg, ${COLOR.blanco} 0%, ${COLOR.celeste050} 35%, ${COLOR.celeste200} 75%, ${COLOR.celeste500} 130%)`,
    luz1: COLOR.celeste200,
    luz2: COLOR.blanco,
  },
  buffet: {
    base: `linear-gradient(170deg, ${COLOR.amarilloSuave} 0%, ${COLOR.amarillo} 70%)`,
    luz1: COLOR.blanco,
    luz2: COLOR.amarilloSuave,
  },
  stream: {
    base: `linear-gradient(170deg, ${COLOR.rosa300} 0%, ${COLOR.rosa} 70%)`,
    luz1: COLOR.blanco,
    luz2: COLOR.rosa300,
  },
};

export const Fondo: React.FC<{ tema: Tema }> = ({ tema }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { base, luz1, luz2 } = FONDOS[tema];
  const lado = Math.max(width, height);
  const deriva = interpolate(frame, [0, 300], [0, 1], { extrapolateRight: "extend" });

  return (
    <AbsoluteFill style={{ background: base, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          width: lado * 0.7,
          height: lado * 0.7,
          borderRadius: "50%",
          background: luz1,
          opacity: 0.55,
          filter: `blur(${lado * 0.08}px)`,
          left: width * (0.62 + 0.04 * Math.sin(deriva * Math.PI)),
          top: -lado * 0.25 + 40 * deriva,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: lado * 0.5,
          height: lado * 0.5,
          borderRadius: "50%",
          background: luz2,
          opacity: 0.5,
          filter: `blur(${lado * 0.07}px)`,
          left: -lado * 0.12 + 50 * deriva,
          top: height * (0.55 + 0.03 * Math.cos(deriva * Math.PI)),
        }}
      />
    </AbsoluteFill>
  );
};
