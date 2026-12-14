// Escena de demostración de una sección: el recorrido grabado en el celular, con señales y
// acercamientos sincronizados con las marcas de la grabación (src/datos/marcas.json), y el
// nombre de la sección con una línea que la describe.
// Horizontal: el celular a un lado, las señales del lado de afuera y el texto del otro lado.
// Vertical: el texto arriba y el celular abajo, con las señales a los dos costados.

import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Celular, type Acercamiento } from "../componentes/Celular";
import { Fondo, type Tema } from "../componentes/Fondo";
import { Palabras } from "../componentes/Palabras";
import type { SenalDatos } from "../componentes/Senal";
import { COLOR, FUENTE_MARCA, FUENTE_TEXTO } from "../constantes";

const COLORES: Record<Tema, string> = {
  campus: COLOR.azul900,
  celeste: COLOR.azul900,
  buffet: COLOR.bordo,
  stream: COLOR.moradoOscuro,
};

type Props = {
  readonly tema: Tema;
  readonly titulo: string;
  readonly lettering?: React.ReactNode; // en Buffet y Stream, el lettering de la app en lugar del título
  readonly bajada: string;
  readonly archivo: string;
  readonly desde: number; // frame de la escena en que arranca el recorrido
  readonly duracion: number; // frames del recorrido
  readonly lado: "izq" | "der"; // dónde va el celular en horizontal
  readonly hora?: string;
  readonly senales: readonly SenalDatos[];
  readonly acercamientos?: readonly Acercamiento[];
};

export const Demo: React.FC<Props> = ({ tema, titulo, lettering, bajada, archivo, desde, duracion, lado, hora, senales, acercamientos }) => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  const color = COLORES[tema];
  const frame = useCurrentFrame();
  // En vertical el celular agrandado pasa por encima del texto: el texto se esconde mientras dura.
  const tapado = vertical
    ? Math.max(0, ...(acercamientos ?? []).map((a) => interpolate(frame, [a.desde, a.desde + 10, a.hasta - 10, a.hasta], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })))
    : 0;

  const texto = (
    <div style={{ opacity: 1 - tapado, display: "flex", flexDirection: "column", gap: vertical ? 22 : 28, maxWidth: vertical ? 920 : 640, textAlign: vertical ? "center" : "left", alignItems: vertical ? "center" : "flex-start" }}>
      {lettering ?? (
        <Palabras
          texto={titulo}
          desde={6}
          style={{ fontFamily: FUENTE_MARCA, fontWeight: 900, fontSize: vertical ? 104 : 120, lineHeight: 1, color }}
        />
      )}
      <Palabras
        texto={bajada}
        desde={16}
        paso={2}
        style={{ fontFamily: FUENTE_TEXTO, fontWeight: 400, fontSize: vertical ? 34 : 40, lineHeight: 1.35, color }}
      />
    </div>
  );

  // En horizontal todas las señales van del lado de afuera.
  const ladoSenales = lado;
  const celular = (
    <Celular
      pantalla={{ tipo: "video", archivo, desde, duracion }}
      ancho={vertical ? 430 : 370}
      hora={hora}
      giroY={vertical ? (lado === "izq" ? 7 : -7) : lado === "izq" ? 12 : -12}
      senales={vertical ? senales : senales.map((s) => ({ ...s, lado: ladoSenales }))}
      // En vertical el celular está debajo del texto: el acercamiento es menor para no taparlo.
      acercamientos={vertical ? acercamientos?.map((a) => ({ ...a, escala: 1 + (a.escala - 1) * 0.45 })) : acercamientos}
    />
  );

  return (
    <AbsoluteFill>
      <Fondo tema={tema} />
      {vertical ? (
        <AbsoluteFill style={{ alignItems: "center", padding: "110px 60px 0", gap: 60 }}>
          <div style={{ zIndex: 1 }}>{texto}</div>
          {celular}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            flexDirection: lado === "izq" ? "row" : "row-reverse",
            alignItems: "center",
            justifyContent: "flex-start",
            gap: 150,
            padding: lado === "izq" ? "0 0 0 480px" : "0 480px 0 0",
          }}
        >
          {celular}
          {texto}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
