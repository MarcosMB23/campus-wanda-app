// Celular con mockups 3D reales (public/mockups/). Capas, de abajo hacia arriba:
// 1. "<ángulo> · cuerpo.png": el celular con el vidrio negro.
// 2. La pantalla: barra de estado, barra del navegador con la dirección del sitio y la app
//    (recorrido grabado de public/recorridos/ o captura de public/capturas/), deformada en
//    perspectiva con matrix3d para que sus 4 esquinas caigan en las de la pantalla del mockup, y
//    recortada con "· mascara.png".
// 3. "· brillo.png": los reflejos.
// La perspectiva viene en la imagen: el conjunto solo se mueve, escala y gira en 2D.
// Las señales y los acercamientos se ubican proyectando los elementos de la app con la misma
// homografía.

import { Video } from "@remotion/media";
import { Easing, Freeze, Img, interpolate, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR, DIRECCION, FUENTE_TEXTO } from "../constantes";
import { type Angulo, homografia, LADO_MOCKUP, matrix3d, MOCKUPS, proyectar } from "../datos/mockups";
import { Senal, type SenalDatos } from "./Senal";

export type Caja = { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; // px de la app
export type Acercamiento = { readonly caja: Caja; readonly desde: number; readonly hasta: number; readonly escala: number }; // frames

export type Pantalla =
  | { readonly tipo: "captura"; readonly archivo: string }
  | { readonly tipo: "video"; readonly archivo: string; readonly desde: number; readonly duracion: number }; // frames

type Props = {
  readonly pantalla: Pantalla;
  readonly angulo: Angulo;
  readonly alto: number; // alto del celular en px del video
  readonly hora?: string;
  readonly entradaDesde?: number;
  readonly flotar?: boolean;
  readonly senales?: readonly SenalDatos[];
  readonly acercamientos?: readonly Acercamiento[];
  readonly limites?: { readonly min: number; readonly max: number }; // para las etiquetas, en px del celular
};

// Medidas en px de la app (360 × 672); arriba van la barra de estado y la del navegador.
// En total 360 × 772: la proporción de la pantalla de los mockups (0,467). La barra de estado
// mide 54, como en iOS con la isla de la cámara (que viene en brillo.png), para que la isla no
// tape la barra del navegador.
export const ANCHO_APP = 360;
export const ALTO_APP = 672;
const BARRA_ESTADO = 54;
const BARRA_NAVEGADOR = 46;
export const ALTO_BARRAS = BARRA_ESTADO + BARRA_NAVEGADOR;
const ALTO_PANTALLA = ALTO_BARRAS + ALTO_APP;
// La pantalla se dibuja al triple y la homografía la achica: así el texto queda nítido.
const K = 3;

const Candado: React.FC<{ tam: number }> = ({ tam }) => (
  <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke={COLOR.azul700} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);

const Bateria: React.FC = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 1.5 * K }}>
    <div style={{ width: 20 * K, height: 10 * K, border: `${1.2 * K}px solid ${COLOR.azul900}`, borderRadius: 3 * K, padding: 1.2 * K }}>
      <div style={{ width: "75%", height: "100%", background: COLOR.azul900, borderRadius: 1.5 * K }} />
    </div>
    <div style={{ width: 1.5 * K, height: 4 * K, background: COLOR.azul900, borderRadius: K }} />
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

