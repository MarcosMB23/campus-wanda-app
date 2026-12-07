# Campus Wanda · Web App de servicios

Web app del Campus Estudiantil de Colonia Wanda (Misiones, Argentina). Reúne la información práctica que los estudiantes necesitan antes de ir al campus o al salir: horarios, colectivos, buffet, eventos y la transmisión en vivo.

Es el Eje 4 (Ecosistema Digital) del Trabajo Final de Grado de Diseño Gráfico de la Facultad de Arte y Diseño (FAyD), Universidad Nacional de Misiones (UNaM).

La app es una herramienta de apoyo: el uso del campus no depende de ella. Complementa la señalética con información que cambia o que se consulta fuera del edificio.

## Abrir en local
Sumar un canal de conexión entre el Campus Estudiantil y sus estudiantes que reduzca la incertidumbre del día a día: cuándo pasa el próximo colectivo, si se puede almorzar en el campus, qué actividades hay. Facilita esos procesos tanto dentro como fuera del campus.
No es una app de colectivos ni de pedidos de comida. Cada función existe para contribuir a la permanencia de los estudiantes en el campus y a una experiencia más amena. Es una herramienta de apoyo: el uso del campus no depende de ella.

La app usa módulos de JavaScript y lee los datos con `fetch`, así que tiene que servirse por HTTP: abriendo `index.html` con doble clic no carga los datos.

1. Abrir la carpeta del proyecto en VS Code.
2. Instalar la extensión **Live Server**.
3. Clic derecho sobre `app/index.html` → **Open with Live Server**.

Las fuentes se cargan desde internet: Rustica desde Adobe Fonts e Inter desde Google Fonts.

## Estructura

```
├── app/                 La web app (HTML, CSS y JavaScript sin librerías)
│   ├── index.html       Inicio
│   ├── buffet.html      Buffet
│   ├── stream.html      Stream
│   ├── assets/          Logo, imágenes e íconos (exportados de Figma)
│   ├── css/             tokens.css (colores y tipografía), tipografia.css (roles), base.css y uno por pantalla o componente
│   ├── data/            Datos de prueba en JSON: campus, colectivos, buffet, novedades y stream
│   └── js/              Un módulo por pantalla y módulos compartidos (reloj.js, horario.js, dialogo.js, en-vivo.js)
├── docs/                Relevamientos, arquitectura de información, wireframes y sistema tipográfico
├── CLAUDE.md            Contexto del proyecto e instrucciones para Claude
└── README.md            Este archivo
```

## Pantallas hechas

- **Inicio:** estado del campus (abierto, cerrado, feriado y horario especial), próximo colectivo, estado del buffet, eventos y noticias.
- **Buffet:** horario, menú del día, carta con filtros y buscador, pedido con cantidades y ticket que se envía por WhatsApp.
- **Stream:** transmisión en vivo con reproductor de YouTube, programación (con descarga para agendar) y destacados (clips e imágenes).

La barra de navegación muestra en todas las pantallas cuando hay una transmisión en vivo: la pestaña Stream pasa a decir "En vivo" y su ícono se anima.

## Parámetros de prueba

Se agregan a la dirección, por ejemplo `index.html?fecha=2026-12-08&hora=10:00`.

| Parámetro | Para qué |
|---|---|
| `?hora=14:25` | Simula una hora. |
| `?dia=dom` | Simula el próximo día de la semana pedido (`lun`, `mar`, `mie`, `jue`, `vie`, `sab`, `dom`). |
| `?fecha=2026-12-08` | Simula una fecha. Si también está `?dia=`, gana `?fecha=`. |
| `?vivo=1` / `?vivo=0` | Fuerza que haya o no transmisión en vivo, sin importar `stream.json`. |
| `?animar=siempre` | Repite la animación del ícono en vivo sin límite y sin tener en cuenta `prefers-reduced-motion`. |
| `?novedades=vacio` | Muestra Eventos y Noticias del Inicio sin contenido. |

## Modo demo

Para presentaciones, `app/data/stream.json` tiene `"modoDemo": true`: la animación del ícono en vivo es continua en todas las pantallas, aunque el equipo tenga activado reducir movimiento, y la transmisión usa el `videoId` de un directo público de otro canal.

En producción: `"modoDemo": false` y el `videoId` de la sala de streaming. Así, la animación hace 3 ciclos al cargar cada pantalla, después el ícono queda fijo en rojo, y respeta `prefers-reduced-motion`.

## Pendiente

- Pantallas Colectivos y Eventos.
- Panel de carga para Admin y Buffet (con backend y autenticación por rol).
- Lettering animado en SVG para los encabezados del Buffet y del Stream (hoy son imágenes PNG).
- Licencia web propia de Rustica (hoy se carga desde un proyecto de Adobe Fonts).

## Equipo

Proyecto de Trabajo Final de Grado, Diseño Gráfico, FAyD–UNaM.
