// Celular en 3D hecho con CSS (sin marcas): marco, barra de estado, barra del navegador con la
// dirección del sitio y la pantalla, que muestra un recorrido grabado (public/recorridos/) o una
// captura (public/capturas/). Las señales y los acercamientos van dentro del mismo espacio 3D
// del celular, así apuntan siempre al elemento aunque el celular se mueva o gire.

import { Video } from "@remotion/media";
import { Easing, Freeze, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, DIRECCION, FUENTE_TEXTO } from "../constantes";
import { Senal, type SenalDatos } from "./Senal";

export type Caja = { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; // px de la app
export type Acercamiento = { readonly caja: Caja; readonly desde: number; readonly hasta: number; readonly escala: number }; // frames

export type Pantalla =
  | { readonly tipo: "captura"; readonly archivo: string }
  | { readonly tipo: "video"; readonly archivo: string; readonly desde: number; readonly duracion: number }; // frames

type Props = {
  readonly pantalla: Pantalla;
  readonly ancho: number; // ancho de la pantalla en px del video
  readonly hora?: string;
  readonly giroY?: number;
  readonly giroX?: number;
  readonly entradaDesde?: number;
  readonly flotar?: boolean;
  readonly senales?: readonly SenalDatos[];
  readonly acercamientos?: readonly Acercamiento[];
};

// Medidas en px de la app (360 × 800); arriba van la barra de estado y la del navegador.
export const ANCHO_APP = 360;
export const ALTO_APP = 800;
const BARRA_ESTADO = 26;
const BARRA_NAVEGADOR = 46;
export const ALTO_BARRAS = BARRA_ESTADO + BARRA_NAVEGADOR;

const Candado: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={COLOR.azul700} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

const Bateria: React.FC<{ k: number }> = ({ k }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 1.5 * k }}>
    <div style={{ width: 20 * k, height: 10 * k, border: `${1.2 * k}px solid ${COLOR.azul900}`, borderRadius: 3 * k, padding: 1.2 * k }}>
      <div style={{ width: "75%", height: "100%", background: COLOR.azul900, borderRadius: 1.5 * k }} />
    </div>
    <div style={{ width: 1.5 * k, height: 4 * k, background: COLOR.azul900, borderRadius: k }} />
  </div>
);

// Recorrido grabado: arranca en "desde" y antes y después queda quieto en su primer y último cuadro.
const Recorrido: React.FC<{ archivo: string; desde: number; duracion: number }> = ({ archivo, desde, duracion }) => {
  const frame = useCurrentFrame();
  const quieto = frame < desde || frame > desde + duracion - 1;
  const cuadro = Math.min(Math.max(frame, desde), desde + duracion - 1);
  return (
    <Freeze frame={cuadro} active={quieto}>
      <Sequence from={desde} layout="none">
        <Video src={staticFile(`recorridos/${archivo}.mp4`)} muted objectFit="cover" style={{ width: "100%", height: "100%" }} />
      </Sequence>
    </Freeze>
  );
};

