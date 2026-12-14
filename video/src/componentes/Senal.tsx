// Señalamiento sobre la interfaz: una etiqueta corta al costado del celular y una línea que se
// dibuja hasta el elemento, con un punto en la punta. Celular le pasa el punto del elemento ya
// proyectado en la pantalla del mockup y el borde de la pantalla a esa altura.

import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, FUENTE_MARCA } from "../constantes";
import type { Caja } from "./Celular";

export type SenalDatos = {
  readonly texto: string;
  readonly caja: Caja; // px de la app
  readonly desde: number; // frames
  readonly hasta: number;
  readonly lado: "izq" | "der";
  readonly alto?: number; // 0 = arriba de la caja, 0,5 = centro (por defecto), 1 = abajo
  readonly desvio?: number; // px del video: mueve la etiqueta arriba (−) o abajo (+)
  readonly color?: string;
  readonly fondo?: string;
};

type Props = SenalDatos & {
  readonly punto: readonly [number, number]; // px del video, dentro de la caja del celular
  readonly bordePantalla: number; // x del borde de la pantalla a la altura de la etiqueta
  readonly limites?: { readonly min: number; readonly max: number }; // x del cuadro, en px del celular
};

const SEPARACION = { horizontal: 90, vertical: 44 }; // px del video entre la etiqueta y el borde de la pantalla

export const Senal: React.FC<Props> = ({ texto, desde, hasta, lado, desvio = 0, color = COLOR.blanco, fondo = COLOR.azul900, punto, bordePantalla, limites }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  if (frame < desde || frame > hasta) return null;
  const vertical = height > width;

  const linea = interpolate(frame, [desde, desde + 14], [0, 1], { extrapolateRight: "clamp", easing: Easing.bezier(0.65, 0, 0.35, 1) });
  const etiqueta = spring({ frame: frame - desde - 8, fps, config: { damping: 13, mass: 0.7 } });
  const salida = interpolate(frame, [hasta - 8, hasta], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const [xElemento, yElemento] = punto;
  const yEtiqueta = yElemento + desvio;
  const separacion = vertical ? SEPARACION.vertical : SEPARACION.horizontal;
  const tamLetra = vertical ? 26 : 28;
  const relleno = vertical ? 20 : 24;
  const anchoMaximo = vertical ? 250 : 340;
  // Si la etiqueta no entra en el cuadro, se corre hacia adentro (aunque pise el borde del
  // celular). El ancho se estima con el largo del texto.
  const anchoEstimado = Math.min(anchoMaximo, texto.length * tamLetra * 0.56 + 2 * relleno);
  let xEtiqueta = lado === "izq" ? bordePantalla - separacion : bordePantalla + separacion;
  if (limites && lado === "izq") xEtiqueta = Math.max(xEtiqueta, limites.min + anchoEstimado);
  if (limites && lado === "der") xEtiqueta = Math.min(xEtiqueta, limites.max - anchoEstimado);
  const dx = xElemento - xEtiqueta;
  const dy = yElemento - yEtiqueta;

  return (
    <div style={{ position: "absolute", inset: 0, opacity: salida, pointerEvents: "none" }}>
      <svg style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} width={1} height={1}>
        <line x1={xEtiqueta} y1={yEtiqueta} x2={xEtiqueta + dx * linea} y2={yEtiqueta + dy * linea} stroke={fondo} strokeWidth={4} strokeLinecap="round" />
        <circle cx={xElemento} cy={yElemento} r={9 * linea} fill={fondo} stroke={COLOR.blanco} strokeWidth={3} opacity={linea} />
      </svg>
      <div
        style={{
          position: "absolute",
          top: yEtiqueta,
          left: xEtiqueta,
          translate: `${lado === "izq" ? "-100%" : "0%"} -50%`,
          scale: String(0.6 + 0.4 * etiqueta),
          opacity: Math.min(1, etiqueta * 1.4),
          transformOrigin: lado === "izq" ? "right center" : "left center",
          background: fondo,
          color,
          fontFamily: FUENTE_MARCA,
          fontWeight: 700,
          fontSize: tamLetra,
          lineHeight: 1.2,
          padding: `${vertical ? 14 : 16}px ${relleno}px`,
          borderRadius: 18,
          maxWidth: anchoMaximo,
          width: "max-content",
          boxShadow: "0 16px 32px -14px rgba(33, 38, 70, 0.45)",
        }}
      >
        {texto}
      </div>
    </div>
  );
};
