// Filtros de la pantalla Eventos: un solo objeto de estado y transiciones puras (sin DOM).
// eventos.js dibuja siempre a partir de este estado.
//
//   vista:          "todo" | "eventos" | "noticias" (el chip activo)
//   dia:            fecha AAAA-MM-DD elegida en la franja, o null
//   vistaAnterior:  la vista que había antes de elegir un día (para volver al quitarlo)
//
// Reglas:
//   Todo       quita el filtro de día y muestra eventos y noticias. Siempre.
//   Eventos    solo eventos; se combina con el filtro de día.
//   Noticias   solo noticias; oculta la franja y quita el filtro de día.
//   Día        filtra ese día; si la vista era Todo o Noticias, pasa a Eventos.
//              El mismo día otra vez quita el filtro y vuelve a la vista anterior.

export const VISTAS = ['todo', 'eventos', 'noticias'];

export const estadoInicial = (vista = 'todo') => ({
  vista: VISTAS.includes(vista) ? vista : 'todo',
  dia: null,
  vistaAnterior: null,
});

export function elegirVista(estado, vista) {
  if (vista === 'eventos') return { ...estado, vista };
  // Todo y Noticias quitan el filtro de día.
  return { vista, dia: null, vistaAnterior: null };
}

export function tocarDia(estado, fecha) {
  if (estado.dia === fecha) return quitarDia(estado);
  return {
    vista: 'eventos',
    dia: fecha,
    // Si ya había un día elegido, se conserva la vista de antes de elegirlo.
    vistaAnterior: estado.dia === null ? estado.vista : estado.vistaAnterior,
  };
}

export function quitarDia(estado) {
  return { vista: estado.vistaAnterior ?? estado.vista, dia: null, vistaAnterior: null };
}

// Qué se ve con este estado.
export function visibles({ vista, dia }) {
  const conEventos = vista !== 'noticias';
  return {
    dias: conEventos,
    eventosDelDia: conEventos && dia !== null,
    eventos: conEventos && dia === null, // destacado, "Esta semana" y "Más adelante"
    noticias: vista !== 'eventos' && dia === null,
  };
}
