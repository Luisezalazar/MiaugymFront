/*
  Fecha local del usuario como "YYYY-MM-DD".

  El servidor corre en UTC. Si la racha se calculara con la fecha del servidor,
  un entrenamiento a las 22h en Argentina quedaria registrado al dia siguiente
  y la racha se cortaria sola. Por eso el cliente manda SU fecha.

  No se usa toISOString(): esa convierte a UTC, que es justo lo que hay que
  evitar.
*/
export const fechaLocal = (date = new Date()) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
}

/** Suma (o resta) dias a una fecha "YYYY-MM-DD" y devuelve otra igual. */
export const sumarDias = (iso, dias) => {
    const [y, m, d] = iso.split('-').map(Number)
    // UTC para que el horario de verano no corra el resultado un dia.
    const t = new Date(Date.UTC(y, m - 1, d))
    t.setUTCDate(t.getUTCDate() + dias)
    return `${t.getUTCFullYear()}-${String(t.getUTCMonth() + 1).padStart(2, '0')}-${String(t.getUTCDate()).padStart(2, '0')}`
}

/** Dias que van de una fecha a otra (positivo si `hasta` es posterior). */
export const diasEntre = (desde, hasta) => {
    const utc = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Date.UTC(y, m - 1, d) }
    return Math.round((utc(hasta) - utc(desde)) / 86400000)
}

/** Dia de la semana de una fecha "YYYY-MM-DD": 0 domingo … 6 sabado. */
export const diaDeSemana = (iso) => {
    const [y, m, d] = iso.split('-').map(Number)
    return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}
