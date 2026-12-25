import { pesoNumero } from '../../services/peso'
import { fechaLocal } from '../../services/localDate'

/*
  Cuentas de la pantalla de Peso: entra lo que devolvio el servidor y sale lo
  que se muestra. Sin React ni pedidos.
*/

/** Los registros del mas nuevo al mas viejo, con el peso en kg y el dia local. */
export const ordenar = (goals) => goals
    .map(g => ({ ...g, kg: g.weightKg ?? pesoNumero(g.weight), dia: fechaLocal(new Date(g.date)) }))
    .sort((a, b) => new Date(b.date) - new Date(a.date))

/** Cuanto cambio cada registro contra el anterior: id -> kg. */
export const cambiosDe = (registros) => {
    const conPeso = registros.filter(r => r.kg)
    return new Map(conPeso.slice(0, -1).map((r, i) => [r.id, Math.round((r.kg - conPeso[i + 1].kg) * 10) / 10]))
}

/** Un punto por dia para el grafico: si te pesaste dos veces vale la ultima. */
export const puntosDe = (registros) => {
    const porDia = new Map()
    for (const r of registros) if (r.kg && !porDia.has(r.dia)) porDia.set(r.dia, r.kg)
    return [...porDia].map(([localDate, weight]) => ({ localDate, weight, unit: 'kg' })).reverse()
}

/** Todas las fotos, de la mas nueva a la mas vieja, con el dia y el peso de su registro. */
export const fotosDe = (registros) => registros.flatMap(r =>
    (r.images || []).map(img => ({ id: img.id, url: img.url, registroId: r.id, dia: r.dia, date: r.date, kg: r.kg })))

/** "12 dic", con el año solo si no es el actual. */
export const fechaCorta = (dia, lang) => new Date(`${dia}T12:00:00`).toLocaleDateString(
    lang === 'es' ? 'es-AR' : 'en-US',
    { day: 'numeric', month: 'short', ...(dia.slice(0, 4) === fechaLocal().slice(0, 4) ? {} : { year: 'numeric' }) })
