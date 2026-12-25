/*
  Logica del editor de series, sin React: separada del componente para que
  Vite pueda recargarlo en caliente y para poder probarla sola.

  Una "fila" es un ejercicio en el formulario:
    { name, exerciseId, slug, pesoPlan, unidad, plannedSets, repetitions,
      series: [{ peso, reps, hecha, editada, repsEditada, original? }] }

  `reps` son las repeticiones que hiciste en esa serie. Vacias = las
  planeadas: con un plan "8-10" no hay un numero que proponer, y obligarte a
  escribir algo en cada serie seria peor que no anotarlo.
*/

import { formatSets } from '../../services/format'
import { esCorporal } from './equipo'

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
/*
  Las repeticiones se copian igual que el peso: si en un plan "8-10" anotas
  10 en la primera, las demas pasan a 10 y solo corregis la que bajo.
*/
const MARCAS = {
    peso: { editada: 'editada', copiada: 'copiada' },
    reps: { editada: 'repsEditada', copiada: 'repsCopiada' },
}

export const cambiarSerie = (fila, s, campo, valor) => {
    const marca = MARCAS[campo]
    return {
        ...fila,
        series: fila.series.map((serie, si) => {
            if (si === s) {
                return marca
                    ? { ...serie, [campo]: valor, [marca.editada]: true }
                    : { ...serie, [campo]: valor }
            }
            if (marca && si > s && !serie[marca.editada]) {
                // copiada: el valor ya no es el del plan sino algo que escribiste.
                return { ...serie, [campo]: valor, [marca.copiada]: true }
            }
            return serie
        }),
    }
}

export const agregarSerie = (fila) => {
    const ultima = fila.series[fila.series.length - 1]
    return {
        ...fila,
        series: [...fila.series, {
            peso: ultima?.peso ?? fila.pesoPlan,
            reps: ultima?.reps ?? repsIniciales(fila.repetitions),
            hecha: true,
            editada: false,
            copiada: Boolean(ultima?.editada || ultima?.copiada),
        }],
    }
}

/*
  "+ Serie": la serie n (desde 1) queda marcada como hecha. Si te pasaste de
  lo planeado, se agrega una serie mas copiando la anterior.
*/
export const marcarSerie = (fila, n) => {
    let f = fila
    while (f.series.length < n) f = agregarSerie(f)
    return { ...f, series: f.series.map((s, i) => (i === n - 1 ? { ...s, hecha: true } : s)) }
}

/*
  "−": deshace la ultima serie hecha (se toco "+ Serie" sin querer). Si era
  una serie de mas, agregada al pasarte del plan, se saca en vez de dejarla
  vacia.
*/
export const desmarcarUltima = (fila) => desmarcarSerie(fila, fila.series.map(s => s.hecha).lastIndexOf(true))

/** Lo mismo con una serie puntual (indice desde 0). */
export const desmarcarSerie = (fila, i) => {
    if (i < 0) return fila
    if (i === fila.series.length - 1 && i >= Math.max(fila.plannedSets, 1)) {
        return { ...fila, series: fila.series.slice(0, -1) }
    }
    return { ...fila, series: fila.series.map((s, k) => (k === i ? { ...s, hecha: false } : s)) }
}

/** Indice de la serie que sigue: la primera sin hacer, o una mas al final. */
export const proximaSerie = (fila) => {
    const i = fila.series.findIndex(s => !s.hecha)
    return i < 0 ? fila.series.length : i
}

/* ---------- Armar y guardar ---------- */

/*
  Lo anotado hoy, por indice: ejercicios terminados y tambien los que quedaron
  a medias. Hacer 2 de 3 series y terminar el entrenamiento tiene que guardar
  esas dos: antes solo se guardaban los ejercicios cerrados y se perdian.
*/
export const filasDeHoy = (registros, parciales) => ({
    ...Object.fromEntries(Object.entries(parciales).filter(([, f]) => seriesHechas(f) > 0)),
    ...registros,
})

/* Plan "10" -> "10" para arrancar; un rango o un texto ("8-10", "al fallo") -> vacio. */
export const repsIniciales = (repetitions) => {
    const r = String(repetitions ?? '').trim()
    return /^\d+$/.test(r) ? r : ''
}

/*
  Ejercicio sin peso: el plan no tiene peso (fondos, flexiones, dominadas).
  Ahi no se piden kg ni la unidad de la maquina: lo que importa son las
  repeticiones. Si igual anotas un peso (lastre), vuelve a ser con peso.

  conPeso: el catalogo dice que es una maquina, barra o mancuernas. Sin peso
  en el plan solo falta anotarlo, no es un ejercicio con el cuerpo.
*/
export const sinPeso = (fila) =>
    !fila.conPeso && String(fila.pesoPlan ?? '').trim() === '' && fila.series.every(s => String(s.peso ?? '').trim() === '')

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
    // Plan sin peso: se propone el de la vez pasada, que es lo que se busca igualar.
    if (!peso) {
        const anterior = String(ultimo?.setWeights?.[0] ?? ultimo?.weight ?? '').trim()
        if (esNumerico(anterior)) peso = anterior
    }

    const hechas = contador > 0 ? contador : plan
    const total = Math.max(plan, contador, 1)
    return {
        name: ejercicio.name,
        exerciseId: ejercicio.exerciseId ?? null,
        slug: ejercicio.exercise?.slug ?? null,
        pesoPlan: peso,
        conPeso: Boolean(ejercicio.exercise?.equipment) && !esCorporal(ejercicio.exercise.equipment),
        unidad: unidadUsada,
        plannedSets: plan,
        repetitions: String(ejercicio.repetitions ?? ''),
        series: Array.from({ length: total }, (_, s) => ({
            peso, reps: repsIniciales(ejercicio.repetitions), hecha: s < hechas, editada: false,
        })),
    }
}

/* Fila del formulario -> registro que espera el servidor. */
export const aRegistro = (f) => {
    const hechas = f.series.filter(s => s.hecha)
    const setWeights = hechas.map(s => String(s.peso ?? '').trim())
    return {
        name: f.name,
        exerciseId: f.exerciseId,
        setWeights,
        setReps: hechas.map(s => String(s.reps ?? '').trim()),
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

/* Lo registrado en texto corto: "60×10 · 60×9 kg", "3×12 reps". '' si no hay nada que mostrar. */
export const resumenSeries = (f) => {
    const hechas = f.series.filter(s => s.hecha)
    return formatSets(hechas.map(s => s.peso), f.unidad, hechas.map(s => s.reps))
}
