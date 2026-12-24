import { REGIONES } from '../component/bodyRegions'

/*
  Que musculos trabaja un entrenamiento o una rutina, por zona del dibujo del
  cuerpo. Sin React ni pedidos. Cuenta el musculo principal de cada ejercicio;
  los escritos a mano no tienen musculo y se cuentan aparte.
*/

const REGION_DE = Object.fromEntries(
    Object.entries(REGIONES).flatMap(([id, r]) => r.muscles.map(m => [m, id])))

/** Zonas del dibujo que trabaja un ejercicio del catalogo: { principal, otras } */
export const regionesDe = (ejercicio) => {
    const principal = REGION_DE[ejercicio?.primaryMuscle] ?? null
    const otras = [...new Set((ejercicio?.secondaryMuscles || []).map(m => REGION_DE[m]))].filter(id => id && id !== principal)
    return { principal, otras }
}

// Las que se avisan como "sin entrenar": las chicas (antebrazos, aductores…)
// ya trabajan de costado y marcarlas todas las semanas seria ruido.
export const PRINCIPALES = ['pecho', 'dorsales', 'hombros', 'biceps', 'triceps', 'abdomen', 'gluteos', 'cuadriceps', 'isquios', 'gemelos']

/**
 * Series por zona en los dias pedidos, de la mas trabajada a la menos.
 * zonas: [{ id, series, ejercicios: [{ name, series }] }]
 */
export const musculosDe = (sesiones, dias) => {
    const zonas = {}
    let sinMusculo = 0
    for (const sesion of sesiones) {
        if (!dias.includes(sesion.localDate)) continue
        for (const log of sesion.logs || []) {
            const series = log.completedSets || 0
            if (series < 1) continue
            const id = REGION_DE[log.exercise?.primaryMuscle]
            if (!id) { sinMusculo += series; continue }
            zonas[id] ??= { id, series: 0, ejercicios: {} }
            zonas[id].series += series
            zonas[id].ejercicios[log.name] = (zonas[id].ejercicios[log.name] || 0) + series
        }
    }
    return {
        sinMusculo,
        zonas: Object.values(zonas)
            .map(z => ({ ...z, ejercicios: Object.entries(z.ejercicios).map(([name, series]) => ({ name, series })) }))
            .sort((a, b) => b.series - a.series),
    }
}

/** Intensidad por series en la semana: 0 nada, 1 poco, 2 medio, 3 desde 10 series. */
export const nivelSemanal = (series) => (!series ? 0 : series < 5 ? 1 : series < 10 ? 2 : 3)

/** Zonas de una rutina, de la que mas series lleva a la que menos: [{ id, series }] */
export const zonasDeRutina = (ejercicios = []) => {
    const zonas = {}
    for (const e of ejercicios) {
        const id = REGION_DE[e.exercise?.primaryMuscle]
        if (id) zonas[id] = (zonas[id] || 0) + (Number(e.series) || 1)
    }
    return Object.entries(zonas).map(([id, series]) => ({ id, series })).sort((a, b) => b.series - a.series)
}
