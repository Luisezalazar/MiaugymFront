/*
  Cambios del entrenamiento de hoy: ejercicios reemplazados (la maquina
  estaba ocupada) y sumados. La rutina guardada no se toca.

  Van aparte del plan y no encima: asi el plan se puede volver a pedir al
  servidor sin perderlos, y deshacer un cambio es borrar su entrada.

  Los sumados van siempre al final, para que los indices de lo que ya
  registraste no se muevan. Sin React.
*/

/** Lo que se ve en pantalla: el plan con los reemplazos, mas los sumados. */
export const aplicarCambios = (plan, cambios = {}, agregados = []) =>
    [...plan.map((e, i) => cambios[i] ?? e), ...agregados]

/* Si ya lo hiciste alguna vez, arranca del peso de la ultima vez. */
const base = (ex, ultimo) => ({
    // Sin id: no es una fila de la rutina, no hay nada que actualizar en ella.
    name: ex.name,
    exerciseId: ex.id ?? null,
    exercise: ex.slug
        ? { slug: ex.slug, primaryMuscle: ex.primaryMuscle, frameCount: ex.frameCount, equipment: ex.equipment }
        : null,
    weight: String(ultimo?.weight ?? ''),
    unit: ultimo?.unit || 'kg',
})

/** Reemplazo: otro ejercicio, con las series y repeticiones del original. */
export const reemplazoDe = (original, ex, ultimo = null) => ({
    ...base(ex, ultimo),
    series: original.series,
    repetitions: original.repetitions,
    enLugarDe: original.name,
})

/** Ejercicio de mas: lo planeado la ultima vez, o 3 x 8-12. */
export const ejercicioSumado = (ex, ultimo = null) => ({
    ...base(ex, ultimo),
    series: ultimo?.plannedSets || 3,
    repetitions: ultimo?.repetitions || '8-12',
    sumado: true,
})

/** Saca la posicion i de un mapa por indice y corre las siguientes un lugar. */
export const sinIndice = (mapa, i) => Object.fromEntries(
    Object.entries(mapa)
        .map(([k, v]) => [Number(k), v])
        .filter(([k]) => k !== i)
        .map(([k, v]) => [k > i ? k - 1 : k, v]))
