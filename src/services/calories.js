/*
  Gasto diario en reposo (Mifflin-St Jeor) y validacion de los datos. El plan
  segun el objetivo se arma en nutricion.js.

  Funcion pura, separada de la pantalla: asi se puede probar sin montar React
  y la formula queda en un solo lugar.
*/

export const FACTORES_ACTIVIDAD = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    intense: 1.725,
    veryIntense: 1.9,
}

/*
  Rangos aceptados. Mifflin-St Jeor esta validada en adultos: fuera de estos
  valores el resultado deja de ser confiable, y ademas un "800" en edad casi
  siempre es un error de tipeo, no un dato real.
*/
export const LIMITES = {
    age: { min: 15, max: 100 },
    weight: { min: 30, max: 300 },
    height: { min: 120, max: 230 },
}

/**
 * Valida el formulario. Devuelve un objeto { campo: codigoDeError } vacio si
 * todo esta bien. Los codigos se traducen en la pantalla.
 */
export const validar = ({ gender, age, weight, height, activity }) => {
    const errores = {}

    // Sin esto, un sexo sin elegir caia en la rama femenina en silencio:
    // 257 kcal de diferencia para un varon de 80 kg, sin ningun aviso.
    if (gender !== 'male' && gender !== 'female') errores.gender = 'required'
    if (!(activity in FACTORES_ACTIVIDAD)) errores.activity = 'required'

    for (const [campo, valor] of Object.entries({ age, weight, height })) {
        const texto = String(valor ?? '').trim()
        if (texto === '') { errores[campo] = 'required'; continue }

        const n = Number(texto.replace(',', '.'))
        const { min, max } = LIMITES[campo]
        if (!Number.isFinite(n) || n < min || n > max) errores[campo] = 'range'
    }

    return errores
}

/** Lo que gasta el cuerpo en reposo, en kcal por dia. */
export const calcularBasal = ({ gender, age, weight, height }) => {
    const num = (v) => Number(String(v).replace(',', '.'))
    const base = 10 * num(weight) + 6.25 * num(height) - 5 * num(age)
    return gender === 'male' ? base + 5 : base - 161
}
