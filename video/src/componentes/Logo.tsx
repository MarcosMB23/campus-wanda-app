// Isologotipo del Campus (app/assets/img/logo-campus-con-texto.svg, en src/datos/logo.ts) con
// los colores de la marca: isotipo en Celeste Campus y logotipo en Azul concentración.
// animado: igual que el lettering de la app (app/js/lettering.js), sin máscara. El trazado guía
// se dibuja como un trazo visible, del grosor real del isotipo; al terminar, el trazo se funde
// con el isotipo relleno, que tapa las pequeñas diferencias entre el trazo y la forma. Todo con
// escala y rebote suave; después entran las letras.

import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLOR } from "../constantes";
import { LOGO } from "../datos/logo";

// Recorte del viewBox al contenido (el original tiene mucho margen).
const VIEWBOX = "120 148 650 196";
const PROPORCION = 650 / 196;
const CENTRO_ISOTIPO = "195.99px 245.69px";

// Frames, contados desde "desde".
const TRAZO = [2, 34] as const; // dibujo del trazo
const FUNDIDO = 9; // trazo → relleno
const CURVA = Easing.bezier(0.45, 0, 0.55, 1); // la del lettering de la app

type Props = {
  readonly ancho: number;
  readonly animado?: boolean;
  readonly desde?: number;
};

export const Logo: React.FC<Props> = ({ ancho, animado = false, desde = 0 }) => {
  const frame = useCurrentFrame() - desde;
  const { fps } = useVideoConfig();

  const dibujado = animado ? interpolate(frame, TRAZO, [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: CURVA }) : 1;
  const relleno = animado ? interpolate(frame, [TRAZO[1], TRAZO[1] + FUNDIDO], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  // El relleno va encima del trazo y el trazo se apaga más tarde (curva de entrada), para que a
  // mitad del fundido la parte compartida no quede semitransparente y se aclare.
  const trazoSale = Easing.in(Easing.cubic)(relleno);
  const rebote = animado ? spring({ frame: frame - 2, fps, config: { damping: 8, mass: 0.8, stiffness: 120 } }) : 1;

  return (
    <svg width={ancho} height={ancho / PROPORCION} viewBox={VIEWBOX} style={{ overflow: "visible" }}>
      <g style={{ transformOrigin: CENTRO_ISOTIPO, scale: String(0.55 + 0.45 * rebote) }}>
        {relleno < 1 && dibujado > 0 && (
          <path
            d={LOGO.trazo}
            fill="none"
            stroke={COLOR.celeste500}
            strokeWidth={LOGO.grosor}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1.01"
            strokeDashoffset={1.01 * (1 - dibujado)}
            opacity={1 - trazoSale}
          />
        )}
        <path d={LOGO.isotipo} fill={COLOR.celeste500} opacity={relleno} />
      </g>
      {LOGO.letras.map((d, i) => {
        const p = animado ? spring({ frame: frame - 34 - i * 1.6, fps, config: { damping: 15, mass: 0.6 } }) : 1;
        return (
          <path
            key={i}
            d={d}
            fill={COLOR.azul900}
            style={{ opacity: Math.min(1, p * 1.4), translate: `${(1 - p) * -18}px 0px` }}
          />
        );
      })}
    </svg>
  );
};
