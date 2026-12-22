/*
  Datos de la pantalla de cierre. Sin React: entra lo que se mando a guardar
  (y lo que respondio el servidor) y sale lo que se muestra.
*/

const MAX_MINUTOS = 4 * 60

/*
  Minutos desde que abriste la rutina. Un borrador retomado horas despues
  daria "7 h de entrenamiento": pasado un maximo razonable no se muestra.
*/
export const minutosDesde = (inicio, ahora = Date.now()) => {
    const min = Math.round((ahora - new Date(inicio).getTime()) / 60000)
    return min >= 1 && min <= MAX_MINUTOS ? min : null
}

/** 48 -> "48 min"; 75 -> "1 h 15"; 120 -> "2 h". */
export const formatoDuracion = (min) => {
    if (min < 60) return `${min} min`
    const resto = min % 60
    return resto ? `${Math.floor(min / 60)} h ${String(resto).padStart(2, '0')}` : `${min / 60} h`
}

/*
  `resumen` lo calcula el servidor, que tiene todo el historial. Falta sin
  conexion: ahi se muestra solo lo que se sabe en el dispositivo.
*/
export const armarCierre = ({ cuerpo, resumen = null, offline = false, ahora = Date.now() }) => ({
    nombre: cuerpo.routineName,
    minutos: cuerpo.startedAt ? minutosDesde(cuerpo.startedAt, ahora) : null,
    ejercicios: cuerpo.logs.length,
    series: cuerpo.logs.reduce((n, l) => n + l.completedSets, 0),
    kilos: resumen?.volume || null,
    records: resumen?.records || [],
    offline,
})
