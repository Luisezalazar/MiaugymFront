import { fechaLocal } from '../../services/localDate'

/* Cuentas de la ficha de un ejercicio. Sin React ni pedidos. */

/** Tope de registros que devuelve el servidor. */
export const TOPE = 100

const numero = (v) => {
    const n = Number(String(v ?? '').replace(',', '.').trim())
    return Number.isFinite(n) && n > 0 ? n : null
}

/** Las repeticiones de la mejor serie de un registro, o null si no las anotaste. */
const mejorSerie = (registro) => {
    const reps = (registro.setReps || []).map(numero).filter(Boolean)
    return reps.length ? Math.max(...reps) : null
}

/*
  Que se mide: el peso y, si nunca le pusiste, las repeticiones. Los que van
  por tiempo no tienen ninguno de los dos: queda solo la lista.
*/
export const medir = (historial, tipo) => {
    const hechos = historial.filter(r => r.completedSets > 0)
    const vacio = { medida: null, puntos: [], mejor: null }
    if (hechos.some(r => numero(r.weight))) return { ...vacio, medida: 'peso', puntos: hechos }
    if (tipo === 'duration' || tipo === 'distance_duration') return vacio
    const puntos = hechos
        .map(r => ({ localDate: r.localDate, weight: mejorSerie(r) }))
        .filter(p => p.weight)
    if (!puntos.length) return vacio
    // Con empate queda la primera vez que llegaste: ahi fue el record.
    const mejor = puntos.reduce((a, b) => (b.weight > a.weight || (b.weight === a.weight && b.localDate < a.localDate) ? b : a))
    return { medida: 'reps', puntos, mejor }
}

/** El año solo si no es este: "24 dic", "3 mar 2025". */
export const fechaCorta = (iso, lang) => {
    const corta = new Date(`${iso}T12:00:00`).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'short' })
    return iso.slice(0, 4) === fechaLocal().slice(0, 4) ? corta : `${corta} ${iso.slice(0, 4)}`
}
