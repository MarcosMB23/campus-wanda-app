// Lettering de la app (app/assets/buffet-header.svg y stream-header.svg) usado como máscara,
// para pintarlo con un color de la marca. Se descubre de izquierda a derecha, como se dibuja
// en la app.

import { Easing, interpolate, staticFile, useCurrentFrame } from "remotion";

const LETTERINGS = {
  buffet: { archivo: "marca/buffet-header.svg", proporcion: 567.89 / 83.06 },
  stream: { archivo: "marca/stream-header.svg", proporcion: 433.18 / 76.32 },
} as const;

type Props = {
  readonly cual: keyof typeof LETTERINGS;
  readonly color: string;
  readonly ancho: number;
  readonly desde?: number;
};

export const Lettering: React.FC<Props> = ({ cual, color, ancho, desde = 0 }) => {
  const frame = useCurrentFrame();
  const { archivo, proporcion } = LETTERINGS[cual];
  const url = `url("${staticFile(archivo)}")`;
  const descubierto = interpolate(frame, [desde, desde + 45], [0, 100], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.55, 1),
  });

  return (
    <div
      style={{
        width: ancho,
        height: ancho / proporcion,
        backgroundColor: color,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        clipPath: `inset(0 ${100 - descubierto}% 0 0)`,
      }}
    />
  );
};
