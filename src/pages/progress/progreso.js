import { sumarDias } from '../../services/localDate'
import { convertirPeso, unidad } from '../../component/workout/setsModel'
import { semanaDe } from '../home/inicio'

/* Cuentas de la pantalla de Progreso. Sin React ni pedidos. */

export const seriesDe = (sesion) => (sesion.logs || []).reduce((n, l) => n + (l.completedSets || 0), 0)

const sumar = (sesiones, dias) => {
    const elegidas = sesiones.filter(s => dias.includes(s.localDate))
    return {
        dias: new Set(elegidas.map(s => s.localDate)).size,
        series: elegidas.reduce((n, s) => n + seriesDe(s), 0),
        volumen: elegidas.reduce((n, s) => n + (s.volume || 0), 0),
    }
}

/*
  Esta semana contra la pasada, las dos hasta el mismo dia: un jueves contra
  la semana pasada entera siempre daria que vas peor.
*/
export const compararSemanas = (sesiones, hoy) => {
    const dias = semanaDe(hoy).filter(d => d <= hoy)
    return { esta: sumar(sesiones, dias), pasada: sumar(sesiones, dias.map(d => sumarDias(d, -7))) }
}

const numero = (peso) => Number(String(peso ?? '').replace(',', '.').trim())

/*
  Cuanto subio un record sobre lo mejor de antes, en la unidad del record. null
  si no hay un registro anterior: la primera vez no le ganaste a nada.
*/
export const mejoraDeRecord = (record, sesiones) => {
    const u = unidad(record.unit)
    const previos = sesiones
        .filter(s => s.localDate < record.localDate)
        .flatMap(s => s.logs || [])
        .filter(l => l.name === record.name && l.completedSets > 0)
        .map(l => numero(convertirPeso(l.weight, unidad(l.unit), u)))
        .filter(n => n > 0)
    if (!previos.length) return null
    const mejora = Math.round((record.weight - Math.max(...previos)) * 10) / 10
    return mejora > 0 ? mejora : null
}

/** Los records mas nuevos primero; mismo dia, el mas pesado. */
export const ordenarRecords = (records) => [...records].sort((a, b) =>
    (b.localDate || '').localeCompare(a.localDate || '') || b.weightKg - a.weightKg)
