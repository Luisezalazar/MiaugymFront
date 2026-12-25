import { PLANES } from './mealPlans'

/*
  Que plato se muestra en cada comida. Cada dia trae el suyo; si pediste
  "otra idea", se guarda cuantos lugares te moviste, en este dispositivo.
*/
const clave = (userId) => `miaugym.comidas.${userId}`
const lugar = (plan, dia, comida) => `${plan}-${dia}-${comida}`

export const leerCambios = (userId) => {
    try { return JSON.parse(localStorage.getItem(clave(userId))) || {} } catch { return {} }
}

export const otraIdea = (userId, cambios, plan, dia, comida) => {
    const k = lugar(plan, dia, comida)
    const nuevos = { ...cambios, [k]: ((cambios[k] || 0) + 1) % PLANES[plan].comidas[comida].length }
    try { localStorage.setItem(clave(userId), JSON.stringify(nuevos)) } catch { /* queda solo en pantalla */ }
    return nuevos
}

/** [plato, ingredientes] de esa comida. */
export const platoDe = (cambios, plan, dia, comida, lang) => {
    const filas = PLANES[plan].comidas[comida]
    return filas[(dia + (cambios[lugar(plan, dia, comida)] || 0)) % filas.length][lang === 'es' ? 'es' : 'en']
}
