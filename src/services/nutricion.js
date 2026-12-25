import { calcularBasal, FACTORES_ACTIVIDAD, validar } from './calories'
import { pesoNumero } from './peso'

/*
  Plan de nutricion: cuantas calorias, proteinas, hidratos y grasas por dia
  segun el objetivo. Sin React ni pedidos.

  De donde salen los valores (todo orientativo):
  - Volumen: 10-20 % sobre el mantenimiento; el que ya tiene experiencia, el
    minimo (Iraki y otros, 2019).
  - Proteina: 1,4-2 g/kg para quien entrena, y la parte alta en deficit
    (posicion de la ISSN, 2017).
  - Ritmo en deficit: hasta 0,5-1 % del peso por semana, para cuidar el
    musculo (Helms y otros, 2014).
  - Grasas: hasta 30 % de las calorias (OMS).
*/

export const PLANES_ID = ['deficit', 'recomp', 'surplus', 'maintenance']

const REGLAS = {
    deficit: { ajuste: -0.2, proteina: 2, ritmo: [0.005, 0.01] },
    recomp: { ajuste: -0.1, proteina: 2, ritmo: null },
    surplus: { ajuste: 0.1, proteina: 1.8, ritmo: [0.0025, 0.005] },
    maintenance: { ajuste: 0, proteina: 1.6, ritmo: null },
}
const TOPE_DEFICIT = 500
const GRASAS = 0.28
// Menos que esto (o que el gasto en reposo) no se sugiere sin un profesional.
const MINIMO = { male: 1500, female: 1200 }
// Aproximado: lo que hay que acumular de diferencia para mover un kilo.
const KCAL_POR_KG = 7700

/** El plan que corresponde al objetivo del cuestionario inicial. */
export const planDelPerfil = (perfil) =>
    ({ lose: 'deficit', muscle: 'surplus', strength: 'surplus', health: 'maintenance' })[perfil?.fitnessGoal] ?? 'maintenance'

/** Actividad sugerida segun los dias que entrena. */
export const actividadDelPerfil = (perfil) => {
    const d = perfil?.trainingDays
    return !d ? '' : d < 3 ? 'light' : d < 6 ? 'moderate' : 'intense'
}

const redondear = (n, a) => Math.round(n / a) * a

/**
 * { objetivo, kcal, proteina, hidratos, grasas, mantenimiento, basal, ritmo, aviso }
 *
 * objetivo es para que son estas calorias: con aviso 'menor' o 'bajo' son de
 * mantenimiento aunque se haya pedido otro.
 *
 * aviso:
 *   'menor'  tiene menos de 18: no se le arma un plan para comer de menos
 *   'bajo'   ya pesa poco para su altura: tampoco
 *   'piso'   el recorte quedaba por debajo del minimo razonable y se subio
 */
export const armarNutricion = (datos, objetivo, nivel) => {
    if (Object.keys(validar(datos)).length) return null
    const kg = pesoNumero(datos.weight)
    const metros = pesoNumero(datos.height) / 100
    const imc = kg / (metros * metros)
    const basal = calcularBasal(datos)
    const mantenimiento = basal * FACTORES_ACTIVIDAD[datos.activity]
    const regla = REGLAS[objetivo]
    const recorta = regla.ajuste < 0

    let aviso = recorta && pesoNumero(datos.age) < 18 ? 'menor' : recorta && imc < 18.5 ? 'bajo' : null
    let kcal = mantenimiento
    if (!aviso) {
        const ajuste = objetivo === 'surplus' && nivel === 'beginner' ? 0.15 : regla.ajuste
        kcal = mantenimiento + Math.max(-TOPE_DEFICIT, mantenimiento * ajuste)
        const piso = Math.min(mantenimiento, Math.max(basal, MINIMO[datos.gender]))
        if (recorta && kcal < piso) { kcal = piso; aviso = 'piso' }
    }

    // Con mucho peso de mas, la proteina por kilo daria de mas: se calcula
    // sobre el peso que corresponde a un IMC de 30.
    const kgProteina = Math.min(kg, 30 * metros * metros)
    const proteina = redondear(kgProteina * regla.proteina, 5)
    const grasas = redondear((kcal * GRASAS) / 9, 5)
    const hidratos = Math.max(0, redondear((kcal - proteina * 4 - grasas * 9) / 4, 5))
    // Con mucho peso, el recorte tiene tope y el minimo esperado baja con el.
    const esperado = Math.abs(kcal - mantenimiento) * 7 / KCAL_POR_KG
    const ritmo = regla.ritmo && !aviso && [Math.min(kg * regla.ritmo[0], esperado * 0.7), kg * regla.ritmo[1]]
    return {
        objetivo: aviso === 'menor' || aviso === 'bajo' ? 'maintenance' : objetivo,
        kcal: redondear(kcal, 10), proteina, hidratos, grasas,
        mantenimiento: redondear(mantenimiento, 10), basal: redondear(basal, 10),
        ritmo: ritmo ? ritmo.map(x => Math.round(x * 10) / 10) : null,
        aviso,
    }
}

