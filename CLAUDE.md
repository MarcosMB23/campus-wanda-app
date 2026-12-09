# CLAUDE.md

Contexto e instrucciones para trabajar con Claude en este repositorio.

## Proyecto

Web app de servicios del Campus Estudiantil de Colonia Wanda (Misiones, Argentina). Es el Eje 4 (Ecosistema Digital) del Trabajo Final de Grado de Diseño Gráfico, FAyD, Universidad Nacional de Misiones (UNaM).

El proyecto completo tiene cuatro ejes:

1. Identidad institucional: marca autónoma respaldada por la Municipalidad de Wanda. **Terminada.**
2. Señalética accesible: wayfinding, Braille y alto contraste. **Casi terminada.**
3. UX física: co-diseño de la sala de streaming. **Marca terminada.**
4. Ecosistema digital: esta web app. **En curso.**

## Usuarios

- **Principal:** estudiantes de secundaria (EPET N° 48, Instituto Nuestra Señora del Iguazú, entre otras) que usan el campus entre turnos escolares.
- **Secundarios:** cargan y actualizan los datos desde el panel de carga, con dos roles:
  - **Admin** (Dirección del campus): edita todo y administra las cuentas.
  - **Buffet** (concesionario): solo carta, precios, menú del día, horario, WhatsApp y el interruptor "Cerrado hoy".

Los estudiantes no crean cuentas.

## Principio rector

La app es una herramienta de apoyo, no un requisito. La experiencia en el campus no debe depender de usarla: la señalética resuelve lo esencial. La app aporta solo donde la señalética no llega:

- Información que se necesita **fuera del campus** (antes de ir, al planificar la salida).
- Información que **cambia** (horarios especiales, eventos, precios).

Los estudiantes no participan en el diseño de la app. Sí se prevé un test de usabilidad sobre el prototipo.

## Metodología

Doble Diamante (Descubrir, Definir, Desarrollar, Entregar) y los 5 planos de Jesse James Garrett.

| Etapa | Estado |
|---|---|
| 1. Investigación | Hecha |
| 2. Definición de funciones | Cerrada. Pendiente: confirmar la fuente de datos de colectivos. |
| 3. Arquitectura de información | Hecha |
| 4. Wireframes y prototipo (Figma) | En curso |
| 5. UI con la marca del campus | Pendiente |
| 6. Validación (test de usabilidad) | Pendiente |
| 7. Arquitectura técnica | Pendiente |
| 8. Desarrollo | En curso: Inicio, Colectivos, Buffet, Eventos y Stream en `/app`. |
| 9. Testing | Pendiente |
| 10. Despliegue y traspaso | Pendiente |

Regla: las decisiones de diseño se toman en Figma antes de programar.

Cierre de alcance: el alcance se cierra al empezar el prototipo. Las funciones nuevas que surjan después van a una versión futura; los ajustes a funciones existentes sí se aceptan.

## Filtros para evaluar funciones

1. **Pertinencia:** ¿se necesita fuera del campus o cambia? Si no, duplica la señalética.
2. **Viabilidad de datos:** ¿hay fuente y responsable de actualización? Si no, queda en pausa.
3. **Alineación:** ¿aporta a la contención de los estudiantes o a reducir barreras logísticas?
4. **Valor para el usuario:** frecuencia de uso y cuánto resuelve.
5. **Esfuerzo viable:** diseño y programación dentro del tiempo disponible.
6. **Priorización MoSCoW:** Must, Should, Could, Won't.

Una función sin fuente de datos ni responsable no puede ser Must.

## Funciones

| Función | Prioridad | Detalle |
|---|---|---|
| Horario del campus | Must | Estado abierto/cerrado en el inicio; horario semanal y excepciones en "Horario completo". Carga: admin. |
| Novedades | Must | Noticias y eventos. Una novedad destacada aparece en el inicio. Campo "destino": General o Campus Live. Carga: admin. |
| Inscripción a eventos con cupo | Should | Sin cuenta: nombre, apellido y teléfono. Un teléfono puede inscribir a varias personas (ej.: hermanos); el par nombre + teléfono es único por evento, comparando el nombre sin mayúsculas, tildes ni espacios de más. No se pide DNI (minimización de datos, Ley 25.326 art. 4). Datos borrados después del evento. |
| Buffet | Must | Carta y precios siempre visibles. Botón de pedido por WhatsApp (wa.me) activo solo dentro del horario cargado por el buffet; fuera de horario, aviso "cerrado, abre a las X". Interruptor "Cerrado hoy" que se restablece solo al día siguiente. Menú del día: Could. |
| Campus Live | Must (pedido por la Municipalidad) | Reproductor dentro de la app (sin reproducción automática), programación cargada a mano y 1 o 2 novedades exclusivas. Estado "en vivo" por API de YouTube, consultada por el servidor cada 15 minutos. |
| Horarios de colectivos | Should | Solo Parada Campus. En pausa por F2. Detalle debajo de la tabla. |

