import { diaDeSemana, sumarDias } from '../../services/localDate'

/*
  Dias de entreno con los cambios puntuales: "el miercoles lo paso al sabado"
  o "el jueves queda libre". Los cambios vigentes llegan de getStats; la regla
  es la misma que usa el servidor para la racha (Back/src/services/streak.js).

    fijos:      dias de la semana que entrena (0 domingo … 6 sabado)
    cambios:    [{ date, movedTo }], movedTo null = libre
    entrenados: Set de fechas "YYYY-MM-DD"
*/

/** true si ese dia toca entrenar. Sin dias fijos nunca se sabe: false. */
export const tocaEntrenar = (dia, fijos, cambios = []) => {
    if (!fijos?.length || cambios.some(c => c.date === dia)) return false
    return fijos.includes(diaDeSemana(dia)) || cambios.some(c => c.movedTo === dia)
}

/** Dia de descanso seguro: libre o cambiado, o fuera de los dias fijos. */
export const esDescanso = (dia, fijos, cambios = []) =>
    cambios.some(c => c.date === dia) || (fijos.length > 0 && !tocaEntrenar(dia, fijos, cambios))

/** Proximo dia de entreno despues de hoy ("YYYY-MM-DD"). Sin dias fijos, null. */
export const proximoEntreno = (hoy, fijos, cambios = []) => {
    // Dos semanas: la que viene puede haber quedado toda libre.
    for (let i = 1; i <= 14; i++) {
        const dia = sumarDias(hoy, i)
        if (tocaEntrenar(dia, fijos, cambios)) return dia
    }
    return null
}

const rango = (desde, hasta) => {
    const dias = []
    for (let d = desde; d <= hasta; d = sumarDias(d, 1)) dias.push(d)
    return dias
}

/** Dias que se pueden cambiar, de una semana atras a una adelante. */
export const diasCambiables = ({ hoy, fijos, cambios, entrenados }) => {
    const primero = [...entrenados].sort()[0]
    return rango(sumarDias(hoy, -7), sumarDias(hoy, fijos.length ? 7 : 2)).filter(dia => {
        if (entrenados.has(dia)) return false
        if (cambios.some(c => c.date === dia)) return true
        // Antes del primer entrenamiento no faltaste a nada.
        if (dia < hoy && !(primero < dia)) return false
        return fijos.length === 0 || tocaEntrenar(dia, fijos, cambios)
    })
}

/** El ultimo dia que tocaba y no fuiste, en la semana que paso; o null. */
export const diaFaltado = ({ hoy, fijos, cambios, entrenados }) =>
    diasCambiables({ hoy, fijos, cambios, entrenados })
        .filter(d => d < hoy && tocaEntrenar(d, fijos, cambios)).at(-1) ?? null

/*
  A que dias se puede pasar: descansos de hoy en adelante, o uno ya pasado de
  la misma semana si ese dia entrenaste (fuiste el sabado y lo anotas despues).
*/
export const destinosDe = ({ dia, hoy, fijos, cambios, entrenados }) => {
    const otros = cambios.filter(c => c.date !== dia)
    const lunes = sumarDias(dia, -((diaDeSemana(dia) + 6) % 7))
    const hasta = [sumarDias(dia, 14), [sumarDias(dia, 10), sumarDias(hoy, 7)].sort()[1]].sort()[0]
    return rango(lunes, hasta).filter(d =>
        d !== dia
        && !tocaEntrenar(d, fijos, otros)
        && !otros.some(c => c.date === d || c.movedTo === d)
        && (d >= hoy || (fijos.length > 0 && entrenados.has(d)))
    ).slice(0, 8)
}
