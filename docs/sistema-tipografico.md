# Sistema tipográfico · App Campus Estudiantil Wanda

Guía para diseñar en Figma y programar. Basada en el relevamiento de las pantallas
"UI · 01 Inicio (en vivo)", "UI · 03 Buffet" y "UI · 05 Campus Live (en vivo)" (2 dic 2026).

## 1. Principios

**Dos familias, cada una con un trabajo:**

| Familia | Para qué | Qué incluye |
|---|---|---|
| **Rustica** | Identidad: lo que se ve primero | Títulos, datos grandes, precios, botones, chips, etiquetas sobre fotos, barra de navegación y "EN VIVO" |
| **Inter** | Lectura: la información de apoyo | Rótulos, fechas, horas, datos secundarios, descripciones, avisos, enlaces de texto, campos y pie de página |

**Caso dudoso:** si el texto mide 13 px o menos y **informa** (no es un botón ni una etiqueta), va en **Inter**.
Inter es más angosta que Rustica: los textos chicos ocupan menos ancho y no rompen las filas.

**Otras reglas:**
- **Pesos permitidos:**
  - Rustica: Medium y Bold (Black solo para "EN VIVO").
  - Inter: Regular y Medium.
  - No se usan Semi Light, Semi Bold ni Extra Bold.
- **Tamaño mínimo:** 11 px.
- **Campos de texto:** el texto que escribe el usuario va a 16 px como mínimo. Por debajo de eso, Safari en iPhone hace zoom automático al tocar el campo.
- **Interlineado:**
  - Rustica: 130 % (120 % en 22 y 26 px).
  - Inter: 130 % (150 % en los párrafos).
- **Filas de dos textos** (por ejemplo "Cerró 20:00 · Abre mañana 8:00"): van siempre en una sola línea, una a cada extremo. Si no entran, se acorta el texto, nunca se apila. Tienen que funcionar desde 320 px de ancho (WCAG 1.4.10).
  - **Días abreviados** siempre, como en el resto de la app: lun, mar, mié, jue, vie, sáb, dom ("Abre mié 8:00"). "Hoy" y "mañana" se escriben completos.
  - **Versión corta:** cuando la versión larga no entra, se saca la información que ya se ve en otra parte de la tarjeta.

  | Estado | Versión larga | Versión corta |
  |---|---|---|
  | Abierto | Abre 8:00 · Cierra 20:00 | igual |
  | Cerrado | Cerró 20:00 · Abre mañana 8:00 | Abre mañana 8:00 |
  | Domingo | Hoy cerrado · Abre mañana 8:00 | Abre mañana 8:00 |
  | Feriado | Feriado · Abre mañana 8:00 | Abre mañana 8:00 (solo si la larga no entra) |
  | Horario especial | Especial · 14:00 · Cierra 18:00 | Abre 14:00 · Cierra 18:00 |
- **Espaciado entre letras:** ninguno.
- **Mayúsculas:** solo en el rol *Micro* (mes del calendario) y en "EN VIVO".
- **Colores de texto:** siempre con variables (sección 4).

## 2. Roles

Cada rol es un **estilo de texto en Figma** y una **combinación de variables en CSS**.
El nombre del estilo en Figma es `Familia/Rol/Peso`, por ejemplo `Inter/Meta/Regular`.

### Rustica

**Display** · 26 px · Bold · 120 %
- **Incluye:** el dato principal de una tarjeta de acceso rápido, lo que se tiene que leer a la distancia.
- **No incluye:** títulos de pantalla, que son contenido y no datos.
- **Ejemplos:** "14:25" (Próximo colectivo), "Abierto" (tarjeta Buffet del Inicio).
- **Regla:** máximo unos 8 caracteres, porque la tarjeta mide 158 px. Si el dato no entra, se acorta el texto, no la letra.

