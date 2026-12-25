/*
  Cuanto gasta una persona por dia, y validacion de los datos. El plan segun
  el objetivo se arma en nutricion.js.

  Funcion pura, separada de la pantalla: asi se puede probar sin montar React
  y la formula queda en un solo lugar.
*/

/*
  Gasto total: ecuaciones de las Academias Nacionales de EE. UU. y Canada
  (2023), hechas midiendo el gasto real de miles de personas.
  [base, edad, altura en cm, peso en kg] para poca, algo, bastante y mucha
  actividad. Antes era el reposo x 1,2 a 1,9: al que se mueve poco le daba
  unas 400 a 600 kcal de menos, y encima se le restaba el deficit.
*/
const GASTO = {
    male: [[753.07, -10.83, 6.5, 14.1], [581.47, -10.83, 8.3, 14.94], [1004.82, -10.83, 6.52, 15.91], [-517.88, -10.83, 15.61, 19.11]],
    female: [[584.9, -7.01, 5.72, 11.71], [575.77, -7.01, 6.6, 12.14], [710.25, -7.01, 6.54, 12.34], [511.83, -7.01, 9.07, 12.56]],
}
// Menos de 19: tienen las suyas, con las 20 kcal del crecimiento ya sumadas.
const GASTO_JOVEN = {
    male: [[-427.51, 3.68, 13.01, 13.15], [39.12, 3.68, 8.62, 20.28], [-368.19, 3.68, 12.66, 20.46], [-651.75, 3.68, 15.38, 23.25]],
    female: [[75.59, -22.25, 8.43, 17.07], [-277.54, -22.25, 12.77, 14.73], [-169.55, -22.25, 11.74, 18.34], [-689.59, -22.25, 18.22, 14.25]],
}

export const ACTIVIDADES = ['sedentary', 'moderate', 'intense', 'veryIntense']

/*
  Rangos aceptados. Fuera de estos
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
    if (!(ACTIVIDADES.includes(activity))) errores.activity = 'required'

    for (const [campo, valor] of Object.entries({ age, weight, height })) {
        const texto = String(valor ?? '').trim()
        if (texto === '') { errores[campo] = 'required'; continue }

        const n = Number(texto.replace(',', '.'))
        const { min, max } = LIMITES[campo]
        if (!Number.isFinite(n) || n < min || n > max) errores[campo] = 'range'
    }

    return errores
}

const num = (v) => Number(String(v).replace(',', '.'))

/** Lo que gasta en un dia entero, en kcal: comiendo eso, el peso no cambia. */
export const calcularGasto = ({ gender, age, weight, height, activity }) => {
    const [base, e, h, p] = (num(age) < 19 ? GASTO_JOVEN : GASTO)[gender][ACTIVIDADES.indexOf(activity)]
    return base + e * num(age) + h * num(height) + p * num(weight)
}

/** Lo que gasta el cuerpo en reposo (Mifflin-St Jeor), en kcal por dia. */
export const calcularBasal = ({ gender, age, weight, height }) => {
    const base = 10 * num(weight) + 6.25 * num(height) - 5 * num(age)
    return gender === 'male' ? base + 5 : base - 161
}
