/*
  Equipos del catalogo que no llevan peso: el ejercicio se hace con el
  cuerpo (fondos, dominadas, flexiones, saltos al cajon). Ahi el formulario
  no pide kg: si queres sumar lastre, igual podes escribirlo.
*/
const SIN_PESO = new Set(['Bodyweight', 'Pull-up Bar', 'Doorway', 'Wall', 'Chair', 'Towel', 'Box', 'Bench', 'Stability Ball'])

export const esCorporal = (equipment) => SIN_PESO.has(String(equipment ?? ''))

/* Mover el cursor a un campo despues de que React lo dibuje. */
export const enfocar = (id) => {
    setTimeout(() => {
        const el = document.getElementById(id)
        if (!el) return
        el.focus({ preventScroll: true })
        el.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }, 60)
}