**Descartadas:** mapa interno, cuentas de estudiantes, últimas transmisiones.

**Horarios de colectivos:**

- Alcance reducido a una sola parada: Parada Campus. No se relevan otras paradas, no hay selector de parada ni parada recordada.
- Cada pasada muestra: hora estimada, línea, destino y empresa. No se distingue ida o vuelta: el Campus está en el centro, entre Wanda, Pto. Esperanza y Pto. Libertad, y al estudiante solo le importa hacia dónde va el colectivo.
- Modelo de datos: salida desde la terminal + minutos hasta el Campus (un valor por recorrido). Si la fuente publica directamente la hora de pasada por el Campus, se carga esa hora.
- Justificación: planificar la salida del campus. No es orientación dentro del campus (eso lo resuelve la señalética).
- Reducción consciente: no sirve para consultar otras paradas.
- Sigue en pausa por F2 (fuente y responsable sin confirmar).

## Navegación

- Barra inferior: Inicio, Colectivos, Buffet, Eventos y Stream (en la arquitectura de información figuraban como Novedades y Campus Live). Ícono + texto. Si se descarta Colectivos, quedan 4.
- Pestaña Stream en vivo (sin punto rojo: lo reemplazan el ícono animado y la etiqueta "En vivo"):
  - Activación: `app/data/stream.json` (`enVivo`); `?vivo=1` / `?vivo=0` lo fuerza. La barra recibe `data-en-vivo="true"` en todas las pantallas, esté o no activa la pestaña.
  - Ícono: `<svg>` en línea con `stroke="currentColor"` y partes `centro`, `onda-1` (arcos interiores) y `onda-2` (arcos exteriores). Las demás pestañas siguen con máscara.
  - Animación solo CSS, fluida: un único `@keyframes` de 1,4 s ease-in-out sobre `stroke` (se enciende al 10 %, se mantiene hasta el 35 %, se apaga al 60 %), con desfase de 250 ms entre centro, onda-1 y onda-2 y `fill-mode: backwards`. 3 ciclos (terminan a los 4,7 s); después todo el ícono queda fijo en `--estado-en-vivo`. Para ajustar la velocidad se toca solo el desfase; el ciclo va en proporción. Con `prefers-reduced-motion: reduce`, directamente fijo en rojo. `?animar=siempre` (solo pruebas) repite sin límite e ignora reduced-motion.
  - Texto: la etiqueta pasa de "Stream" a "En vivo", con el color y el peso de la pestaña (nunca en rojo: no llega al contraste). `aria-label` del enlace: "Stream, en vivo ahora".
  - Modo demo (`"modoDemo": true` en `app/data/config.json`, para presentaciones): la barra recibe `data-demo="true"` y la animación es continua e ignora reduced-motion. En producción, `modoDemo: false`.
- Tocar la sección en la que ya estás: no pasa nada.
- Volver regresa a la pantalla de origen. Desde la pantalla principal de una sección, regresa al Inicio. Desde el Inicio, sale de la app.
- Cambiar de sección con la barra no se acumula en el historial de Volver (el botón atrás del navegador debe respetar esto).
- Atajos del Inicio (próximo colectivo, novedad destacada, En vivo ahora): Volver regresa al Inicio.
- Desde "Inscripción confirmada", Volver regresa al detalle del evento, no al formulario.
- Enlaces externos (WhatsApp, YouTube) se indican con ícono de enlace externo.
- Panel: dirección aparte (`/panel`), menú según el rol, Volver regresa al inicio del panel, sesión vencida pide iniciar sesión y vuelve a la pantalla en la que estaba.