export const Celular: React.FC<Props> = ({
  pantalla,
  ancho,
  hora = "12:30",
  giroY = -12,
  giroX = 4,
  entradaDesde = 0,
  flotar = true,
  senales = [],
  acercamientos = [],
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = ancho / ANCHO_APP;
  const borde = 11 * k;
  const radio = 46 * k;
  const altoPantalla = (ALTO_BARRAS + ALTO_APP) * k;

  const aparece = spring({ frame: frame - entradaDesde, fps, config: { damping: 16, mass: 0.9 } });
  const flote = flotar ? Math.sin(frame / 34) * 9 : 0;
  const vaiven = flotar ? Math.sin(frame / 55) * 3 : 0; // giro leve que va y viene

  // Acercamiento activo: escala alrededor del centro del elemento.
  let escala = 1;
  let origen = "50% 50%";
  let enfoque = 0; // 0 a 1: durante un acercamiento el celular se endereza
  for (const a of acercamientos) {
    const n = interpolate(frame, [a.desde, a.desde + 16, a.hasta - 16, a.hasta], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.65, 0, 0.35, 1),
    });
    if (n > 0) {
      escala = 1 + (a.escala - 1) * n;
      enfoque = n;
      origen = `${borde + (a.caja.x + a.caja.w / 2) * k}px ${borde + (ALTO_BARRAS + a.caja.y + a.caja.h / 2) * k}px`;
    }
  }

  return (
    // El acercamiento es una escala 2D por fuera del espacio 3D: así cambiar el origen no mueve el giro.
    <div style={{ scale: String(escala), transformOrigin: origen, translate: `${vaiven * 4}px ${flote}px` }}>
    <div style={{ perspective: 2600 * k }}>
      <div
        style={{
          transform: `rotateY(${(giroY + vaiven) * (1 - 0.75 * enfoque) + (1 - aparece) * -20}deg) rotateX(${giroX * (1 - enfoque)}deg) scale(${0.86 + 0.14 * aparece})`,
          transformStyle: "preserve-3d",
          opacity: aparece,
          position: "relative",
          padding: borde,
          borderRadius: radio + borde,
          background: `linear-gradient(140deg, #3a3f63 0%, ${COLOR.azul900} 45%, #12142a 100%)`,
          boxShadow: `${-40 * k}px ${50 * k}px ${90 * k}px rgba(33, 38, 70, 0.35), inset 0 0 0 ${1.5 * k}px rgba(255,255,255,0.18)`,
        }}
      >
        <div style={{ position: "absolute", right: -2.5 * k, top: 150 * k, width: 3 * k, height: 70 * k, borderRadius: 2 * k, background: "#2c3152" }} />
        <div style={{ position: "absolute", left: -2.5 * k, top: 120 * k, width: 3 * k, height: 44 * k, borderRadius: 2 * k, background: "#2c3152" }} />
        <div style={{ position: "absolute", left: -2.5 * k, top: 180 * k, width: 3 * k, height: 44 * k, borderRadius: 2 * k, background: "#2c3152" }} />

        <div style={{ position: "relative", width: ancho, height: altoPantalla, borderRadius: radio, overflow: "hidden", background: COLOR.blanco }}>
          <div
            style={{
              height: BARRA_ESTADO * k,
              padding: `0 ${22 * k}px`,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontFamily: FUENTE_TEXTO,
              fontWeight: 500,
              fontSize: 12 * k,
              color: COLOR.azul900,
              background: COLOR.celeste050,
            }}
          >
            <span>{hora}</span>
            <Bateria k={k} />
          </div>
          <div style={{ height: BARRA_NAVEGADOR * k, padding: `${6 * k}px ${12 * k}px ${8 * k}px`, background: COLOR.celeste050 }}>
            <div
              style={{
                height: "100%",
                borderRadius: 16 * k,
                background: COLOR.blanco,
                border: `${k}px solid ${COLOR.azul100}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6 * k,
                fontFamily: FUENTE_TEXTO,
                fontWeight: 500,
                fontSize: 13 * k,
                color: COLOR.azul900,
              }}
            >
              <Candado tam={12 * k} />
              {DIRECCION}
            </div>
          </div>
          <div style={{ position: "relative", width: ancho, height: ALTO_APP * k, overflow: "hidden", background: COLOR.blanco }}>
            {pantalla.tipo === "video" ? (
              <Recorrido archivo={pantalla.archivo} desde={pantalla.desde} duracion={pantalla.duracion} />
            ) : (
              <Img src={staticFile(`capturas/${pantalla.archivo}.png`)} style={{ width: "100%", height: "100%" }} />
            )}
          </div>
        </div>

        {/* Señales: mismo origen que la pantalla de la app, pueden salir del celular. */}
        <div style={{ position: "absolute", left: borde, top: borde + ALTO_BARRAS * k, width: ancho, height: ALTO_APP * k, pointerEvents: "none" }}>
          {senales.map((s) => (
            <Senal key={`${s.texto}-${s.desde}`} {...s} k={k} />
          ))}
        </div>
      </div>
    </div>
    </div>
  );
};
