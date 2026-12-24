import { REGIONES } from '../component/bodyRegions'

/*
  Reglas de "Crear rutina" paso a paso. Sin React ni pedidos: que zonas trae
  cada atajo, en que orden se ofrecen los ejercicios y con que series arrancan.
*/

export const ATAJOS = {
    push: ['pecho', 'hombros', 'triceps'],
    pull: ['dorsales', 'trapecio', 'biceps'],
    legs: ['cuadriceps', 'isquios', 'gluteos', 'gemelos'],
    upper: ['pecho', 'dorsales', 'hombros', 'biceps', 'triceps'],
    full: ['pecho', 'dorsales', 'hombros', 'cuadriceps', 'isquios', 'abdomen'],
}

/** Atajo que tiene exactamente esas zonas, o null. */
export const atajoDe = (zonas) => Object.keys(ATAJOS)
    .find(k => ATAJOS[k].length === zonas.length && ATAJOS[k].every(z => zonas.includes(z))) ?? null

// Los basicos de cada zona, en el orden en que conviene ofrecerlos: el
// catalogo viene alfabetico y arrancaba con variantes raras.
const BASICOS = {
    pecho: ['bench-press', 'incline-dumbbell-press', 'machine-chest-press', 'cable-fly', 'push-up', 'pec-deck'],
    hombros: ['seated-dumbbell-press', 'lateral-raise', 'overhead-press', 'machine-shoulder-press', 'cable-lateral-raise', 'arnold-press'],
    biceps: ['bicep-curl', 'hammer-curl', 'ez-bar-curl', 'incline-dumbbell-curl', 'cable-curl', 'preacher-curl'],
    antebrazos: ['wrist-curl', 'reverse-curl', 'farmer-carry', 'wrist-extension'],
    abdomen: ['plank', 'crunch', 'cable-crunch', 'hanging-knee-raise', 'russian-twist', 'dead-bug'],
    cuadriceps: ['squat', 'leg-press', 'leg-extension', 'bulgarian-split-squat', 'goblet-squat', 'walking-lunge'],
    aductores: ['hip-adduction-machine', 'cable-standing-hip-adduction'],
    gemelos: ['standing-calf-raise', 'seated-calf-raise', 'leg-press-calf-raise', 'single-leg-calf-raise'],
    trapecio: ['face-pull', 'shrug', 'dumbbell-shrug', 'prone-y-raise'],
    deltoidesPosterior: ['rear-delt-fly', 'reverse-pec-deck', 'cable-rear-delt-fly', 'bent-over-rear-delt-raise'],
    triceps: ['tricep-pushdown', 'overhead-tricep-extension', 'skull-crusher', 'rope-tricep-pushdown', 'dip', 'close-grip-bench-press'],
    dorsales: ['lat-pulldown', 'barbell-row', 'seated-row', 'pull-up', 'one-arm-dumbbell-row', 'close-grip-lat-pulldown'],
    lumbares: ['back-extension', 'deadlift', 'superman'],
    gluteos: ['hip-thrust', 'glute-bridge', 'cable-kickback', 'hip-abduction-machine', 'dumbbell-hip-thrust', 'curtsy-lunge'],
    isquios: ['romanian-deadlift', 'leg-curl', 'seated-leg-curl', 'lying-leg-curl', 'dumbbell-romanian-deadlift'],
}

// Mueven varias articulaciones: van con mas series y menos repeticiones.
const COMPUESTO = /press(?!down)|squat|deadlift|row$|pull-up|chin-up|pulldown|lunge|hip-thrust|^dip$|-dip$|step-up|push-up|rack-pull|good-morning/

// 0 los basicos, 1 el resto, 2 cardio y estiramientos (no son de una rutina de fuerza).
const puesto = (e) => (e.isStretch || e.equipment === 'Cardio' ? 2 : 1)

/** Ejercicios de cada zona elegida, los basicos primero: [{ id, ejercicios }] */
export const porZona = (catalogo, zonas) => zonas.map(id => {
    const basicos = BASICOS[id] || []
    const lugar = (e) => { const i = basicos.indexOf(e.slug); return i === -1 ? basicos.length + puesto(e) : i }
    return {
        id,
        ejercicios: catalogo
            .filter(e => REGIONES[id].muscles.includes(e.primaryMuscle))
            .map((e, i) => ({ e, i }))
            // Empate: queda el orden alfabetico con el que vino.
            .sort((a, b) => lugar(a.e) - lugar(b.e) || a.i - b.i)
            .map(x => x.e),
    }
})

/** Series y repeticiones de arranque. `esquema` sale de esquemaPara(). */
export const valoresPara = (ejercicio, esquema) => {
    if (ejercicio.exerciseType === 'distance_duration') return { series: 1, repetitions: '10 min' }
    if (ejercicio.exerciseType === 'duration') return { series: esquema.a.series, repetitions: '30-45 s' }
    const s = COMPUESTO.test(ejercicio.slug || '') ? esquema.c : esquema.a
    return { series: s.series, repetitions: s.reps }
}

/** Opciones de descanso en segundos, con la sugerida incluida. 0 = sin cronometro. */
export const opcionesDescanso = (actual) => [...new Set([0, 60, 90, 120, 180, actual])].sort((a, b) => a - b)

export const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