## Estados a diseñar en wireframes

- Campus cerrado y horario especial.
- Sin más colectivos hoy.
- Buffet cerrado y producto sin stock.
- Cupo completo.
- Persona ya anotada.
- Error de envío.
- Sin transmisión en vivo.
- Error de campo en el panel.

## Requerimientos no funcionales

- Sin registro ni login para consultar.
- Liviana, pensada para datos móviles limitados.
- Acceso directo a la información más consultada.
- Panel de carga simple para personal sin conocimientos técnicos.
- Accesibilidad según WCAG 2.2.
- Usar "horarios programados" o "estimados", nunca "tiempo real", salvo que exista una fuente automatizada.
- El reproductor no se reproduce automáticamente (datos móviles).
- Datos personales mínimos, con aviso de uso.
- Permisos por rol aplicados en el servidor.
- La clave de la API de YouTube queda en el servidor, nunca en el código de la app.
- Fecha de "última actualización" visible en precios y colectivos.

## Decisiones técnicas

- **Diseño:** Figma.
- **Backend:** obligatorio, con autenticación por los roles.
- **API de YouTube:** la búsqueda tiene un cupo de 100 consultas por día; por eso la programación se carga a mano.
- **Stack y estructura de carpetas:** frontend definido en "Código de la app". El stack del backend se decide en la etapa 7.
- **Figma MCP:** para leer diseños de Figma y pasarlos a código.
- **Playwright MCP:** para probar la app en navegador (celular, conexión lenta) en la etapa de testing.
- **Skill Impeccable:** usarla solo como auditor y corrector (audit, critique, harden, clarify, adapt, optimize, polish). No usar bolder, overdrive, delight ni animate. Las decisiones visuales salen de Figma y de la marca del campus, no de la skill.
- **Skill emil-design-eng:** solo para el pulido final de transiciones, respetando prefers-reduced-motion.

## Pendientes clave

- Líneas de colectivo que pasan por el campus, empresas y si publican horarios.
- Hosting y dominio a largo plazo: quién los paga (fuera del alcance del proyecto).
- Turnos y horarios confirmados del campus.
- Novedades: agregar al inventario el campo "Imagen: descripción" (texto alternativo, WCAG 1.1.1), cargado por Admin.
- Decisiones a validar en el test: pestaña "Live", tarjeta Live en segundo lugar del Inicio, tarjetas del Inicio tocables enteras.

## Instrucciones de interacción

- Responder solo lo pedido. No generar ideas, textos largos ni código no solicitados.
- Verificar la información y el código antes de afirmarlos. Cero suposiciones.
- Ser crítico: corregir errores de lógica de diseño o programación con fundamentos, sin halagos.
- Explicar los errores de forma simple, directa y técnica.
- Tono empático, directo y serio.
- Sin relleno conversacional.
- Al corregir código, mostrar solo el bloque modificado y marcar lo que no cambia con `// ... código existente ...`.
- Ante tareas extensas, proponer primero un esquema breve y preguntar qué desarrollar.
- En textos de diseño, usar viñetas o párrafos cortos.

## Documentación

- Inventario de contenidos (vigente): https://docs.google.com/spreadsheets/d/1fChj3B5jwjhQJagW3sqGoWAqUAAX3ArWnE9qBIoiN6Y/edit?gid=588683704#gid=588683704
- FigJam de la etapa 3 (mapas, flujos y navegación): https://www.figma.com/board/vsJ75rbz2edxVHa8HHgNhi
- Especificación de wireframes: `docs/wireframes.md`.
- Sistema tipográfico (roles, variables, pendientes en Figma): `docs/sistema-tipografico.md`.
- Cómo abrir la app en local, parámetros de prueba (`?hora=`, `?fecha=`, `?vivo=`…) y modo demo: `README.md`.
- El archivo de Figma tiene las páginas Componentes, Referencias UI (inspiración para la etapa 5) y Decisiones (decisiones con motivo y qué validar en el test).

## Código de la app

