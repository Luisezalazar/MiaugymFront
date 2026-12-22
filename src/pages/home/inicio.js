import { sumarDias, diaDeSemana } from '../../services/localDate'
import { firmaDe, leerBorrador } from '../../services/workoutDraft'

/*
  Cuentas de la pantalla de inicio. Sin React ni pedidos: entra lo que
  devolvio el servidor y sale lo que se muestra.
*/

export const mayuscula = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1)

/* "Empuje (pecho, hombro, triceps)": lo del parentesis va en un renglon chico. */
export const partirNombre = (nombre) => {
    const m = /^(.+?)\s*\((.+)\)$/.exec(nombre)
    return m ? [m[1], mayuscula(m[2])] : [nombre, '']
}

/** Los siete dias de la semana de `hoy`, de lunes a domingo. */
export const semanaDe = (hoy) => {
    const lunes = sumarDias(hoy, -((diaDeSemana(hoy) + 6) % 7))
    return Array.from({ length: 7 }, (_, i) => sumarDias(lunes, i))
}

/** Del entrenamiento mas nuevo al mas viejo; mismo dia, por hora de cierre. */
const masNuevaPrimero = (a, b) =>
    b.localDate.localeCompare(a.localDate) || new Date(b.finishedAt) - new Date(a.finishedAt)

/*
  Que rutina toca. La app no sabe que rutina va cada dia, asi que propone la
  que sigue a la ultima que hiciste, en el orden en que las creaste, y al
  llegar al final vuelve a la primera.
*/
export const rutinaQueSigue = (rutinas, sesiones) => {
    const orden = rutinas.filter(r => r.routineExercise?.length > 0).sort((a, b) => a.id - b.id)
    if (orden.length === 0) return null
    const ultima = [...sesiones].sort(masNuevaPrimero).find(s => orden.some(r => r.id === s.routineId))
    if (!ultima) return orden[0]
    return orden[(orden.findIndex(r => r.id === ultima.routineId) + 1) % orden.length]
}

/** Rutina con un entrenamiento a medio hacer en este dispositivo, o null. */
export const rutinaEmpezada = (rutinas) => rutinas
    .map(rutina => ({ rutina, borrador: leerBorrador(rutina.id, firmaDe(rutina.routineExercise || [])) }))
    .filter(x => x.borrador)
    .sort((a, b) => new Date(b.borrador.startedAt) - new Date(a.borrador.startedAt))[0]?.rutina ?? null

/** Lo ultimo que entrenaste hoy, o null. */
export const sesionDeHoy = (sesiones, hoy) =>
    sesiones.filter(s => s.localDate === hoy).sort(masNuevaPrimero)[0] ?? null

/** Proximo dia de entreno despues de hoy ("YYYY-MM-DD"). Sin dias fijos, null. */
export const proximoEntreno = (hoy, diasFijos) => {
    if (!diasFijos?.length) return null
    for (let i = 1; i <= 7; i++) {
        const dia = sumarDias(hoy, i)
        if (diasFijos.includes(diaDeSemana(dia))) return dia
    }
    return null
}

/*
  Avance hacia la meta de peso, desde el primer registro. Sirve para subir y
  para bajar: si te alejas de la meta queda en 0, nunca negativo.
*/
export const avancePeso = ({ inicial, actual, meta }) => {
    if (!actual || !meta) return null
    const falta = Math.round(Math.abs(meta - actual) * 10) / 10
    const total = meta - inicial
    const llego = falta === 0 || (total > 0 && actual >= meta) || (total < 0 && actual <= meta)
    if (llego) return { falta: 0, llego: true, porcentaje: 100 }
    const porcentaje = total === 0 ? 0 : Math.round(Math.min(1, Math.max(0, (actual - inicial) / total)) * 100)
    return { falta, llego: false, porcentaje }
}
