// Las 8 escenas de la demostración del MVP. Solo muestran funciones que existen en la app, con
// las grabaciones reales de scripts/grabar.mjs. Textos en español rioplatense, sin género
// gramatical para las personas.

import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { type Caja, Celular } from "../componentes/Celular";
import { Fondo } from "../componentes/Fondo";
import { Lettering } from "../componentes/Lettering";
import { Logo } from "../componentes/Logo";
import { Palabras } from "../componentes/Palabras";
import { COLOR, FPS, FUENTE_MARCA, FUENTE_TEXTO } from "../constantes";
import MARCAS from "../datos/marcas.json";
import { Demo } from "./Demo";

const useVertical = () => {
  const { width, height } = useVideoConfig();
  return height > width;
};

// Frames de un recorrido y paso de segundos de la grabación a frames de la escena.
const frames = (segundos: number) => Math.round(segundos * FPS);
const reloj = (desde: number) => (t: number) => desde + frames(t);
const caja = ({ x, y, w, h }: Caja): Caja => ({ x, y, w, h });

// ---------- 1. Apertura de marca ----------

export const Apertura: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const vertical = useVertical();
  const insignia = spring({ frame: frame - 112, fps, config: { damping: 9, mass: 0.7, stiffness: 140 } });
  const acercar = interpolate(frame, [0, 201], [1, 1.05]);
  return (
    <AbsoluteFill>
      <Fondo tema="campus" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: vertical ? 56 : 44, scale: String(acercar) }}>
        <Logo ancho={vertical ? 900 : 1000} animado desde={6} />
        <Palabras
          texto="Web App · Campus Estudiantil"
          desde={80}
          paso={5}
          style={{ fontFamily: FUENTE_MARCA, fontWeight: 600, fontSize: vertical ? 62 : 64, color: COLOR.azul900, textAlign: "center" }}
        />
        <div
          style={{
            scale: String(insignia),
            opacity: Math.min(1, insignia * 2),
            fontFamily: FUENTE_MARCA,
            fontWeight: 900,
            fontSize: vertical ? 72 : 68,
            letterSpacing: "0.04em",
            color: COLOR.blanco,
            background: COLOR.azul900,
            borderRadius: 999,
            padding: vertical ? "14px 56px" : "12px 54px",
          }}
        >
          MVP
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 2. Inicio ----------

export const Inicio: React.FC = () => {
  const { marcas, duracion } = MARCAS.inicio;
  const desde = 30;
  const f = reloj(desde);
  // "accesos" se marcó antes de abrir la tarjeta: después baja lo que crece la tarjeta.
  const accesos = { ...caja(marcas.accesos), y: marcas.accesos.y + (marcas.tarjetaAbierta.h - marcas.tarjeta.h) };
  return (
    <Demo
      tema="campus"
      titulo="Inicio"
      bajada="El estado del campus se calcula con el horario del día."
      archivo="inicio"
      desde={desde}
      duracion={frames(duracion)}
      lado="izq"
      angulo="215-20-0"
      senales={[
        { texto: "Estado del campus según el horario", caja: caja(marcas.tarjeta), desde: f(1.0), hasta: f(2.6), lado: "der" },
        { texto: "Accesos al colectivo y al buffet", caja: accesos, desde: f(4.75), hasta: 238, lado: "izq" },
      ]}
      acercamientos={[{ caja: caja(marcas.tarjetaAbierta), desde: f(2.7), hasta: f(4.6), escala: 1.5 }]}
    />
  );
};

// ---------- 3. Colectivos ----------

export const Colectivos: React.FC = () => {
  const { marcas, duracion } = MARCAS.colectivos;
  const desde = 10;
  const f = reloj(desde);
  return (
    <Demo
      tema="celeste"
      titulo="Colectivos"
      bajada="Horarios estimados de la parada frente al campus."
      archivo="colectivos"
      desde={desde}
      duracion={frames(duracion)}
      lado="der"
      angulo="200-15-15"
      senales={[
        { texto: "Próximo colectivo y cuánto falta", caja: caja(marcas.pildora), desde: f(1.8), hasta: f(3.6), lado: "der" },
        { texto: "Siguientes horarios del día", caja: caja(marcas.horarios), desde: f(3.8), hasta: 208, lado: "izq" },
      ]}
    />
  );
};

// ---------- 4. Buffet ----------