**Título de pantalla** · 22 px · Bold · 120 %
- **Incluye:** el título principal de una pantalla, o el de la transmisión destacada sobre la foto.
- **Ejemplos:** "Colectivos", "Charla de orientación vocacional" (tarjeta en vivo).
- **Regla:** uno por pantalla. Es el `<h1>` cuando se ve, o el título principal del contenido.

**Título de sección** · 18 px · Bold · 130 %
- **Incluye:** los títulos que dividen una pantalla en bloques, y los datos medianos dentro de una tarjeta.
- **Ejemplos:** "Eventos", "Noticias", "Programación", "Carta", "Destacados del stream" (títulos); "Milanesa con puré", "Abierto" (tarjetas del buffet); "17" (día del calendario).
- **Regla:** como título, es un `<h2>`. Va acompañado de su Enlace a la derecha cuando hay "Ver todos".

**Título de tarjeta** · 15 px · Bold · 130 %
- **Incluye:** el nombre de cada elemento de una lista o carrusel, los precios y el estado del campus.
- **Ejemplos:** "Taller de radio para estudiantes", "Agua mineral 500 ml", "$1.200", "Línea Esperanza", "Abierto" (tarjeta del campus).
- **Regla:** máximo 2 líneas. Si hace falta más, el título es demasiado largo.

**Botón** · 15 px · Bold · 130 %
- **Incluye:** el texto de los botones principales, los de 48 px de alto.
- **Ejemplos:** "Pedir por", "Enviar pedido por", "Ver canal en YouTube", "Ver en YouTube".

**Control** · 14 px · Medium · 130 %
- **Incluye:** el texto de chips, pestañas internas, botones secundarios y la barra de pedido.
- **Ejemplos:** "Todo", "Bebidas", "Ahora", "Programación" (pestañas internas), "Elegí productos para armar tu pedido".

**Etiqueta** · 12 px · Medium · 130 %
- **Incluye:** las etiquetas sobre fotos o tarjetas y los botones chicos.
- **Ejemplos:** "Hoy", "04/12", "Ayer", "Charla", "Clip", "Imagen", "Agregar", "Ver en vivo", "en 45 min" (píldora de Colectivos).
- **No incluye:** fechas u horas sueltas, que van en *Meta* (Inter).

**Micro** · 11 px · Medium / Bold · 130 %
- **Incluye:** las etiquetas de la barra de navegación y el mes del calendario.
- **Medium:** pestaña inactiva.
- **Bold:** pestaña activa, y el mes en mayúsculas ("OCT").
- **Regla:** no se usa para ningún otro texto.

**En vivo** · 12 px · Black · 130 % · mayúsculas
- Solo la etiqueta "EN VIVO".

### Inter

**Párrafo** · 14 px · Regular · 150 %
- **Incluye:** textos de corrido de una o más oraciones, como estados vacíos, ayudas, descripciones largas y avisos.
- **Ejemplos:** "No hay eventos próximos. Cuando haya actividades en el campus, las vas a ver acá.", "Las transmisiones que ya pasaron se ocultan solas.", la descripción de un clip y "La próxima es el sáb 17 oct a las 16:00…".

**Detalle** · 13 px · Regular / Medium · 130 %
- **Incluye:** los rótulos que nombran a un dato y la información secundaria de una tarjeta.
- **Regular:** rótulos, como "Próximo colectivo", "Buffet", "Menú del día", "Horario" o "Siguientes horarios".
- **Medium:** el dato secundario debajo de un dato grande, como "Hasta las 18:00", "Mañana · Línea Esperanza", "Abre mañana 8:00" o las categorías de la carta ("Bebidas").
- **Regla:** máximo 2 líneas dentro de una tarjeta de acceso rápido. Las dos tarjetas mantienen la misma altura.

