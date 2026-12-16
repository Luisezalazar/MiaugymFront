/*
  Esqueleto del michi.

  Un gato de perfil, mirando a la derecha, dibujado en un lienzo de 100x100
  (el piso esta en y = 92). Cada ejercicio no guarda dibujos sino poses: donde
  esta la cadera, hacia donde apunta el torso y donde estan las manos y los
  pies. Codos y rodillas se calculan solos (cinematica inversa de dos huesos),
  asi que al pasar de una pose a otra el movimiento sale natural y los
  brazos y piernas nunca se estiran ni se encogen.

  Angulos en grados, como los de SVG: 0 = derecha, 90 = abajo, -90 = arriba.
*/

export const PISO = 92
export const PIE_Y = 88.4

const MEDIDA = { torso: 22, brazo: 12, antebrazo: 12, muslo: 15, pierna: 15 }

const RAD = Math.PI / 180
const dir = (g) => [Math.cos(g * RAD), Math.sin(g * RAD)]
const mas = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k]
const lerp = (a, b, t) => a + (b - a) * t

// Interpola numeros, pares [x, y] y listas de pares por igual.
const mezclar = (a, b, t) => {
    if (typeof a === 'number') return lerp(a, b ?? a, t)
    if (Array.isArray(a)) return a.map((v, i) => mezclar(v, b?.[i] ?? v, t))
    if (a && typeof a === 'object') {
        const r = {}
        for (const k of Object.keys(a)) r[k] = mezclar(a[k], b?.[k], t)
        return r
    }
    return a
}

/*
  Dos huesos desde `a` hacia `objetivo`. Devuelve [articulacion, punta].
  Si el objetivo queda lejos, el miembro se estira hasta donde llega; si
  queda demasiado cerca, se dobla del todo. `signo` elige para que lado se
  dobla (rodilla adelante, codo atras, etc.).
*/
export const dosHuesos = (a, objetivo, l1, l2, signo) => {
    const dx = objetivo[0] - a[0]
    const dy = objetivo[1] - a[1]
    const d = Math.min(Math.max(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01), l1 + l2 - 0.01)
    const base = Math.atan2(dy, dx)
    const abre = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))
    const medio = [a[0] + Math.cos(base + signo * abre) * l1, a[1] + Math.sin(base + signo * abre) * l1]
    const punta = [a[0] + Math.cos(base) * d, a[1] + Math.sin(base) * d]
    return [medio, punta]
}

/** Pose intermedia: t = 0 es la primera pose, t = 1 la ultima. */
export const poseEn = (poses, t) => {
    if (poses.length === 1) return poses[0]
    const tramos = poses.length - 1
    const x = Math.min(Math.max(t, 0), 1) * tramos
    const i = Math.min(Math.floor(x), tramos - 1)
    return mezclar(poses[i], poses[i + 1], x - i)
}

/*
  Arma el esqueleto de una pose. Las manos se pueden dar en coordenadas del
  lienzo o relativas al hombro / la cadera (para que la barra acompane al
  cuerpo en una sentadilla, por ejemplo).
*/
export const armar = (pose) => {
    const cadera = pose.cadera
    const hombro = mas(cadera, dir(pose.torso), MEDIDA.torso)
    const adelante = dir(pose.torso + 90)
    const cabeza = mas(mas(hombro, dir(pose.torso), 9.5), adelante, 2)
    const giroCabeza = pose.torso + 90 + (pose.cabeza || 0)

    const origenManos = pose.manosDesde === 'hombro' ? hombro
        : pose.manosDesde === 'cadera' ? cadera : [0, 0]
    const [manoCerca, manoLejos = mas(pose.manos[0], [-2, -1])] = pose.manos.map(m => mas(origenManos, m))
    const [pieCerca, pieLejos = mas(pose.pies[0], [-3, 0])] = pose.pies

    const codo = pose.codo ?? 1
    const rodilla = pose.rodilla ?? -1
    const hombroLejos = mas(hombro, adelante, -1.2)
    const caderaLejos = mas(cadera, adelante, -1)

    const brazo = (desde, mano) => {
        const [c, p] = dosHuesos(desde, mano, MEDIDA.brazo, MEDIDA.antebrazo, codo)
        return { desde, codo: c, mano: p }
    }
    const pierna = (desde, pie) => {
        const [r, p] = dosHuesos(desde, pie, MEDIDA.muslo, MEDIDA.pierna, rodilla)
        return { desde, rodilla: r, pie: p }
    }

    return {
        cadera, hombro, cabeza, giroCabeza,
        torso: pose.torso,
        cola: pose.cola ?? pose.torso + 250,
        brazos: { cerca: brazo(hombro, manoCerca), lejos: brazo(hombroLejos, manoLejos) },
        piernas: { cerca: pierna(cadera, pieCerca), lejos: pierna(caderaLejos, pieLejos) },
        extra: pose.extra || {},
    }
}

/** Curva de la cola: sale de la cadera, baja y se enrosca hacia arriba. */
export const caminoCola = (esq) => {
    const a = esq.cola
    const p0 = mas(esq.cadera, dir(a), 4)
    const p1 = mas(p0, dir(a), 11)
    const p2 = mas(p1, dir(a + 75), 9)
    const p3 = mas(p2, dir(a + 150), 3)
    const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`
    return `M${f(p0)} Q${f(p1)} ${f(p2)} T${f(p3)}`
}
