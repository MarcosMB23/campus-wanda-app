// Señalamiento sobre la interfaz: una etiqueta corta al costado del celular y una línea que se
// dibuja hasta el elemento, con un punto en la punta. Las coordenadas del elemento van en px de
// la app; "k" las pasa a px del video.

import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, FUENTE_MARCA } from "../constantes";
import type { Caja } from "./Celular";

export type SenalDatos = {
  readonly texto: string;
  readonly caja: Caja;
  readonly desde: number; // frames
  readonly hasta: number;
  readonly lado: "izq" | "der";
  readonly alto?: number; // 0 = arriba de la caja, 0,5 = centro (por defecto), 1 = abajo
  readonly desvio?: number; // px del video: mueve la etiqueta arriba (−) o abajo (+)
  readonly color?: string;
  readonly fondo?: string;
};

const SEPARACION = { horizontal: 70, vertical: 34 }; // px del video entre la etiqueta y el borde de la pantalla

export const Senal: React.FC<SenalDatos & { readonly k: number }> = ({
  texto,
  caja,
  desde,
  hasta,
  lado,
  alto = 0.5,
  desvio = 0,
  color = COLOR.blanco,
  fondo = COLOR.azul900,
  k,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (frame < desde || frame > hasta) return null;
  const vertical = height > width;

  const linea = interpolate(frame, [desde, desde + 14], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const etiqueta = spring({ frame: frame - desde - 8, fps, config: { damping: 13, mass: 0.7 } });
  const salida = interpolate(frame, [hasta - 8, hasta], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const anchoPantalla = 360 * k;
  const yElemento = (caja.y + caja.h * alto) * k;
  const xElemento = lado === "izq" ? caja.x * k : (caja.x + caja.w) * k;
  const yEtiqueta = yElemento + desvio;
  const separacion = vertical ? SEPARACION.vertical : SEPARACION.horizontal;
  const xEtiqueta = lado === "izq" ? -separacion : anchoPantalla + separacion;
  const dx = xElemento - xEtiqueta;
  const dy = yElemento - yEtiqueta;
  const largo = Math.hypot(dx, dy);

  return (
    <div style={{ opacity: salida }}>
      <svg
        style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}
        width={1}
        height={1}
      >
        <line
          x1={xEtiqueta}
          y1={yEtiqueta}
          x2={xEtiqueta + dx * linea}
          y2={yEtiqueta + dy * linea}
          stroke={fondo}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <circle cx={xElemento} cy={yElemento} r={9 * linea} fill={fondo} stroke={COLOR.blanco} strokeWidth={3} opacity={largo > 0 ? linea : 0} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: yEtiqueta,
          ...(lado === "izq" ? { right: anchoPantalla - xEtiqueta } : { left: xEtiqueta }),
          translate: "0 -50%",
          scale: String(0.6 + 0.4 * etiqueta),
          opacity: Math.min(1, etiqueta * 1.4),
          transformOrigin: lado === "izq" ? "right center" : "left center",
          background: fondo,
          color,
          fontFamily: FUENTE_MARCA,
          fontWeight: 700,
          fontSize: vertical ? 26 : 28,
          lineHeight: 1.2,
          padding: vertical ? "14px 20px" : "16px 24px",
          borderRadius: 18,
          maxWidth: vertical ? 240 : 340,
          width: "max-content",
          boxShadow: "0 16px 32px -14px rgba(33, 38, 70, 0.45)",
        }}
      >
        {texto}
      </div>
    </div>
  );
};
