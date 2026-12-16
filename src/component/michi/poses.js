import { PIE_Y } from './rig'

/*
  Poses del michi para los ejercicios mas usados, por slug del catalogo.

  Cada ejercicio tiene la pose de inicio y la de fin (a veces una del medio);
  los frames del catalogo (1, 2, 3) se reparten entre ellas. `equipo` son los
  elementos que se dibujan alrededor: barra, mancuernas, banco, polea...

  Para sumar un ejercicio alcanza con agregar una entrada aca. Todas miran a
  la derecha y el piso esta en y = 92 (los pies apoyados van en PIE_Y).
*/

const P = PIE_Y

// ---- Piezas que se repiten ----

const parado = (extra = {}) => ({
    cadera: [48, 60], torso: -90,
    pies: [[51, P], [47, P]],
    manos: [[50, 61], [48, 61]],
    ...extra,
})

const bancoPlano = { tipo: 'banco', de: [20, 75], a: [70, 75] }
const acostadoEnBanco = (manos) => ({
    cadera: [58, 66], torso: 180, cabeza: 25,
    pies: [[72, P], [70, P]],
    manos,
})

const bancoInclinado = [
    { tipo: 'banco', de: [57, 75], a: [29, 55.5] },
    { tipo: 'banco', de: [52, 76], a: [68, 76], pata: false },
]
const inclinado = (manos) => ({ cadera: [60, 68], torso: 215, pies: [[76, P], [73, P]], manos })

const sentadilla = (manos, extra = {}) => [
    { cadera: [47, 60], torso: -88, pies: [[53, P], [50, P]], manosDesde: 'hombro', manos, ...extra },
    { cadera: [37, 74], torso: -58, pies: [[53, P], [50, P]], manosDesde: 'hombro', manos, ...extra },
]

const sentadoConRespaldo = (manos) => ({
    cadera: [44, 68], torso: -92, pies: [[62, P], [59, P]], manos,
})
const respaldo = [
    { tipo: 'banco', de: [34, 74.5], a: [54, 74.5] },
    { tipo: 'banco', de: [35, 74], a: [35, 40], pata: false },
]

const curl = [
    parado({ manos: [[50, 61], [48, 61]] }),
    parado({ manos: [[56, 43], [54, 43]] }),
]

const zancada = [
    parado({ cadera: [48, 60], pies: [[52, P], [46, P]], manos: [[50, 62], [48, 62]] }),
    parado({ cadera: [46, 72], torso: -88, pies: [[63, P], [29, P]], manos: [[48, 74], [46, 74]] }),
]

const fondo = (inclinacion) => [
    { cadera: [48, 51], torso: -86, pies: [[40, 74], [38, 73]], manos: [[52, 52], [50, 52]] },
    { cadera: [44, 64], torso: inclinacion, pies: [[36, 86], [34, 85]], manos: [[52, 52], [50, 52]] },
]

// ---- Ejercicios ----

const press = {
    poses: [acostadoEnBanco([[42, 43], [40, 44]]), acostadoEnBanco([[44, 57], [42, 58]])],
    equipo: [bancoPlano, { tipo: 'barra' }],
    portada: 0,
}
const pressMancuernas = { ...press, equipo: [bancoPlano, { tipo: 'mancuerna' }] }

const pressInclinado = {
    poses: [inclinado([[45, 32], [43, 33]]), inclinado([[46, 46], [44, 47]])],
    equipo: [...bancoInclinado, { tipo: 'barra' }],
    portada: 0,
}

const pressHombros = {
    poses: [sentadoConRespaldo([[55, 43], [53, 43]]), sentadoConRespaldo([[49, 21], [47, 21]])],
    equipo: [...respaldo, { tipo: 'mancuerna' }],
}

const sentadillaConBarra = {
    poses: sentadilla([[-6, -2], [-8, -3]], { codo: -1 }),
    equipo: [{ tipo: 'barra' }],
}

