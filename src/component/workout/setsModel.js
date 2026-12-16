/*
  Logica del editor de series, sin React: separada del componente para que
  Vite pueda recargarlo en caliente y para poder probarla sola.

  Una "fila" es un ejercicio en el formulario:
    { name, exerciseId, slug, pesoPlan, unidad, plannedSets, repetitions,
      series: [{ peso, hecha, editada, original? }] }
*/

export const esNumerico = (w) =>
    String(w ?? '').trim() === '' || /^\d+([.,]\d+)?$/.test(String(w).trim())

/* ---------- Unidades ---------- */

export const UNIDADES = ['kg', 'lb']
const LB_A_KG = 0.45359237

/** "lb"/"lbs" -> "lb"; cualquier otra cosa -> "kg". Igual que el servidor. */
export const unidad = (u) => (/^lbs?$/i.test(String(u ?? '').trim()) ? 'lb' : 'kg')

const aNumero = (w) => Number(String(w ?? '').replace(',', '.').trim())
const conComa = (n) => String(n).replace('.', ',')

/*
  Convierte un peso escrito de una unidad a otra, redondeado a lo que se
  puede cargar: medio kilo o una libra. Lo que no es numero ("corporal")
  queda igual.
*/
export const convertirPeso = (peso, de, a) => {
    if (de === a || !esNumerico(peso) || String(peso).trim() === '') return peso
    const n = aNumero(peso)
    const convertido = a === 'lb' ? n / LB_A_KG : n * LB_A_KG
    const paso = a === 'lb' ? 1 : 0.5
    return conComa(Math.round(convertido / paso) * paso)
}

/*
  Cambiar la unidad de un ejercicio.

  Las series que siguen con el valor del plan, que es un peso real, se
  convierten (60 kg -> 132 lb) para que tengas la referencia en la unidad de
  la maquina. Lo que escribiste (y lo que se copio de lo que escribiste) no
  se toca: si pusiste 135 mirando una maquina en libras, ese numero ya esta
  en libras.
*/
export const cambiarUnidad = (fila, nueva) => {
    const actual = unidad(fila.unidad)
    if (actual === nueva) return fila
    return {
        ...fila,
        unidad: nueva,
        pesoPlan: convertirPeso(fila.pesoPlan, actual, nueva),
        series: fila.series.map(s => (s.editada || s.copiada ? s : { ...s, peso: convertirPeso(s.peso, actual, nueva) })),
    }
}

/* ---------- Series ---------- */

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
            // copiada: el valor ya no es el del plan sino algo que escribiste.
            return { ...serie, peso: valor, copiada: true }
        }
        return serie
    }),
})

export const agregarSerie = (fila) => {
    const ultima = fila.series[fila.series.length - 1]
    return {
        ...fila,
        series: [...fila.series, {
            peso: ultima?.peso ?? fila.pesoPlan,
            hecha: true,
            editada: false,
            copiada: Boolean(ultima?.editada || ultima?.copiada),
        }],
    }
}

/* ---------- Armar y guardar ---------- */

/*
  Fila nueva a partir del ejercicio de la rutina.

  Cuantas series se marcan como hechas: si usaste el contador, eso manda (es
  lo que hiciste de verdad); si no lo tocaste, todas las planeadas.

  La unidad: la que usaste la vez pasada en ese ejercicio (si la maquina esta
  en libras, la proxima vez tambien), y si no hay historial, la del plan.
  Si la unidad no coincide con la del plan, se arranca del peso de la vez
  pasada, que ya esta en esa unidad.
*/
export const filaDesdePlan = (ejercicio, contador = 0, ultimo = null) => {
    const plan = parseInt(ejercicio.series) || 0
    const unidadPlan = unidad(ejercicio.unit)
    const unidadUsada = ultimo ? unidad(ultimo.unit) : unidadPlan

    let peso = String(ejercicio.weight ?? '').trim()
    if (unidadUsada !== unidadPlan) {
        peso = String(ultimo.setWeights?.[0] ?? ultimo.weight ?? convertirPeso(peso, unidadPlan, unidadUsada)).trim()
    }

    const hechas = contador > 0 ? contador : plan
    const total = Math.max(plan, contador, 1)
    return {
        name: ejercicio.name,
        exerciseId: ejercicio.exerciseId ?? null,
        slug: ejercicio.exercise?.slug ?? null,
        pesoPlan: peso,
        unidad: unidadUsada,
        plannedSets: plan,
        repetitions: String(ejercicio.repetitions ?? ''),
        series: Array.from({ length: total }, (_, s) => ({ peso, hecha: s < hechas, editada: false })),
    }
}

/* Fila del formulario -> registro que espera el servidor. */
export const aRegistro = (f) => {
    const setWeights = f.series.filter(s => s.hecha).map(s => String(s.peso).trim())
    return {
        name: f.name,
        exerciseId: f.exerciseId,
        setWeights,
        unit: unidad(f.unidad),
        // El servidor los deriva de setWeights; van igual por si no se hizo
        // ninguna serie (setWeights vacio).
        weight: f.pesoPlan,
        completedSets: setWeights.length,
        plannedSets: f.plannedSets,
        repetitions: f.repetitions,
    }
}

export const seriesHechas = (f) => f.series.filter(s => s.hecha).length