/** Como se reparten las calorias del dia entre las comidas. */
export const REPARTO = { breakfast: 0.25, lunch: 0.35, snack: 0.15, dinner: 0.25 }

/* ---------- Si el peso se esta moviendo como se espera ---------- */

/**
 * Cuantos kg por semana cambio el peso en el ultimo mes, o null si faltan
 * datos. Es la recta que mejor pasa por los puntos y no "el ultimo menos el
 * primero": un dia con mas agua no cambia el resultado.
 *
 * puntos: [{ dia: dias desde una fecha cualquiera, kg }]
 */
export const ritmoReal = (puntos) => {
    if (puntos.length < 3) return null
    const xs = puntos.map(p => p.dia)
    if (Math.max(...xs) - Math.min(...xs) < 14) return null
    const mx = xs.reduce((a, b) => a + b) / xs.length
    const my = puntos.reduce((a, p) => a + p.kg, 0) / puntos.length
    const arriba = puntos.reduce((a, p) => a + (p.dia - mx) * (p.kg - my), 0)
    const abajo = xs.reduce((a, x) => a + (x - mx) ** 2, 0)
    return Math.round((arriba / abajo) * 70) / 10
}

/** 'bien', 'lento' o 'rapido' (los que buscan mover el peso); 'sube' o 'baja' (los que no). */
export const juzgarRitmo = (real, plan, objetivo, kg) => {
    if (plan.ritmo) {
        const avance = objetivo === 'deficit' ? -real : real
        const [min, max] = plan.ritmo
        return avance < min * 0.6 ? 'lento' : avance > max * 1.2 ? 'rapido' : 'bien'
    }
    const margen = kg * 0.003
    const margenAbajo = objetivo === 'recomp' ? kg * 0.005 : margen
    return real > margen ? 'sube' : real < -margenAbajo ? 'baja' : 'bien'
}

/* ---------- Lo que respondiste, guardado en este dispositivo ---------- */

const clave = (userId) => `miaugym.nutricion.${userId}`

export const leerDatos = (userId) => {
    try { return JSON.parse(localStorage.getItem(clave(userId))) || {} } catch { return {} }
}
export const guardarDatos = (userId, datos) => {
    try { localStorage.setItem(clave(userId), JSON.stringify(datos)) } catch { /* queda solo en pantalla */ }
}

/** Datos y plan de esta persona. El peso es siempre el ultimo que anoto. */
export const nutricionDe = (guardados, perfil) => {
    const datos = {
        gender: '', age: '', height: '', activity: actividadDelPerfil(perfil), ...guardados,
        weight: String(perfil?.currentWeight ?? guardados.weight ?? ''),
    }
    const objetivo = PLANES_ID.includes(guardados.objetivo) ? guardados.objetivo : planDelPerfil(perfil)
    // Sin haber confirmado los datos no hay plan, aunque el perfil alcance.
    return { datos, objetivo, plan: guardados.gender ? armarNutricion(datos, objetivo, perfil?.experience) : null }
}