export const POSES = {
    'bench-press': press,
    'close-grip-bench-press': press,
    'smith-machine-bench-press': press,
    'dumbbell-bench-press': pressMancuernas,
    'incline-bench-press': pressInclinado,
    'incline-dumbbell-press': { ...pressInclinado, equipo: [...bancoInclinado, { tipo: 'mancuerna' }] },

    'overhead-press': {
        // Con una pose del medio para que la barra pase por delante de la
        // cara y no a traves de ella.
        poses: [
            parado({ manos: [[56, 35], [54, 35]] }),
            parado({ manos: [[60, 24], [58, 24]] }),
            parado({ manos: [[47, 13], [45, 13]] }),
        ],
        equipo: [{ tipo: 'barra' }],
    },
    'seated-dumbbell-press': pressHombros,
    'arnold-press': pressHombros,

    'squat': sentadillaConBarra,
    'smith-machine-squat': sentadillaConBarra,
    'goblet-squat': {
        poses: sentadilla([[7, 7], [5, 7]]),
        equipo: [{ tipo: 'mancuerna', solo: true }],
    },
    'bulgarian-split-squat': {
        poses: [
            { cadera: [46, 60], torso: -88, pies: [[54, P], [22, 66]], manos: [[48, 62], [46, 62]] },
            { cadera: [42, 72], torso: -82, pies: [[54, P], [22, 66]], manos: [[46, 74], [44, 74]] },
        ],
        equipo: [{ tipo: 'banco', de: [6, 71.5], a: [28, 71.5] }, { tipo: 'mancuerna' }],
    },
    'walking-lunge': { poses: zancada, equipo: [{ tipo: 'mancuerna' }] },
    'reverse-lunge': { poses: zancada, equipo: [{ tipo: 'mancuerna' }] },

    'deadlift': {
        poses: [
            { cadera: [38, 72], torso: -35, cabeza: -30, pies: [[52, P], [49, P]], manos: [[53, 82], [51, 82]] },
            parado({ pies: [[52, P], [49, P]], manos: [[50, 61], [48, 61]] }),
        ],
        equipo: [{ tipo: 'barra' }],
    },
    'romanian-deadlift': {
        poses: [
            parado({ pies: [[52, P], [49, P]], manos: [[50, 61], [48, 61]] }),
            { cadera: [41, 60], torso: -22, cabeza: -45, pies: [[52, P], [49, P]], manos: [[60, 75], [58, 75]] },
        ],
        equipo: [{ tipo: 'barra' }],
    },

    'barbell-row': {
        poses: [
            { cadera: [40, 62], torso: -22, cabeza: -45, pies: [[52, P], [49, P]], manos: [[60, 77], [58, 77]] },
            { cadera: [40, 62], torso: -22, cabeza: -45, pies: [[52, P], [49, P]], manos: [[54, 64], [52, 64]] },
        ],
        equipo: [{ tipo: 'barra' }],
    },
    'seated-row': {
        poses: [
            { cadera: [34, 74], torso: -70, pies: [[62, 78], [60, 78]], manos: [[64, 57], [62, 57]] },
            { cadera: [34, 74], torso: -95, pies: [[62, 78], [60, 78]], manos: [[40, 64], [38, 64]] },
        ],
        equipo: [
            { tipo: 'polea', ancla: [86, 66], columna: 92 },
            { tipo: 'banco', de: [22, 82.5], a: [44, 82.5] },
            { tipo: 'plataforma', angulo: 90, largo: 16, desplazar: [4, 0] },
            { tipo: 'agarre' },
        ],
    },
    'lat-pulldown': {
        poses: [
            { cadera: [46, 68], torso: -95, pies: [[64, P], [61, P]], manos: [[52, 23], [50, 23]] },
            { cadera: [46, 68], torso: -95, pies: [[64, P], [61, P]], manos: [[50, 48], [48, 48]] },
        ],
        equipo: [
            { tipo: 'polea', ancla: [52, 3], columna: 76 },
            { tipo: 'banco', de: [36, 74.5], a: [56, 74.5] },
            { tipo: 'agarre' },
        ],
    },
    'pull-up': {
        poses: [
            { cadera: [48, 65], torso: -88, pies: [[42, 89], [40, 88]], manos: [[52, 19], [50, 19]] },
            { cadera: [48, 48], torso: -88, pies: [[42, 72], [40, 71]], manos: [[52, 19], [50, 19]] },
        ],
        equipo: [{ tipo: 'barraFija', y: 18, de: 28, a: 72 }],
        piso: false,
    },
    'dip': {
        poses: fondo(-78),
        equipo: [{ tipo: 'paralela', y: 53.5, de: 36, a: 64 }],
    },
    'chest-dip': {
        poses: fondo(-66),
        equipo: [{ tipo: 'paralela', y: 53.5, de: 36, a: 64 }],
    },

    'bicep-curl': { poses: curl, equipo: [{ tipo: 'mancuerna' }] },
    'hammer-curl': { poses: curl, equipo: [{ tipo: 'mancuerna' }] },
    'ez-bar-curl': { poses: curl, equipo: [{ tipo: 'barra', r: 7 }] },
    'preacher-curl': {
        poses: [
            { cadera: [40, 68], torso: -80, pies: [[58, P], [55, P]], manos: [[62, 62], [60, 62]] },
            { cadera: [40, 68], torso: -80, pies: [[58, P], [55, P]], manos: [[56, 42], [54, 42]] },
        ],
        equipo: [
            { tipo: 'banco', de: [30, 74.5], a: [48, 74.5] },
            { tipo: 'banco', de: [41, 52], a: [57, 68], pata: false },
            { tipo: 'barra', r: 6 },
        ],
    },
    'tricep-pushdown': {
        poses: [
            { cadera: [46, 60], torso: -82, pies: [[50, P], [46, P]], manos: [[58, 45], [56, 45]] },
            { cadera: [46, 60], torso: -82, pies: [[50, P], [46, P]], manos: [[53, 62], [51, 62]] },
        ],
        equipo: [{ tipo: 'polea', ancla: [66, 10], columna: 76 }, { tipo: 'agarre' }],
    },

    'leg-press': {
        poses: [
            { cadera: [42, 72], torso: -140, pies: [[58, 52], [55, 53]], manos: [[48, 76], [46, 76]] },
            { cadera: [42, 72], torso: -140, pies: [[64, 44], [61, 45]], manos: [[48, 76], [46, 76]] },
        ],
        equipo: [
            { tipo: 'banco', de: [37, 78], a: [14, 59] },
            { tipo: 'banco', de: [36, 80.5], a: [52, 80.5], pata: false },
            { tipo: 'plataforma', angulo: 38, largo: 26, desplazar: [2.5, -3.2] },
        ],
        portada: 0,
    },
    'leg-extension': {
        poses: [
            { cadera: [40, 64], torso: -95, pies: [[55, 79], [53, 79]], manos: [[46, 71], [44, 71]], extra: { rodillo: [3.5, -1] } },
            { cadera: [40, 64], torso: -95, pies: [[70, 63], [68, 63]], manos: [[46, 71], [44, 71]], extra: { rodillo: [-1, -4.5] } },
        ],
        equipo: [
            { tipo: 'banco', de: [30, 70.5], a: [52, 70.5] },
            { tipo: 'banco', de: [31, 70], a: [31, 40], pata: false },
            { tipo: 'rodillo' },
        ],
    },
    'lying-leg-curl': {
        poses: [
            { cadera: [44, 64], torso: 0, pies: [[15, 62], [17, 61]], manos: [[80, 74], [78, 74]], extra: { rodillo: [0, -4.5] } },
            { cadera: [44, 64], torso: 0, pies: [[26, 46], [28, 45]], manos: [[80, 74], [78, 74]], extra: { rodillo: [4, 0] } },
        ],
        equipo: [{ tipo: 'banco', de: [10, 72.5], a: [82, 72.5] }, { tipo: 'rodillo' }],
    },
    'hip-thrust': {
        poses: [
            { cadera: [44, 82], torso: -128.5, pies: [[64, P], [61, P]], manosDesde: 'cadera', manos: [[4, -9], [2, -10]], codo: -1 },
            { cadera: [50, 71], torso: -160, pies: [[64, P], [61, P]], manosDesde: 'cadera', manos: [[4, -9], [2, -10]], codo: -1 },
        ],
        equipo: [{ tipo: 'banco', de: [6, 73], a: [31, 73] }, { tipo: 'barra' }],
    },

    'push-up': {
        poses: [
            { cadera: [36, 73], torso: -22, cabeza: -45, pies: [[10, P], [12, P]], manos: [[57, P], [55, P]] },
            { cadera: [36, 80], torso: -5, cabeza: -50, pies: [[10, P], [12, P]], manos: [[57, P], [55, P]] },
        ],
        equipo: [],
        portada: 0,
    },
    'plank': {
        poses: [
            { cadera: [32, 76], torso: -3, cabeza: -55, pies: [[6, P], [8, P]], manos: [[66, P], [64, P]] },
            { cadera: [32, 74.5], torso: -4, cabeza: -55, pies: [[6, P], [8, P]], manos: [[66, P], [64, P]] },
        ],
        equipo: [],
    },
    'crunch': {
        poses: [
            { cadera: [52, 83], torso: 180, cola: 0, pies: [[70, P], [67, P]], manosDesde: 'hombro', manos: [[8, -7], [6, -8]] },
            { cadera: [52, 83], torso: 207, cola: 0, pies: [[70, P], [67, P]], manosDesde: 'hombro', manos: [[9, -4], [7, -5]] },
        ],
        equipo: [],
    },
}

/** Hay version michi para este ejercicio? */
export const tieneMichi = (slug) => Boolean(slug && POSES[slug])

/** Cuantos ejercicios tienen version michi (para el texto del ajuste). */
export const CANTIDAD_MICHI = Object.keys(POSES).length
