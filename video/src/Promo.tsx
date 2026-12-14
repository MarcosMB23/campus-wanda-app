// Demostración del MVP: 8 escenas en una TransitionSeries. Fundido entre secciones del video y
// deslizamiento desde la derecha entre las funciones (como en la app), de 0,7 s con la curva de
// la app. Música: "Motivational Day" (incluida en la skill promo-video), con entrada y salida suaves.

import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { AbsoluteFill, Easing, interpolate, staticFile, useVideoConfig } from "remotion";
import { DURACION, ESCENAS, TRANSICION } from "./constantes";
import { Apertura, Buffet, Cierre, Colectivos, Eventos, Inicio, Secciones, Stream } from "./escenas/Escenas";

const tiempo = linearTiming({ durationInFrames: TRANSICION, easing: Easing.bezier(0.3, 0, 0, 1) });
const fundido = () => <TransitionSeries.Transition presentation={fade()} timing={tiempo} />;
const deslizar = () => <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={tiempo} />;

const VOLUMEN_MUSICA = 0.55; // sin locución, la música es el único audio

export const Promo: React.FC = () => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill>
      <TransitionSeries>
        <TransitionSeries.Sequence name="1. Apertura" durationInFrames={ESCENAS.apertura}>
          <Apertura />
        </TransitionSeries.Sequence>
        {fundido()}
        <TransitionSeries.Sequence name="2. Inicio" durationInFrames={ESCENAS.inicio}>
          <Inicio />
        </TransitionSeries.Sequence>
        {deslizar()}
        <TransitionSeries.Sequence name="3. Colectivos" durationInFrames={ESCENAS.colectivos}>
          <Colectivos />
        </TransitionSeries.Sequence>
        {deslizar()}
        <TransitionSeries.Sequence name="4. Buffet" durationInFrames={ESCENAS.buffet}>
          <Buffet />
        </TransitionSeries.Sequence>
        {deslizar()}
        <TransitionSeries.Sequence name="5. Eventos" durationInFrames={ESCENAS.eventos}>
          <Eventos />
        </TransitionSeries.Sequence>
        {deslizar()}
        <TransitionSeries.Sequence name="6. Stream" durationInFrames={ESCENAS.stream}>
          <Stream />
        </TransitionSeries.Sequence>
        {fundido()}
        <TransitionSeries.Sequence name="7. Secciones" durationInFrames={ESCENAS.secciones}>
          <Secciones />
        </TransitionSeries.Sequence>
        {fundido()}
        <TransitionSeries.Sequence name="8. Cierre con QR" durationInFrames={ESCENAS.cierre}>
          <Cierre />
        </TransitionSeries.Sequence>
      </TransitionSeries>
      <Audio
        src={staticFile("musica.mp3")}
        volume={(f) =>
          interpolate(f, [0, fps, DURACION - 3 * fps, DURACION], [0, VOLUMEN_MUSICA, VOLUMEN_MUSICA, 0], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          })
        }
      />
    </AbsoluteFill>
  );
};
