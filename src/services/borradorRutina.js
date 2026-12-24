/*
  Cambios sin guardar de una rutina que se esta editando.

  Salir con "atras" del celular o por el menu perdia lo que estabas tocando.
  Quedan en localStorage, por usuario y rutina, hasta que guardes o los
  descartes. No sirven mas si la rutina cambio mientras tanto (retomarlos
  pisaria ese cambio) o si pasaron siete dias.
*/

const VIGENCIA_MS = 7 * 24 * 60 * 60 * 1000

const clave = (userId, rutinaId) => `miaugym.edicion.${userId}.${rutinaId}`

/** De como la guarda el back a como la usan las tarjetas. */
const aTarjeta = (ex) => ({
    clave: `r${ex.id}`,
    id: ex.id,
    name: ex.name,
    weight: String(ex.weight ?? ''),
    series: Math.max(1, parseInt(ex.series) || 1),
    repetitions: String(ex.repetitions ?? ''),
    unit: ex.unit || 'kg',
    // Sin el vinculo al catalogo se pierden las ilustraciones.
    exerciseId: ex.exerciseId ?? null,
    slug: ex.exercise?.slug ?? null,
    equipment: ex.exercise?.equipment ?? null,
    primaryMuscle: ex.exercise?.primaryMuscle ?? null,
})

/** Lo que se edita de una rutina: { nombre, descanso, ejercicios } */
export const edicionDe = (rutina) => ({
    nombre: rutina.name || '',
    descanso: Number(rutina.duration) || 0,
    ejercicios: (rutina.routineExercise || []).map(aTarjeta),
})

/** Huella de lo que se guarda, para saber si dos versiones son iguales. */
export const huella = ({ nombre, descanso, ejercicios }) => JSON.stringify([nombre, descanso,
    ejercicios.map(e => [e.id ?? null, e.name, e.exerciseId, e.weight, e.unit, e.series, e.repetitions])])

export const borrarEdicion = (userId, rutinaId) => {
    try { localStorage.removeItem(clave(userId, rutinaId)) } catch { /* nada que hacer */ }
}

export const guardarEdicion = (userId, rutinaId, base, edicion) => {
    try {
        localStorage.setItem(clave(userId, rutinaId), JSON.stringify({ base: huella(base), cuando: Date.now(), edicion }))
    } catch (error) {
        console.error('No se pudieron guardar los cambios de la rutina:', error)
    }
}

/** Los cambios sin guardar de esa rutina, o null. */
export const leerEdicion = (userId, rutina) => {
    try {
        const b = JSON.parse(localStorage.getItem(clave(userId, rutina.id)))
        if (!b) return null
        if (Date.now() - b.cuando < VIGENCIA_MS && b.base === huella(edicionDe(rutina)) && Array.isArray(b.edicion?.ejercicios)) return b.edicion
        borrarEdicion(userId, rutina.id)
    } catch { /* ilegible: como si no hubiera */ }
    return null
}
