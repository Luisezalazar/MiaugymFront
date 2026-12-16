/*
  Borrador del entrenamiento en curso.

  Ahora cada ejercicio se registra al terminarlo, no todo junto al final. Eso
  deja datos a mitad de camino durante una hora o mas, y en ese tiempo el
  celular bloquea la pantalla, el sistema cierra la pestaña o te llaman. Sin
  borrador, volver a la rutina arrancaba de cero.

  Se guarda en localStorage por rutina. Se descarta si:
    - empezo hace mas de 12 horas (es otro entrenamiento), o
    - la rutina cambio de ejercicios (los indices ya no corresponden).
*/

const PREFIJO = 'miaugym.draft.'
const VIGENCIA_MS = 12 * 60 * 60 * 1000

const clave = (routineId) => `${PREFIJO}${routineId}`

/** Huella de los ejercicios de la rutina, para saber si cambio. */
export const firmaDe = (exercises) => exercises.map(e => `${e.id ?? ''}:${e.name}`).join('|')

export const leerBorrador = (routineId, firma) => {
    try {
        const crudo = localStorage.getItem(clave(routineId))
        if (!crudo) return null
        const b = JSON.parse(crudo)
        const vigente = b && Date.now() - new Date(b.startedAt).getTime() < VIGENCIA_MS
        if (!vigente || b.firma !== firma) {
            localStorage.removeItem(clave(routineId))
            return null
        }
        return b
    } catch {
        return null
    }
}

export const guardarBorrador = (routineId, datos) => {
    try {
        localStorage.setItem(clave(routineId), JSON.stringify(datos))
    } catch (error) {
        console.error('No se pudo guardar el borrador del entrenamiento:', error)
    }
}

export const borrarBorrador = (routineId) => {
    try { localStorage.removeItem(clave(routineId)) } catch { /* nada que hacer */ }
}
