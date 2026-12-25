import { formatWeight } from '../../../services/format'
import { seriesHechas } from '../../../component/workout/setsModel'

/** Series de un ejercicio: las hechas y las que hay que mostrar en total. */
export const contarSeries = (ejercicio, fila) => {
    const hechas = fila ? seriesHechas(fila) : 0
    return { hechas, total: Math.max(parseInt(ejercicio.series) || 0, hechas, 1) }
}

/** "40 kg · 3 × 6-10" */
export const textoPlan = (e) => {
    const peso = formatWeight(e.weight, e.unit)
    return `${peso ? `${peso} · ` : ''}${e.series} × ${e.repetitions}`
}