**Meta** · 12 px · Regular · 130 %
- **Incluye:** la información de contexto que acompaña a un contenido: cuándo, dónde y desde cuándo.
- **Ejemplos:** "Mar 1 dic · 15:00", "Abre 8:00", "Cierra 20:00", "Cerró 20:00", "Abre mañana 8:00" (fila de horarios del campus), "Sáb · 16:00", "Desde las 15:00", "Precios del 10 oct", "Hacia Puerto Wanda".
- **Medium:** solo para el texto de la derecha de la fila de horarios del campus ("Cierra 20:00", "Abre mañana 8:00").

**Párrafo chico** · 13 px · Regular · 150 %
- **Incluye:** las descripciones dentro de tarjetas, de largo variable.
- **Ejemplos:** "Con o sin gas", "Línea Coca-Cola", "Carreras y oficios para después de la secundaria.".

**Enlace** · 14 px · Regular · 130 %
- **Incluye:** los enlaces de texto sueltos, que llevan a otra pantalla.
- **Ejemplos:** "Ver todos", "Ver todas", "Ver todo".
- **Color:** el color de la sección o `--texto-principal`. Contrasta con el título en Rustica Bold que tiene al lado por familia y por peso.

**Enlace chico** · 12 px · Regular · 130 %
- **Incluye:** los enlaces de texto dentro de una tarjeta.
- **Ejemplo:** "Leer más".

**Campo** · 16 px · Regular · 130 %
- **Incluye:** el texto que escribe el usuario y el texto de ejemplo del campo.
- **Ejemplo:** "Buscar en la carta".

**Legal** · 11 px · Regular · 130 %
- **Incluye:** el pie de página y los avisos legales.
- **Ejemplo:** "© 2026 EstudioGráfico / Todos los derechos reservados."
- **Color:** `--texto-principal`. Sobre el celeste del fondo, `--texto-secundario` no llega a 4,5:1.
- **Regla:** solo para información legal. Nada que el usuario necesite para usar la app va en este rol.

## 3. Resumen

| Estilo en Figma | Tamaño | Peso | Interlineado | Variables CSS |
|---|---|---|---|---|
| Rustica/Display/Bold | 26 | 700 | 1.2 | `--texto-display` |
| Rustica/Título pantalla/Bold | 22 | 700 | 1.2 | `--texto-titulo-pantalla` |
| Rustica/Título sección/Bold | 18 | 700 | 1.3 | `--texto-titulo-seccion` |
| Rustica/Título tarjeta/Bold | 15 | 700 | 1.3 | `--texto-titulo-tarjeta` |
| Rustica/Botón/Bold | 15 | 700 | 1.3 | `--texto-boton` |
| Rustica/Control/Medium | 14 | 600 | 1.3 | `--texto-control` |
| Rustica/Etiqueta/Medium | 12 | 600 | 1.3 | `--texto-etiqueta` |
| Rustica/Micro/Medium · Bold | 11 | 600 · 700 | 1.3 | `--texto-micro` |
| Rustica/En vivo/Black | 12 | 900 | 1.3 | `--texto-etiqueta` + `--peso-black` |
| Inter/Párrafo/Regular | 14 | 400 | 1.5 | `--texto-parrafo` |
| Inter/Detalle/Regular · Medium | 13 | 400 · 500 | 1.3 | `--texto-detalle` |
| Inter/Párrafo chico/Regular | 13 | 400 | 1.5 | `--texto-parrafo-chico` |
| Inter/Meta/Regular · Medium | 12 | 400 · 500 | 1.3 | `--texto-meta` |
| Inter/Enlace/Regular | 14 | 400 | 1.3 | `--texto-enlace` |
| Inter/Enlace chico/Regular | 12 | 400 | 1.3 | `--texto-enlace-chico` |
| Inter/Campo/Regular | 16 | 400 | 1.3 | `--texto-campo` |
| Inter/Legal/Regular | 11 | 400 | 1.3 | `--texto-legal` |

## 4. Colores de texto

