/*
  Formato del peso de un ejercicio.

  El campo se guarda como texto libre y en la base conviven tres formas:
    "40"        -> le falta la unidad
    "60kg"      -> ya la trae, no hay que duplicarla
    "corporal"  -> no lleva unidad (peso corporal, banda, etc.)

  Por eso no alcanza con concatenar " kg": solo se agrega cuando el valor es
  un numero pelado, y si ya venia con la unidad se normaliza el espaciado.
*/
export const formatWeight = (weight) => {
    const raw = String(weight ?? '').trim()
    if (!raw) return ''

    // Numero solo: "40" / "7,5" / "7.5"
    if (/^\d+([.,]\d+)?$/.test(raw)) return `${raw} kg`

    // Numero con la unidad pegada o mal espaciada: "60kg" / "60 KGS"
    const conUnidad = /^(\d+([.,]\d+)?)\s*kgs?$/i.exec(raw)
    if (conUnidad) return `${conUnidad[1]} kg`

    // Cualquier otra cosa se muestra tal cual: "corporal", "banda", etc.
    return raw
}

/**
 * Resumen corto del peso de cada serie.
 *
 *   ["60","60","60"]   -> "60 kg × 3"
 *   ["60","60","62,5"] -> "60 · 60 · 62,5 kg"
 *   ["corporal","corporal"] -> "corporal × 2"
 *
 * Si todas son iguales se agrupan: es el caso mas comun y repetir el mismo
 * numero cuatro veces no dice nada.
 */
export const formatSets = (setWeights) => {
    const series = (setWeights || []).map(w => String(w ?? '').trim()).filter(Boolean)
    if (series.length === 0) return ''

    const numerico = (w) => /^\d+([.,]\d+)?$/.test(w)
    const todasIguales = series.every(w => w === series[0])

    if (todasIguales) {
        const peso = numerico(series[0]) ? `${series[0]} kg` : series[0]
        return series.length === 1 ? peso : `${peso} × ${series.length}`
    }
    const todasNumericas = series.every(numerico)
    return todasNumericas ? `${series.join(' · ')} kg` : series.join(' · ')
}