export const Buffet: React.FC = () => {
  const vertical = useVertical();
  const { marcas, duracion } = MARCAS.buffet;
  // El recorrido arranca 0,7 s adentro (mientras entra la escena, ya tocada la pestaña) para que
  // el ticket llegue a verse antes de la transición.
  const desde = -22;
  const f = reloj(desde);
  // Botón "Pedir por WhatsApp" de la barra del pedido (lado derecho de la barra).
  const pedir = { x: 213, y: marcas.barra.y + 8, w: 123, h: marcas.barra.h - 16 };
  return (
    <Demo
      tema="buffet"
      titulo="Buffet"
      lettering={<Lettering cual="buffet" color={COLOR.rojo} ancho={vertical ? 520 : 520} desde={6} />}
      bajada="Carta con precios y pedido por WhatsApp."
      archivo="buffet"
      desde={desde}
      duracion={frames(duracion)}
      lado="izq"
      angulo="215-20-0"
      senales={[
        { texto: "Carta con precios", caja: caja(marcas.menu), desde: f(3.9), hasta: f(5.2), lado: "izq" },
        { texto: "Pedido armado", caja: caja(marcas.barra), desde: f(5.6), hasta: f(7.4), lado: "izq" },
        { texto: "Se envía por WhatsApp", caja: pedir, desde: f(7.6), hasta: 291, lado: "der", alto: 0.5 },
      ]}
      acercamientos={[{ caja: caja(marcas.nav), desde: f(1.0), hasta: f(2.6), escala: 1.6 }]}
    />
  );
};

// ---------- 5. Eventos ----------

export const Eventos: React.FC = () => {
  const { marcas, duracion } = MARCAS.eventos;
  const desde = 0;
  const f = reloj(desde);
  return (
    <Demo
      tema="campus"
      titulo="Eventos"
      bajada="Eventos y noticias del campus, con inscripción."
      archivo="eventos"
      desde={desde}
      duracion={frames(duracion)}
      lado="der"
      angulo="200-15-15"
      senales={[
        { texto: "Filtro por día", caja: caja(marcas.dias), desde: f(1.4), hasta: f(2.65), lado: "der" },
        { texto: "Cupo: 14 de 20", caja: caja(marcas.cupo), desde: f(6.2), hasta: f(6.95), lado: "izq" },
        { texto: "Inscripción con nombre y teléfono", caja: caja(marcas.formulario), desde: f(8.1), hasta: f(10.8), lado: "der", alto: 0.3 },
        { texto: "Confirmación", caja: caja(marcas.confirmacion), desde: f(11.2), hasta: 381, lado: "izq" },
      ]}
      acercamientos={[{ caja: caja(marcas.cupo), desde: f(4.75), hasta: f(6.2), escala: 1.8 }]}
    />
  );
};

// ---------- 6. Stream ----------

export const Stream: React.FC = () => {
  const vertical = useVertical();
  const { marcas, duracion } = MARCAS.stream;
  const desde = 40;
  const f = reloj(desde);
  // De la grilla de destacados se señala la primera fila.
  const grilla = { ...caja(marcas.grilla), h: 300 };
  return (
    <Demo
      tema="stream"
      titulo="Stream"
      lettering={<Lettering cual="stream" color={COLOR.moradoOscuro} ancho={vertical ? 440 : 420} desde={6} />}
      bajada="La transmisión en vivo de la sala de streaming."
      archivo="stream"
      desde={desde}
      duracion={frames(duracion)}
      lado="izq"
      angulo="215-20-0"
      hora="15:30"
      senales={[
        { texto: "Transmisión en vivo", caja: caja(marcas.vivo), desde: f(2.3), hasta: f(4.4), lado: "der", alto: 0.3 },
        { texto: "Destacados: clips e imágenes", caja: grilla, desde: f(5.3), hasta: 261, lado: "izq" },
      ]}
      acercamientos={[{ caja: caja(marcas.pestanaStream), desde: 18, hasta: f(0.9), escala: 1.8 }]}
    />
  );
};

// ---------- 7. Las cinco secciones ----------

// Los cinco ángulos de los mockups, uno por sección (acá no hay señales ni acercamientos).
const SECCIONES = [
  { archivo: "inicio", nombre: "Inicio", angulo: "135-0-m25" },
  { archivo: "colectivos", nombre: "Colectivos", angulo: "200-15-15" },
  { archivo: "buffet", nombre: "Buffet", angulo: "185-40-35" },
  { archivo: "eventos", nombre: "Eventos", angulo: "215-20-0" },
  { archivo: "stream", nombre: "Stream", angulo: "140-0-0" },
] as const;