| Variable | Uso |
|---|---|
| `--texto-principal` | Títulos, datos, textos principales y pie de página |
| `--texto-secundario` | Rótulos, meta y descripciones. Solo sobre fondos claros: sobre el rosa del stream y el celeste del fondo no llega a 4,5:1 |
| `--texto-sobre-oscuro` | Sobre fondos oscuros, fotos con degradé y chips activos |
| `--navegacion-inactiva` | Pestañas inactivas |
| Color de sección | Pestaña activa, precios y enlaces de sección (`--azul-900`, `--buffet-rojo-accesible`, `--seccion-buffet-principal`, `--stream-morado-oscuro`, `--seccion-stream-principal`) |

## 5. Variables CSS (agregar a `app/css/tokens.css`)

```css
:root {
  /* Familias */
  --fuente-marca: "rustica", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  --fuente-texto: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;

  /* Pesos */
  --peso-regular: 400;
  --peso-medio: 500;        /* Inter Medium */
  --peso-medio-marca: 600;  /* Rustica Medium: el kit de Adobe la publica como 600 */
  --peso-negrita: 700;
  --peso-black: 900; /* solo "EN VIVO" */

  /* Tamaños · Rustica (rem, base 16 px) */
  --texto-display: 1.625rem;         /* 26 */
  --texto-titulo-pantalla: 1.375rem; /* 22 */
  --texto-titulo-seccion: 1.125rem;  /* 18 */
  --texto-titulo-tarjeta: 0.9375rem; /* 15 */
  --texto-boton: 0.9375rem;          /* 15 */
  --texto-control: 0.875rem;         /* 14 */
  --texto-etiqueta: 0.75rem;         /* 12 */
  --texto-micro: 0.6875rem;          /* 11 */

  /* Tamaños · Inter */
  --texto-parrafo: 0.875rem;         /* 14 */
  --texto-detalle: 0.8125rem;        /* 13 */
  --texto-meta: 0.75rem;             /* 12 */
  --texto-parrafo-chico: 0.8125rem;  /* 13 */
  --texto-enlace: 0.875rem;          /* 14 */
  --texto-enlace-chico: 0.75rem;     /* 12 */
  --texto-campo: 1rem;               /* 16: evita el zoom de iOS */
  --texto-legal: 0.6875rem;          /* 11 */

  /* Interlineado */
  --interlineado-ajustado: 1.2; /* 22 y 26 */
  --interlineado-normal: 1.3;
  --interlineado-lectura: 1.5;  /* Párrafos en Inter */
}
```

- Los tamaños van en `rem` para respetar el tamaño de letra que el usuario configuró en el teléfono.
- **Inter** tiene licencia libre (SIL Open Font License). Se carga con solo los pesos 400 y 500.
- **Rustica** se carga desde el proyecto web de Adobe Fonts, con el nombre de familia `rustica` y tres estilos: Medium (publicada como 600 en el kit), Bold 700 y Black 900. En el kit, 500 es Rustica Regular, verificado en el nombre de cada archivo. Regular no se usa. Para la entrega final hace falta licencia web propia o un proyecto web en la cuenta del cliente.

## 6. Pendientes en Figma

Primero crear los estilos de texto de la sección 3. Después aplicarlos a estos textos.

### UI · 01 Inicio (en vivo)
- Etiquetas de las fotos ("Hoy", "04/12", "Ayer", "28/11"): Inter Semi Bold 12 → **Rustica/Etiqueta/Medium**.
- Fechas ("Mar 1 dic · 15:00"): Inter Regular 12 → **Inter/Meta/Regular**.
- "Leer más": Inter Regular 12 → **Inter/Enlace chico/Regular**.
- Títulos de las noticias: Inter Semi Bold 15 → **Rustica/Título tarjeta/Bold**.
- "Ver todos" y "Ver todas": Rustica Regular 14 → **Inter/Enlace/Regular**. En Noticias el texto es "Ver todas".
- Dato de la tarjeta Buffet: Extra Bold 26 → **Rustica/Display/Bold**.
- Estado "Abierto" de la tarjeta del campus: interlineado 110 % → **Rustica/Título tarjeta/Bold** (130 %).
- Detalle de las tarjetas de acceso ("Línea 1 → Pto. Esperanza", "Hasta las 18:00"): Medium 13 → **Inter/Detalle/Medium**. Texto: "Línea Esperanza".
- Fila de horarios de la tarjeta del campus: "Abre 8:00" (Rustica Regular 12) → **Inter/Meta/Regular**; "Cierra 20:00" (Rustica Medium 12) → **Inter/Meta/Medium**.
- Rótulos "Próximo colectivo" y "Buffet": Rustica Regular 13 → **Inter/Detalle/Regular**.
- Pie de página (agregar): **Inter/Legal/Regular**.

