/*
  Equipos del catalogo que no llevan peso: el ejercicio se hace con el
  cuerpo (fondos, dominadas, flexiones, saltos al cajon). Ahi el formulario
  no pide kg: si queres sumar lastre, igual podes escribirlo.
*/
const SIN_PESO = new Set(['Bodyweight', 'Pull-up Bar', 'Doorway', 'Wall', 'Chair', 'Towel', 'Box', 'Bench', 'Stability Ball'])

export const esCorporal = (equipment) => SIN_PESO.has(String(equipment ?? ''))
