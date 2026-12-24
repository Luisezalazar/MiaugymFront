/*
  Lectura de la etiqueta de un alimento. Funciones puras, como calories.js:
  la pantalla solo traduce y dibuja.
*/
const numero = (v) => {
    const texto = String(v ?? '').trim().replace(',', '.')
    return texto === '' ? null : Number(texto)
}

/** Devuelve { campo: codigo } con lo que falta o no puede ser. */
export const validarAlimento = ({ calories, protein, sugar, portion }) => {
    const errores = {}
    const kcal = numero(calories), prot = numero(protein), azucar = numero(sugar), gramos = numero(portion)

    // Las dos dividen: con 0 o vacias el resultado era NaN o infinito.
    for (const [campo, n] of [['calories', kcal], ['portion', gramos]]) {
        if (n === null) errores[campo] = 'required'
        else if (!(n > 0) || !Number.isFinite(n)) errores[campo] = 'positive'
    }
    if (prot === null) errores.protein = 'required'
    else if (!(prot >= 0) || !Number.isFinite(prot)) errores.protein = 'positive'
    if (azucar !== null && (!(azucar >= 0) || !Number.isFinite(azucar))) errores.sugar = 'positive'

    // Margen por el redondeo de las etiquetas.
    if (Object.keys(errores).length === 0 && (prot + (azucar ?? 0)) * 4 > kcal * 1.15 + 5) {
        errores.calories = 'low'
    }
    return errores
}

/** Porcentajes y veredicto. `tono`: good, warn, bad o neutral. */
export const analizarAlimento = ({ calories, protein, sugar, portion }) => {
    const kcal = numero(calories)
    const pctProteina = (numero(protein) * 4 / kcal) * 100
    const densidad = kcal / numero(portion)
    const filas = [{
        id: 'proteinPct',
        valor: `${pctProteina.toFixed(0)} %`,
        nota: pctProteina >= 25 ? 'vRichProtein' : pctProteina >= 15 ? 'vModProtein' : 'vLowProtein',
        tono: pctProteina >= 25 ? 'good' : pctProteina >= 15 ? 'warn' : 'neutral',
    }]
    if (numero(sugar) !== null) {
        const pct = (numero(sugar) * 4 / kcal) * 100
        filas.push({
            id: 'sugarPct',
            valor: `${pct.toFixed(0)} %`,
            nota: pct <= 10 ? 'vLowSugar' : pct <= 25 ? 'vModSugar' : 'vHighSugar',
            tono: pct <= 10 ? 'good' : pct <= 25 ? 'warn' : 'bad',
        })
    }
    // La densidad queda neutra: si conviene alta o baja depende del objetivo.
    filas.push({
        id: 'density',
        valor: `${densidad.toFixed(1)} kcal/g`,
        nota: densidad <= 1 ? 'vLowKcal' : densidad <= 3 ? 'vModKcal' : 'vHighKcal',
        tono: 'neutral',
    })
    return filas
}