### UI · 03 Buffet
- Nombres de productos: Inter Semi Bold 15 → **Rustica/Título tarjeta/Bold**.
- Precios: Inter Bold 15 → **Rustica/Título tarjeta/Bold**.
- Descripciones ("Con o sin gas"): Inter Regular 12 → **Inter/Párrafo chico/Regular** (13 px).
- "Hasta las 18:00", "Precios del 10 oct": Inter Regular 12 → **Inter/Meta/Regular**.
- Chip "Menú del día": Inter Medium 14 → **Rustica/Control/Medium**.
- "Elegí productos para armar tu pedido": Inter Semi Bold 14 → **Rustica/Control/Medium**.
- Buscador: Inter Regular 14 → **Inter/Campo/Regular** (16 px). Revisar que la altura del campo siga en 44 px o más.
- Categorías de la carta ("Bebidas", "Comidas"): Inter Semi Bold 13 → **Inter/Detalle/Medium**.
- Botón "Agregar": Inter Semi Bold 12 → **Rustica/Etiqueta/Medium**.
- Título "Carta": Bold 20 → **Rustica/Título sección/Bold** (18).
- Rótulos "Menú del día" y "Horario": Semi Light 13 → **Inter/Detalle/Regular**.
- Precio "$4.500" de la tarjeta Menú del día: Regular 12 → **Inter/Detalle/Medium** (es un dato).

### UI · 05 Campus Live (en vivo)
- Título de la transmisión: interlineado 118 % → **Rustica/Título pantalla/Bold** (120 %).
- "Destacados del stream" y días del calendario ("20", "22"): Inter Bold 18 → **Rustica/Título sección/Bold**.
- Títulos de la lista de programación: Inter Semi Bold 15 → **Rustica/Título tarjeta/Bold**.
- Títulos de destacados: Inter Semi Bold 14 → **Rustica/Título tarjeta/Bold** (15).
- Etiquetas "Charla", "Abierto a todos", "Clip", "Imagen": Inter 11–12 → **Rustica/Etiqueta/Medium**.
- "Ver en vivo": Inter Semi Bold 12 → **Rustica/Etiqueta/Medium**.
- Horas y fechas ("Mar · 17:30", "Stream del 10 oct"): Inter Regular 12 → **Inter/Meta/Regular**.
- Mes "OCT": 10 px → **Rustica/Micro/Bold** (11, mayúsculas).
- "Ver todo": Rustica Regular 14 → **Inter/Enlace/Regular**.

Las pantallas de Colectivos, Programación, Destacados, Clip abierto y Sin transmisión se armaron con Inter: al revisarlas, aplicar los roles de la sección 2.

## 7. Uso con Claude Code

- `CLAUDE.md` tiene que indicar: *"Tipografía: usar solo los roles y variables de `docs/sistema-tipografico.md`. Si un texto de Figma no coincide con un rol, aplicar el rol que corresponde según la sección 2 y avisar."*
- En el CSS, cada texto se define por rol (familia, tamaño, peso e interlineado con variables), nunca con valores sueltos.
- Cada rol tiene su clase en `app/css/tipografia.css` (por ejemplo `.t-meta`, `.t-parrafo`), que se usa en el HTML. Los CSS de los componentes no definen familia, tamaño, peso ni interlineado.