export const Secciones: React.FC = () => {
  const vertical = useVertical();
  const alto = vertical ? 420 : 500;
  return (
    <AbsoluteFill>
      <Fondo tema="campus" />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", gap: vertical ? 80 : 64 }}>
        <Palabras
          texto={SECCIONES.map((s) => s.nombre).join(" · ")}
          desde={4}
          paso={4}
          style={{ fontFamily: FUENTE_MARCA, fontWeight: 700, fontSize: vertical ? 58 : 72, color: COLOR.azul900, textAlign: "center", maxWidth: vertical ? 960 : 1700 }}
        />
        <div style={{ display: "flex", flexWrap: vertical ? "wrap" : "nowrap", justifyContent: "center", alignItems: "center", gap: vertical ? 24 : 20, rowGap: vertical ? 50 : undefined, maxWidth: vertical ? 1040 : undefined }}>
          {SECCIONES.map(({ archivo, angulo }, i) => (
            <Celular
              key={archivo}
              pantalla={{ tipo: "captura", archivo }}
              angulo={angulo}
              alto={alto}
              hora={archivo === "stream" ? "15:30" : "12:30"}
              entradaDesde={8 + i * 5}
              flotar={false}
            />
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------- 8. Cierre con el QR ----------
// El QR (app/assets/img/qr-campuswanda.png, recortado a 1 px por módulo en public/marca/qr.png
// por scripts/qr.mjs) se agranda en múltiplos enteros, sin suavizar, sobre blanco y con el margen
// de 4 módulos. Entra en 0,6 s y después todo queda quieto hasta el final.

const MODULOS_CON_MARGEN = 41; // 33 módulos + 4 de margen a cada lado

export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const vertical = useVertical();
  const entrada = interpolate(frame, [4, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const aparecer = (retraso: number): React.CSSProperties => {
    const p = interpolate(frame, [4 + retraso, 22], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
    return { opacity: p, translate: `0px ${(1 - p) * 24}px` };
  };

  const modulo = vertical ? 15 : 14;
  const lado = MODULOS_CON_MARGEN * modulo; // 615 o 574
  const qr = (
    <Img
      src={staticFile("marca/qr.png")}
      style={{ width: lado, height: lado, imageRendering: "pixelated", display: "block", opacity: entrada, scale: String(0.96 + 0.04 * entrada) }}
    />
  );

  const titulo = (
    <div style={{ ...aparecer(2), fontFamily: FUENTE_MARCA, fontWeight: 700, fontSize: vertical ? 72 : 66, lineHeight: 1.05, color: COLOR.azul900 }}>
      Escaneá para probar el MVP
    </div>
  );
  const textos = (
    <div style={{ display: "flex", flexDirection: "column", alignItems: vertical ? "center" : "flex-start", textAlign: vertical ? "center" : "left", gap: vertical ? 40 : 36, width: vertical ? 960 : 980 }}>
      {!vertical && titulo}
      <div style={aparecer(4)}>
        <Logo ancho={vertical ? 560 : 520} />
      </div>
      <div style={{ ...aparecer(6), fontFamily: FUENTE_TEXTO, fontWeight: 500, fontSize: vertical ? 32 : 32, lineHeight: 1.4, color: COLOR.azul900, textWrap: "balance" }}>
        MVP · Proyecto Final · Taller de Diseño Gráfico IV · FAyD · UNaM · 2026
      </div>
      <div style={{ ...aparecer(8), fontFamily: FUENTE_TEXTO, fontWeight: 400, fontSize: vertical ? 32 : 30, lineHeight: 1.4, color: COLOR.azul700 }}>
        Basualdo Juan · Benitez Marcos · Winkler Cristian
      </div>
    </div>
  );

  // Posiciones enteras para que los módulos del QR caigan justo en los píxeles.
  return (
    <AbsoluteFill style={{ background: COLOR.blanco }}>
      {vertical ? (
        <>
          <div style={{ position: "absolute", left: 60, top: 200, width: 960, textAlign: "center" }}>{titulo}</div>
          <div style={{ position: "absolute", left: Math.round((1080 - lado) / 2), top: 340 }}>{qr}</div>
          <div style={{ position: "absolute", left: 60, top: 1020 }}>{textos}</div>
        </>
      ) : (
        <>
          <div style={{ position: "absolute", left: 180, top: Math.round((1080 - lado) / 2) }}>{qr}</div>
          <div style={{ position: "absolute", left: 180 + lado + 90, top: 0, height: 1080, display: "flex", alignItems: "center" }}>{textos}</div>
        </>
      )}
    </AbsoluteFill>
  );
};
