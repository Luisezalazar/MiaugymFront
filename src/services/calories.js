/*
  Calculo de calorias diarias (Mifflin-St Jeor).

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

const DEFICIT_KCAL = 500
const SUPERAVIT_KCAL = 500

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

/**
 * Calcula mantenimiento, deficit y superavit.
 *
 * El deficit nunca baja del metabolismo basal: con un -500 fijo, a una mujer
 * de 45 kg y 60 años le recomendaba 612 kcal por dia, muy por debajo de lo
 * que su cuerpo gasta en reposo. `deficitAjustado` avisa a la pantalla que el
 * piso entro en juego, para explicarlo en vez de mostrar un numero raro.
 */
export const calcularCalorias = ({ gender, age, weight, height, activity }) => {
    const num = (v) => Number(String(v).replace(',', '.'))
    const kg = num(weight)
    const cm = num(height)
    const anios = num(age)

    const base = 10 * kg + 6.25 * cm - 5 * anios
    const bmr = gender === 'male' ? base + 5 : base - 161

    const maintenance = bmr * FACTORES_ACTIVIDAD[activity]
    const deficitBruto = maintenance - DEFICIT_KCAL
    const deficit = Math.max(deficitBruto, bmr)

    return {
        bmr,
        maintenance,
        deficit,
        plus: maintenance + SUPERAVIT_KCAL,
        deficitAjustado: deficit > deficitBruto,
    }
}
