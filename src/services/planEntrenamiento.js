/*
  Plan de entrenamiento: plantillas de rutina segun los dias por semana, y
  series / repeticiones / descanso segun el objetivo y el nivel.

  Lo usan el cuestionario inicial (para armar las rutinas) y la guia (para
  mostrarlas). Es orientativo: un punto de partida razonable, no una receta.

  Cada ejercicio va con el slug del catalogo: el back lo traduce al id y la
  rutina queda con su ilustracion y su historial. Los nombres son los mismos
  del catalogo.
*/

// --- Ejercicios -----------------------------------------------------------

// c: compuesto (multiarticular, va primero y con menos repeticiones).
const E = {
    sentadilla: { slug: 'squat', es: 'Sentadilla', en: 'Squat', c: true },
    banca: { slug: 'bench-press', es: 'Press de banca plano', en: 'Bench Press', c: true },
    jalon: { slug: 'lat-pulldown', es: 'Jalón al pecho', en: 'Lat Pulldown', c: true },
    pressHombro: { slug: 'seated-dumbbell-press', es: 'Press de hombros sentado con mancuernas', en: 'Dumbbell Seated Shoulder Press', c: true },
    curlFemoral: { slug: 'leg-curl', es: 'Curl femoral', en: 'Leg Curl' },
    plancha: { slug: 'plank', es: 'Plancha', en: 'Plank', tiempo: true },
    rumano: { slug: 'romanian-deadlift', es: 'Peso muerto rumano', en: 'Romanian Deadlift', c: true },
    inclinado: { slug: 'incline-dumbbell-press', es: 'Press inclinado con mancuernas', en: 'Incline Dumbbell Press', c: true },
    remoPolea: { slug: 'seated-row', es: 'Remo sentado en polea', en: 'Seated Cable Row', c: true },
    prensa: { slug: 'leg-press', es: 'Prensa de piernas', en: 'Leg Press', c: true },
    lateral: { slug: 'lateral-raise', es: 'Elevación lateral', en: 'Lateral Raise' },
    curl: { slug: 'bicep-curl', es: 'Curl de bíceps', en: 'Bicep Curl' },
    triceps: { slug: 'tricep-pushdown', es: 'Extensión de tríceps en polea', en: 'Tricep Pushdown' },
    bulgara: { slug: 'bulgarian-split-squat', es: 'Sentadilla búlgara', en: 'Bulgarian Split Squat', c: true },
    pressMaquina: { slug: 'machine-chest-press', es: 'Press de pecho en máquina', en: 'Machine Chest Press', c: true },
    remoMancuerna: { slug: 'one-arm-dumbbell-row', es: 'Remo a una mano con mancuerna', en: 'One-Arm Dumbbell Row', c: true },
    hipThrust: { slug: 'hip-thrust', es: 'Empuje de cadera', en: 'Hip Thrust', c: true },
    facePull: { slug: 'face-pull', es: 'Face pull', en: 'Face Pull' },
    rodillas: { slug: 'hanging-knee-raise', es: 'Elevación de rodillas colgado', en: 'Hanging Knee Raise' },
    remoBarra: { slug: 'barbell-row', es: 'Remo con barra', en: 'Barbell Row', c: true },
    gemelos: { slug: 'standing-calf-raise', es: 'Elevación de talones de pie', en: 'Standing Calf Raise' },
    martillo: { slug: 'hammer-curl', es: 'Curl martillo', en: 'Hammer Curl' },
    tricepsNuca: { slug: 'overhead-tricep-extension', es: 'Extensión de tríceps sobre la cabeza', en: 'Overhead Tricep Extension' },
    extension: { slug: 'leg-extension', es: 'Extensión de cuádriceps', en: 'Leg Extension' },
    femoralSentado: { slug: 'seated-leg-curl', es: 'Curl femoral sentado', en: 'Seated Leg Curl' },
    gemelosSentado: { slug: 'seated-calf-raise', es: 'Elevación de talones sentado', en: 'Seated Calf Raise' },
    abdPolea: { slug: 'cable-crunch', es: 'Abdominal en polea', en: 'Cable Crunch' },
}

// --- Rutinas sueltas -------------------------------------------------------

const R = {
    fullA: { es: 'Cuerpo completo A', en: 'Full body A', ej: [E.sentadilla, E.banca, E.jalon, E.pressHombro, E.curlFemoral, E.gemelos, E.plancha] },
    fullB: { es: 'Cuerpo completo B', en: 'Full body B', ej: [E.rumano, E.inclinado, E.remoPolea, E.prensa, E.lateral, E.curl, E.triceps] },
    fullC: { es: 'Cuerpo completo C', en: 'Full body C', ej: [E.bulgara, E.pressMaquina, E.remoMancuerna, E.hipThrust, E.facePull, E.gemelosSentado, E.rodillas] },
    torsoA: { es: 'Torso A', en: 'Upper A', ej: [E.banca, E.remoBarra, E.pressHombro, E.jalon, E.curl, E.triceps] },
    piernaA: { es: 'Pierna A', en: 'Lower A', ej: [E.sentadilla, E.rumano, E.prensa, E.curlFemoral, E.gemelos, E.plancha] },
    torsoB: { es: 'Torso B', en: 'Upper B', ej: [E.inclinado, E.remoPolea, E.pressMaquina, E.lateral, E.martillo, E.tricepsNuca, E.facePull] },
    piernaB: { es: 'Pierna B', en: 'Lower B', ej: [E.hipThrust, E.bulgara, E.extension, E.femoralSentado, E.gemelosSentado, E.rodillas] },
    empuje: { es: 'Empuje (pecho, hombro, tríceps)', en: 'Push (chest, shoulders, triceps)', ej: [E.banca, E.pressHombro, E.inclinado, E.lateral, E.triceps, E.tricepsNuca] },
    tiron: { es: 'Tirón (espalda, bíceps)', en: 'Pull (back, biceps)', ej: [E.jalon, E.remoBarra, E.remoPolea, E.facePull, E.curl, E.martillo] },
    piernas: { es: 'Piernas', en: 'Legs', ej: [E.sentadilla, E.rumano, E.prensa, E.curlFemoral, E.extension, E.gemelos, E.abdPolea] },
}

