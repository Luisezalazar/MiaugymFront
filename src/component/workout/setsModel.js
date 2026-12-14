/*
  Logica del editor de series, sin React: separada del componente para que
  Vite pueda recargarlo en caliente y para poder probarla sola.
*/

export const esNumerico = (w) =>
    String(w ?? '').trim() === '' || /^\d+([.,]\d+)?$/.test(String(w).trim())

/*
  Cambia una serie. Al cambiar el peso, las siguientes que no tocaste copian
  el valor: si subiste a 62,5 en la tercera y seguiste asi, se corrige una
  sola vez.
*/
export const cambiarSerie = (fila, s, campo, valor) => ({
    ...fila,
    series: fila.series.map((serie, si) => {
        if (si === s) {
            return campo === 'peso'
                ? { ...serie, peso: valor, editada: true }
                : { ...serie, [campo]: valor }
        }
        if (campo === 'peso' && si > s && !serie.editada) {
            return { ...serie, peso: valor }
        }
        return serie
    }),
})

export const agregarSerie = (fila) => {
    const ultima = fila.series[fila.series.length - 1]
    return {
        ...fila,
        series: [...fila.series, { peso: ultima?.peso ?? fila.pesoPlan, hecha: true, editada: false }],
    }
}

/* Fila del formulario -> registro que espera el servidor. */
export const aRegistro = (f) => {
    const setWeights = f.series.filter(s => s.hecha).map(s => String(s.peso).trim())
    return {
        name: f.name,
        exerciseId: f.exerciseId,
        setWeights,
        // El servidor los deriva de setWeights; van igual por si no se hizo
        // ninguna serie (setWeights vacio).
        weight: f.pesoPlan,
        completedSets: setWeights.length,
        plannedSets: f.plannedSets,
        repetitions: f.repetitions,
    }
}
