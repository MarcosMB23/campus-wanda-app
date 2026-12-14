// Texto que entra palabra por palabra, cada una con un resorte.

import { spring, useCurrentFrame, useVideoConfig } from "remotion";

type Props = {
  readonly texto: string;
  readonly desde?: number;
  readonly paso?: number; // frames entre palabras
  readonly style?: React.CSSProperties;
};

export const Palabras: React.FC<Props> = ({ texto, desde = 0, paso = 4, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palabras = texto.split(" ");
  return (
    <div style={style}>
      {palabras.map((palabra, i) => {
        const p = spring({ frame: frame - desde - i * paso, fps, config: { damping: 14, mass: 0.6 } });
        return (
          <span
            key={`${palabra}-${i}`}
            style={{
              display: "inline-block",
              opacity: Math.min(1, p * 1.5),
              translate: `0px ${(1 - p) * 36}px`,
              marginRight: i < palabras.length - 1 ? "0.26em" : 0,
            }}
          >
            {palabra}
          </span>
        );
      })}
    </div>
  );
};
