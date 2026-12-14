// Mockups 3D del celular (public/mockups/): por ángulo, 3 PNG de 2160 × 2160 con fondo transparente
// ("<ángulo> · cuerpo.png", "· brillo.png" y "· mascara.png").
// esquinas: las de la pantalla en px del PNG, en orden arriba-izquierda, arriba-derecha,
// abajo-derecha, abajo-izquierda (arriba = el lado de la cámara).
// caja: lo que ocupa el celular en el PNG (cuerpo y pantalla), para ubicarlo en la escena.

export const LADO_MOCKUP = 2160;

export type Punto = readonly [number, number];

export const MOCKUPS = {
  "135-0-m25": { esquinas: [[1024, 98], [1599, 408], [1024, 2093], [521, 1697]], caja: { x: 521, y: 98, w: 1131, h: 1993 } },
  "215-20-0": { esquinas: [[550, 125], [1280, 179], [1672, 1950], [919, 2006]], caja: { x: 498, y: 108, w: 1173, h: 1947 } },
  "200-15-15": { esquinas: [[459, 215], [1262, 101], [1736, 1894], [926, 2087]], caja: { x: 430, y: 89, w: 1304, h: 2015 } },
  // Acostado: arriba es el lado de la cámara.
  "185-40-35": { esquinas: [[129, 665], [843, 268], [2042, 1486], [1331, 1887]], caja: { x: 128, y: 268, w: 1913, h: 1747 } },
  // Casi de perfil: solo para un detalle corto.
  "140-0-0": { esquinas: [[722, 231], [1363, 169], [1363, 2029], [722, 1970]], caja: { x: 704, y: 148, w: 737, h: 1901 } },
} as const satisfies Record<string, { esquinas: readonly [Punto, Punto, Punto, Punto]; caja: { x: number; y: number; w: number; h: number } }>;

export type Angulo = keyof typeof MOCKUPS;

// Homografía del rectángulo (0,0)-(ancho,alto) al cuadrilátero q (Heckbert), como matriz 3 × 3.
export const homografia = (ancho: number, alto: number, q: readonly Punto[]): number[][] => {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den;
  const h = (dx1 * sy - sx * dy1) / den;
  // Del cuadrado unidad al cuadrilátero, con las columnas divididas por el tamaño del rectángulo.
  return [
    [(x1 - x0 + g * x1) / ancho, (x3 - x0 + h * x3) / alto, x0],
    [(y1 - y0 + g * y1) / ancho, (y3 - y0 + h * y3) / alto, y0],
    [g / ancho, h / alto, 1],
  ];
};

export const proyectar = (m: number[][], x: number, y: number): Punto => {
  const w = m[2][0] * x + m[2][1] * y + m[2][2];
  return [(m[0][0] * x + m[0][1] * y + m[0][2]) / w, (m[1][0] * x + m[1][1] * y + m[1][2]) / w];
};

// La misma homografía como transform de CSS (matrix3d va por columnas).
export const matrix3d = (m: number[][]) =>
  `matrix3d(${[m[0][0], m[1][0], 0, m[2][0], m[0][1], m[1][1], 0, m[2][1], 0, 0, 1, 0, m[0][2], m[1][2], 0, m[2][2]].join(",")})`;