/*
  Division segun dias por semana. `repite` avisa que las mismas rutinas se
  hacen dos veces en la semana (en vez de crear seis rutinas casi iguales).
*/
export const DIVISIONES = {
    1: { id: 'full', rutinas: [R.fullA] },
    2: { id: 'full', rutinas: [R.fullA, R.fullB] },
    3: { id: 'full', rutinas: [R.fullA, R.fullB, R.fullC] },
    4: { id: 'upperLower', rutinas: [R.torsoA, R.piernaA, R.torsoB, R.piernaB] },
    5: { id: 'pplUL', rutinas: [R.empuje, R.tiron, R.piernas, R.torsoA, R.piernaA] },
    6: { id: 'ppl', rutinas: [R.empuje, R.tiron, R.piernas], repite: true },
    7: { id: 'ppl', rutinas: [R.empuje, R.tiron, R.piernas], repite: true },
}

// --- Series, repeticiones y descanso ---------------------------------------

/*
  c = compuestos, a = accesorios. descanso en segundos entre series (es lo
  que usa el temporizador de la rutina). Menos de 60 rinde un poco menos, y
  pasando los 90 no hay diferencia para ganar musculo (Singer y otros, 2024).
*/
export const ESQUEMAS = {
    strength: { c: { series: 4, reps: '4-6' }, a: { series: 3, reps: '8-10' }, descanso: 150 },
    muscle: { c: { series: 4, reps: '6-10' }, a: { series: 3, reps: '10-12' }, descanso: 90 },
    lose: { c: { series: 3, reps: '8-12' }, a: { series: 3, reps: '12-15' }, descanso: 90 },
    health: { c: { series: 3, reps: '8-12' }, a: { series: 2, reps: '12-15' }, descanso: 75 },
}

const ajustePorNivel = { beginner: -1, intermediate: 0, advanced: 1 }

/**
 * Con 5 dias o mas cada musculo ya se repite mucho: va una serie menos por
 * ejercicio grande. Sin eso, seis dias daban mas de 25 series semanales de
 * espalda y brazos, y pasando las 20 casi no suma.
 */
export const esquemaPara = (objetivo, nivel, dias) => {
    const base = ESQUEMAS[objetivo] || ESQUEMAS.muscle
    const delta = (ajustePorNivel[nivel] ?? 0) - (dias >= 5 ? 1 : 0)
    // Con 6 a 8 repeticiones ya se gana fuerza, y para aprender es mas seguro que con 4.
    const reps = objetivo === 'strength' && nivel === 'beginner' ? '6-8' : base.c.reps
    // Principiante: una serie menos (minimo 2). Avanzado: una mas solo en los
    // compuestos, que es donde rinde.
    return {
        c: { reps, series: Math.max(2, base.c.series + delta) },
        a: { ...base.a, series: Math.max(2, base.a.series + Math.min(0, delta)) },
        descanso: base.descanso,
    }
}

/**
 * Rutinas listas para mandar a /routine/createRoutine.
 * @returns {{ name, duration, routineExercise: [] }[]}
 */
export const armarPlan = ({ dias, objetivo, nivel, lang = 'es' }) => {
    const n = Math.min(7, Math.max(1, Number(dias) || 3))
    const division = DIVISIONES[n]
    const esquema = esquemaPara(objetivo, nivel, n)
    return division.rutinas.map(r => ({
        name: r[lang] || r.es,
        duration: esquema.descanso,
        routineExercise: r.ej.map(e => {
            const s = e.c ? esquema.c : esquema.a
            return {
                name: e[lang] || e.es,
                slug: e.slug,
                exerciseId: null,
                weight: '',
                unit: 'kg',
                series: s.series,
                // La plancha va por tiempo, no por repeticiones.
                repetitions: e.tiempo ? '30-45 s' : s.reps,
            }
        }),
    }))
}

// --- Dias de la semana -----------------------------------------------------

// Orden de lunes a domingo (0 = domingo, como Date.getDay()).
export const SEMANA = [1, 2, 3, 4, 5, 6, 0]

/*
  Dias sugeridos para cada cantidad. Con varias opciones, la primera es la
  que se elige sola; las demas se ofrecen como atajo (ej. 5 dias con
  descanso a mitad de semana).
*/
export const DIAS_SUGERIDOS = {
    1: [[1]],
    2: [[1, 4], [2, 5]],
    3: [[1, 3, 5], [2, 4, 6]],
    4: [[1, 2, 4, 5], [1, 3, 5, 6]],
    5: [[1, 2, 3, 4, 5], [1, 2, 4, 5, 6], [1, 2, 3, 5, 6]],
    6: [[1, 2, 3, 4, 5, 6]],
    7: [[0, 1, 2, 3, 4, 5, 6]],
}

export const OBJETIVOS = ['lose', 'muscle', 'strength', 'health']
export const NIVELES = ['beginner', 'intermediate', 'advanced']