// Contenido de la pantalla, en px de la app × K.
const Pantalla: React.FC<{ pantalla: Pantalla; hora: string }> = ({ pantalla, hora }) => (
  <div style={{ width: ANCHO_APP * K, height: ALTO_PANTALLA * K, background: COLOR.blanco, overflow: "hidden" }}>
    <div
      style={{
        height: BARRA_ESTADO * K,
        padding: `${6 * K}px ${34 * K}px 0`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontFamily: FUENTE_TEXTO,
        fontWeight: 500,
        fontSize: 15 * K,
        color: COLOR.azul900,
        background: COLOR.celeste050,
      }}
    >
      <span>{hora}</span>
      <Bateria />
    </div>
    <div style={{ height: BARRA_NAVEGADOR * K, padding: `${6 * K}px ${12 * K}px ${8 * K}px`, background: COLOR.celeste050 }}>
      <div
        style={{
          height: "100%",
          borderRadius: 16 * K,
          background: COLOR.blanco,
          border: `${K}px solid ${COLOR.azul100}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6 * K,
          fontFamily: FUENTE_TEXTO,
          fontWeight: 500,
          fontSize: 13 * K,
          color: COLOR.azul900,
        }}
      >
        <Candado tam={12 * K} />
        {DIRECCION}
      </div>
    </div>
    <div style={{ position: "relative", width: ANCHO_APP * K, height: ALTO_APP * K, overflow: "hidden" }}>
      {pantalla.tipo === "video" ? (
        <Recorrido archivo={pantalla.archivo} desde={pantalla.desde} duracion={pantalla.duracion} />
      ) : (
        <Img src={staticFile(`capturas/${pantalla.archivo}.png`)} style={{ width: "100%", height: "100%" }} />
      )}
    </div>
  </div>
);

// Tamaño en px del video que ocupa un celular de ese ángulo con ese alto.
export const medidas = (angulo: Angulo, alto: number) => {
  const { caja } = MOCKUPS[angulo];
  const s = alto / caja.h;
  return { s, ancho: caja.w * s, alto };
};

export const Celular: React.FC<Props> = ({ pantalla, angulo, alto, hora = "12:30", entradaDesde = 0, flotar = true, senales = [], acercamientos = [], limites }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { esquinas, caja } = MOCKUPS[angulo];
  const { s, ancho } = medidas(angulo, alto);
  const lado = LADO_MOCKUP * s;
  const archivo = (capa: string) => staticFile(`mockups/${angulo} · ${capa}.png`);
  // Recorte con las esquinas redondeadas del vidrio (scripts/mascaras.mjs): la "· mascara.png"
  // original tiene las esquinas en punta.
  const recorte = staticFile(`mockups/recorte/${angulo}.png`);

  // Esquinas de la pantalla en px del video, dentro de la caja del celular.
  const q = esquinas.map(([x, y]) => [(x - caja.x) * s, (y - caja.y) * s] as const);
  // Homografía de px de la app (barras incluidas) a px del video dentro de la caja.
  const h = homografia(ANCHO_APP, ALTO_PANTALLA, q);
  const enApp = (x: number, y: number) => proyectar(h, x, ALTO_BARRAS + y);
  // Misma homografía para la pantalla dibujada al triple.
  const hPantalla = homografia(ANCHO_APP * K, ALTO_PANTALLA * K, q);

  const aparece = spring({ frame: frame - entradaDesde, fps, config: { damping: 16, mass: 0.9 } });
  const flote = flotar ? Math.sin(frame / 34) * 9 : 0;
  const vaiven = flotar ? Math.sin(frame / 55) * 1.2 : 0; // giro 2D leve, en grados

  // Acercamiento activo: escala 2D alrededor del elemento proyectado.
  let escala = 1;
  let origen = "50% 50%";
  let enfoque = 0;
  for (const a of acercamientos) {
    const n = interpolate(frame, [a.desde, a.desde + 16, a.hasta - 16, a.hasta], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.65, 0, 0.35, 1),
    });
    if (n > 0) {
      escala = 1 + (a.escala - 1) * n;
      enfoque = n;
      const [ox, oy] = enApp(a.caja.x + a.caja.w / 2, a.caja.y + a.caja.h / 2);
      origen = `${ox}px ${oy}px`;
    }
  }

  // Borde de la pantalla a la altura y, del lado pedido (para ubicar las etiquetas).
  const borde = (lado: "izq" | "der", y: number) => {
    const [a, b] = lado === "izq" ? [q[0], q[3]] : [q[1], q[2]];
    const t = (y - a[1]) / (b[1] - a[1] || 1);
    return a[0] + (b[0] - a[0]) * Math.min(1, Math.max(0, t));
  };

  return (
    <div
      style={{
        position: "relative",
        width: ancho,
        height: alto,
        flexShrink: 0,
        scale: String(escala * (0.9 + 0.1 * aparece)),
        transformOrigin: origen,
        translate: `0px ${flote + (1 - aparece) * 80}px`,
        rotate: `${vaiven * (1 - enfoque)}deg`,
        opacity: aparece,
      }}
    >
      <div style={{ position: "absolute", left: -caja.x * s, top: -caja.y * s, width: lado, height: lado }}>
        <Img src={archivo("cuerpo")} style={{ position: "absolute", inset: 0, width: lado, height: lado }} />
        <div
          style={{
            position: "absolute",
            inset: 0,
            WebkitMaskImage: `url("${recorte}")`,
            maskImage: `url("${recorte}")`,
            WebkitMaskSize: "100% 100%",
            maskSize: "100% 100%",
          }}
        >
          <div style={{ position: "absolute", left: caja.x * s, top: caja.y * s, transformOrigin: "0 0", transform: matrix3d(hPantalla) }}>
            <Pantalla pantalla={pantalla} hora={hora} />
          </div>
        </div>
        <Img src={archivo("brillo")} style={{ position: "absolute", inset: 0, width: lado, height: lado }} />
        {/* Remotion no espera las imágenes que carga CSS (mask-image): esta copia oculta hace que
            el cuadro no se capture antes de que la máscara esté cargada. */}
        <Img src={recorte} style={{ position: "absolute", width: 1, height: 1, opacity: 0 }} />
      </div>

      {senales.map((senal) => {
        const xElemento = senal.lado === "izq" ? senal.caja.x : senal.caja.x + senal.caja.w;
        const punto = enApp(xElemento, senal.caja.y + senal.caja.h * (senal.alto ?? 0.5));
        return <Senal key={`${senal.texto}-${senal.desde}`} {...senal} punto={punto} bordePantalla={borde(senal.lado, punto[1] + (senal.desvio ?? 0))} limites={limites} />;
      })}
    </div>
  );
};