- **Stack:** HTML semántico + CSS + JavaScript sin librerías ni frameworks. Código en `/app`.
- **Layout:** mobile-first a 360 px. Columna centrada de 480 px como máximo, con cortes en 600 y 1024 px.
- **Colores:** solo con las variables de `app/css/tokens.css`, nunca hexadecimales escritos a mano.
- **WCAG 2.2:** contraste de 4,5:1 en texto y 3:1 en íconos, foco visible y áreas táctiles de 44 px como mínimo.
- **Íconos:** de línea de 1,5 px con extremos redondeados.
- **Fuentes:** Rustica desde el proyecto de Adobe Fonts (`use.typekit.net/mun5wrn.css`; para la entrega hace falta licencia web propia) e Inter desde Google Fonts (400 y 500).
- **Tipografía:** usar solo los roles y variables de `docs/sistema-tipografico.md`. Si un texto de Figma no coincide con un rol, aplicar el rol que corresponde según la sección 2 y avisar.
- **Rojo:** `--estado-en-vivo` y `--buffet-rojo` solo en íconos, puntos y fondos sin texto. Fondo rojo con texto blanco o texto rojo: `--estado-en-vivo-texto` o `--buffet-rojo-accesible` (apuntan a `--rojo-accesible`, 4,67:1).
- **Módulos compartidos:** `reloj.js` (fecha y hora del campus, parámetros de prueba, carga de JSON, modo demo), `horario.js` (horarios del campus, del buffet y de los colectivos), `dialogo.js` (ventanas `<dialog>`), `en-vivo.js` (estado en vivo de la barra), `lettering.js` (lettering animado de los encabezados), `imagenes.js` (srcset de las fotos WebP), `agendar.js` ("Agendar" sin menú: .ics en iPhone y iPad, Google Calendar en el resto; `?calendario=ics|google` lo fuerza), `novedades-datos.js` (qué eventos y noticias se muestran, etiquetas y cupo; Inicio y Eventos), `eventos-comun.js` (cupo con personas y botón volver de los detalles), `eventos-filtros.js` (estado de los filtros de Eventos), `inscripciones.js` (reglas de la inscripción, funciones puras, y guardado local reemplazable por el servidor), `pedido-texto.js` (mensaje de WhatsApp del Buffet). No repetir lógica entre pantallas.
- **Transiciones entre pantallas:** View Transitions entre documentos (`css/transiciones.css`). `js/transiciones.js` va en el `<head>` de todas las páginas como script clásico (sin `defer` ni `module`) y asigna en `pagereveal` el tipo `hacia-derecha` o `hacia-izquierda` según el orden de la barra (por defecto, `hacia-derecha`). El fondo de cada página es `div.fondo` (primer hijo de `body`, `view-transition-name: fondo`); el contenido es `entrada` y, en la página vieja, `salida`. 650 ms con `cubic-bezier(0.3, 0, 0, 1)`; con reduced-motion, fundido de 150 ms.
- **Lettering de encabezados:** SVG en línea, copia de `app/assets/<seccion>-header.svg` (grupo `letras`, trazados `trazo` y `trazo-t` con stroke, en orden de escritura). Se dibujan los trazos visibles (sin máscara: descubría partes vecinas antes de tiempo), en el color de las letras y con el grosor promedio de las letras (2 × área / perímetro; cada pantalla define `color` y `--lettering-grosor`: Buffet 4.5, Stream 5.1): `trazo` en 3 s y después `trazo-t` en 0,4 s, con `cubic-bezier(0.45, 0, 0.55, 1)` y `stroke-dasharray` 1.01. Al terminar, fundido de 150 ms de los trazos a `letras` (que empieza en opacidad 0). Una vez por sesión y por pantalla (`sessionStorage`; si falla, estático), estático con reduced-motion, en cada visita en modo demo o con `?animar=siempre`. Arranca al terminar la transición de entrada a la pantalla, si la hay.
- **Fotos:** WebP en `app/assets/img/`, con el ancho en el nombre (`foto-720.webp` y `foto-360.webp`), menos de 150 KB cada una, con `srcset`, `width` y `height`, y `loading="lazy"` fuera de la primera pantalla. Los originales, en `originales/` (no se sube).
- **Inscripción a eventos (MVP):** simulada en `localStorage`; el cupo que se muestra suma las inscripciones del navegador. Formulario: nombre y apellido, teléfono (10 dígitos) y consentimiento; sin escuela ni curso (datos mínimos).
- **Pruebas:** `node --test` (`node:test`, sin dependencias), en `tests/`.
- **Datos de prueba:** en JSON dentro de `/app/data`.
