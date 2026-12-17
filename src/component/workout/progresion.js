/*
  ¿Toca subir el peso de este ejercicio?

  Mira lo que hiciste la vez pasada contra lo que dice el plan y propone un
  peso nuevo en dos casos:

    1. Levantaste mas que el plan: el plan dice 60 y la vez pasada hiciste
       una serie con 62,5. Se propone 62,5, que ya demostraste.
    2. Completaste todo al peso del plan y llegaste al tope de repeticiones
       en todas las series (plan "8-10" y hiciste 10, 10, 10, 10). Es la
       "doble progresion" de siempre: se suma el salto minimo (2,5 kg o
       5 lb). Necesita las reps anotadas; sin ellas no se adivina.

  Devuelve { peso, motivo } con el peso como se escribe aca ("62,5"), o null.
  Funcion pura, sin React.
*/
import { convertirPeso, unidad } from './setsModel'

const aNumero = (w) => {
    const n = Number(String(w ?? '').replace(',', '.').trim())
    return Number.isFinite(n) && n > 0 ? n : null
}
const conComa = (n) => String(Math.round(n * 100) / 100).replace('.', ',')

/** "8-10" -> 10, "12" -> 12, "al fallo" -> null. */
export const repsTope = (repetitions) => {
    const ns = String(repetitions ?? '').match(/\d+/g)
    return ns ? Math.max(...ns.map(Number)) : null
}

export const sugerirPeso = (plan, ultimo) => {
    const pesoPlan = aNumero(plan?.weight)
    if (!pesoPlan || !ultimo) return null

    const u = unidad(plan.unit)
    const deLaVezPasada = unidad(ultimo.unit)

    // Pesos de la vez pasada, llevados a la unidad del plan.
    const series = (ultimo.setWeights?.length ? ultimo.setWeights : [ultimo.weight])
        .map(w => aNumero(deLaVezPasada === u ? w : convertirPeso(w, deLaVezPasada, u)))
    if (series.length === 0 || series.some(n => n === null)) return null

    const mejor = Math.max(...series)
    if (mejor > pesoPlan + 0.01) {
        return { peso: conComa(mejor), motivo: 'heavier' }
    }

    // Doble progresion: todas las series planeadas, al peso del plan y al tope.
    const planeadas = parseInt(plan.series) || 0
    const tope = repsTope(plan.repetitions)
    const reps = (ultimo.setReps || []).map(r => parseInt(r))
    const completo = planeadas > 0 && series.length >= planeadas && series.every(n => n >= pesoPlan - 0.01)
    const alTope = tope !== null && reps.length >= series.length && reps.every(r => Number.isFinite(r) && r >= tope)
    if (completo && alTope) {
        return { peso: conComa(pesoPlan + (u === 'lb' ? 5 : 2.5)), motivo: 'reps' }
    }
    return null
}
