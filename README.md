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
│   ├── colectivos.html  Colectivos
│   ├── buffet.html      Buffet
│   ├── eventos.html     Eventos (con evento.html y noticia.html, los detalles, e inscripcion.html)
│   ├── stream.html      Stream
│   ├── assets/          Logo, íconos (exportados de Figma) y fotos en WebP (img/)
│   ├── css/             tokens.css (colores y tipografía), tipografia.css (roles), base.css y uno por pantalla o componente
│   ├── data/            Datos de prueba en JSON: campus, colectivos, buffet, novedades, stream y config (modo demo)
│   └── js/              Un módulo por pantalla y módulos compartidos (reloj.js, horario.js, dialogo.js, en-vivo.js, lettering.js, transiciones.js, imagenes.js, agendar.js, novedades-datos.js, eventos-comun.js, eventos-filtros.js, inscripciones.js, pedido-texto.js)
├── tests/               Pruebas con el sistema de pruebas de Node (node:test)
├── originales/         Fotos originales sin optimizar (no se suben: .gitignore)
├── docs/                Relevamientos, arquitectura de información, wireframes y sistema tipográfico
├── CLAUDE.md            Contexto del proyecto e instrucciones para Claude
└── README.md            Este archivo
```

## Pantallas hechas

- **Inicio:** estado del campus (abierto, cerrado, feriado y horario especial), próximo colectivo, estado del buffet, eventos y noticias.
- **Colectivos:** una tarjeta por línea (Pto. Wanda, Libertad, Esperanza) con el próximo colectivo y el tiempo que falta; al abrirla, los siguientes horarios del día o, si hoy no pasa más, los del próximo día de servicio.
- **Buffet:** horario, menú del día, carta con filtros y buscador, pedido con cantidades y ticket que se envía por WhatsApp.
- **Eventos:** chips Todo / Eventos / Noticias, franja de 14 días para filtrar, evento destacado, "Esta semana", "Más adelante" y noticias. Detalle de evento con cupo (personas) y "Agendar"; inscripción con formulario (simulada: se guarda en el navegador) y cancelación; detalle de noticia.
- **Stream:** transmisión en vivo con reproductor de YouTube, programación (con "Agendar": .ics en iPhone y iPad, Google Calendar en el resto) y destacados (clips e imágenes en una grilla de tamaños variados).

La barra de navegación muestra en todas las pantallas cuando hay una transmisión en vivo: la pestaña Stream pasa a decir "En vivo" y su ícono se anima.

## Parámetros de prueba

Se agregan a la dirección, por ejemplo `index.html?fecha=2026-12-08&hora=10:00`.

| Parámetro | Para qué |
|---|---|
| `?hora=14:25` | Simula una hora. |
| `?dia=dom` | Simula el próximo día de la semana pedido (`lun`, `mar`, `mie`, `jue`, `vie`, `sab`, `dom`). |
| `?fecha=2026-12-08` | Simula una fecha. Si también está `?dia=`, gana `?fecha=`. |
| `?vivo=1` / `?vivo=0` | Fuerza que haya o no transmisión en vivo, sin importar `stream.json`. |
| `?animar=siempre` | Repite la animación del ícono en vivo sin límite y el lettering del Buffet y del Stream en cada carga, sin tener en cuenta `prefers-reduced-motion`. |
| `?novedades=vacio` | Muestra Eventos y Noticias del Inicio sin contenido. |
| `?calendario=ics` / `?calendario=google` | Fuerza cómo agenda el botón "Agendar": descarga del .ics (como en iPhone y iPad) o Google Calendar en otra pestaña (como en el resto). |
| `?borrarInscripciones=1` | Vacía las inscripciones a eventos guardadas en este navegador. |
| `?ver=eventos` / `?ver=noticias` | En `eventos.html`, entra con ese chip elegido (los "Ver todos" del Inicio). |

## Pruebas

Con Node 18 o más nuevo, sin instalar nada (usa el sistema de pruebas incorporado, `node:test`). Desde la carpeta del proyecto:

```bash
node --test
```

Corre los archivos de `tests/`:

- `inscripciones.test.js`: teléfono, nombre + teléfono por evento, cupo con inscripciones locales y cupo completo.
- `horario.test.js`: la tarjeta de estado del campus en días y horas de `campus.json` (abierto, cerrado, feriado, domingo y horario especial).

## Inscripción a eventos (simulada)

Para el MVP, las inscripciones se guardan en el navegador (`localStorage`, clave `inscripciones`) y el cupo que se ve suma las de ese navegador. Las reglas y el guardado están en `app/js/inscripciones.js`: para pasar al servidor se reemplaza solo la parte de guardado. Las inscripciones de eventos que ya terminaron se borran al leerlas.

## Fotos

En `app/assets/img/`, en WebP con el ancho en el nombre: una versión de 720 px como máximo (`foto-720.webp`, o el ancho original si es menor) y otra de 360 px (`foto-360.webp`) para miniaturas y tarjetas chicas. Los datos guardan la ruta de la grande; `js/imagenes.js` arma el `srcset`. Los originales sin optimizar van en `originales/img/`, que no se sube.

## Modo demo

Para presentaciones, `app/data/config.json` tiene `"modoDemo": true`: la animación del ícono en vivo es continua en todas las pantallas y el lettering del Buffet y del Stream se dibuja en cada visita, aunque el equipo tenga activado reducir movimiento. Además, la transmisión (`app/data/stream.json`) usa el `videoId` de un directo público de otro canal.

En producción: `"modoDemo": false` y el `videoId` de la sala de streaming. Así, la animación del ícono hace 3 ciclos al cargar cada pantalla y después queda fijo en rojo, el lettering se dibuja una vez por sesión, y las dos respetan `prefers-reduced-motion`.

## Pendiente

- Panel de carga para Admin y Buffet (con backend y autenticación por rol).
- Historial al tocar la barra: hoy cada cambio de sección suma una entrada a Volver, y CLAUDE.md pide que no. Afecta a todas las páginas; hay que decidir qué hace el botón atrás del celular.
- Licencia web propia de Rustica (hoy se carga desde un proyecto de Adobe Fonts).

## Equipo

Proyecto de Trabajo Final de Grado, Diseño Gráfico, FAyD–UNaM.
