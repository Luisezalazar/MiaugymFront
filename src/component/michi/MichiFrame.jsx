import React, { useId, useMemo } from 'react'
import { POSES } from './poses'
import { armar, caminoCola, poseEn, PISO } from './rig'

/*
  Un frame del ejercicio dibujado con el michi.

  Recibe lo mismo que ExerciseFrame (slug, numero de frame y cuantos frames
  tiene el ejercicio) para poder reemplazarlo sin tocar las pantallas: el
  frame 1 es la pose de inicio, el ultimo la de fin y los del medio quedan
  entre las dos.

  Todo se pinta con currentColor, asi sigue el tema claro/oscuro y el tono
  (acento o tinta) igual que las ilustraciones del catalogo. Los ojos, la
  nariz y el interior de las orejas son huecos (una mascara), no manchas de
  color de fondo: se ven bien sobre cualquier tarjeta.
*/

const f = (n) => Math.round(n * 10) / 10
const Linea = ({ a, b, w, ...props }) => (
    <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} strokeWidth={w} strokeLinecap="round" {...props} />
)
const Punto = ({ p, r, ...props }) => <circle cx={f(p[0])} cy={f(p[1])} r={r} fill="currentColor" stroke="none" {...props} />

/*
  `borde` engorda el trazo: dibujado en negro dentro de la mascara deja un
  hueco fino alrededor del brazo o la pierna de este lado. Sin eso, un brazo
  delante del torso (del mismo color) desaparece.
*/
const BORDE = 2.6

const Pierna = ({ p, borde = 0 }) => (
    <>
        <Linea a={p.desde} b={p.rodilla} w={7 + borde} />
        <Linea a={p.rodilla} b={p.pie} w={5.5 + borde} />
        <Punto p={p.pie} r={3.6 + borde / 2} fill={borde ? 'black' : 'currentColor'} />
    </>
)

const Brazo = ({ b, borde = 0 }) => (
    <>
        <Linea a={b.desde} b={b.codo} w={5.5 + borde} />
        <Linea a={b.codo} b={b.mano} w={5 + borde} />
        <Punto p={b.mano} r={3 + borde / 2} fill={borde ? 'black' : 'currentColor'} />
    </>
)

const transformCabeza = (esq) =>
    `translate(${f(esq.cabeza[0])} ${f(esq.cabeza[1])}) rotate(${f(esq.giroCabeza)})`

// Cabeza en coordenadas propias: centro en 0,0, mirando a la derecha.
const Cabeza = ({ esq }) => (
    <g transform={transformCabeza(esq)} fill="currentColor">
        <polygon points="-8,-4 -8.5,-15 -1.5,-8.5" strokeWidth={1.6} strokeLinejoin="round" />
        <polygon points="0.5,-8.8 6,-15.5 8,-5" strokeWidth={1.6} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={10} ry={9} stroke="none" />
        <ellipse cx={4.5} cy={3} rx={5.5} ry={4} stroke="none" />
        <line x1={9} y1={2.6} x2={17} y2={0.8} strokeWidth={0.7} strokeLinecap="round" />
        <line x1={9} y1={4.2} x2={17} y2={5.8} strokeWidth={0.7} strokeLinecap="round" />
    </g>
)

// Lo que se "recorta" de la cabeza: va negro dentro de la mascara.
const HuecosCabeza = ({ esq }) => (
    <g transform={transformCabeza(esq)} fill="black">
        <polygon points="-6.8,-6 -7.3,-12.4 -3.2,-8.4" />
        <polygon points="2,-8.6 5.6,-12.8 6.6,-6.4" />
        <ellipse cx={6} cy={-1.5} rx={1.3} ry={1.9} />
        <ellipse cx={1.2} cy={-1.5} rx={1.2} ry={1.8} />
        <path d="M10.2 1.4 l-2 0 l1 1.3 z" />
        <path d="M9.2 2.8 q-0.6 1.6 -2.3 1.1 M9.2 2.8 q0.4 1.5 1.9 1.2"
            fill="none" stroke="black" strokeWidth={0.7} strokeLinecap="round" />
    </g>
)

const manoCerca = (esq) => esq.brazos.cerca.mano
const manoLejos = (esq) => esq.brazos.lejos.mano

// ---- Equipo ----

const Banco = ({ e }) => {
    const medio = [(e.de[0] + e.a[0]) / 2, (e.de[1] + e.a[1]) / 2]
    return (
        <g opacity={0.45}>
            <Linea a={e.de} b={e.a} w={4.5} />
            {e.pata !== false && (
                <>
                    <Linea a={medio} b={[medio[0], PISO]} w={2.5} />
                    <Linea a={[medio[0] - 6, PISO]} b={[medio[0] + 6, PISO]} w={2.5} />
                </>
            )}
        </g>
    )
}

const Polea = ({ e, esq }) => (
    <g>
        <g opacity={0.3}>
            <Linea a={[e.columna, e.ancla[1] - 5]} b={[e.columna, PISO]} w={3} />
            <Linea a={e.ancla} b={[e.columna, e.ancla[1]]} w={2} />
        </g>
        <circle cx={e.ancla[0]} cy={e.ancla[1]} r={2.6} fill="none" strokeWidth={1.4} opacity={0.7} />
        <Linea a={e.ancla} b={manoCerca(esq)} w={0.9} opacity={0.8} />
    </g>
)

const Agarre = ({ esq, equipo }) => {
    const mano = manoCerca(esq)
    const polea = equipo.find(x => x.tipo === 'polea')
    // Perpendicular al cable, como la barrita de la polea vista de costado.
    const ang = polea ? Math.atan2(mano[1] - polea.ancla[1], mano[0] - polea.ancla[0]) + Math.PI / 2 : 0
    const v = [Math.cos(ang) * 5, Math.sin(ang) * 5]
    return <Linea a={[mano[0] - v[0], mano[1] - v[1]]} b={[mano[0] + v[0], mano[1] + v[1]]} w={2.2} />
}

const Disco = ({ p, r, opacity = 0.9 }) => (
    <g opacity={opacity}>
        <circle cx={f(p[0])} cy={f(p[1])} r={r} fill="none" strokeWidth={r > 5 ? 2.2 : 1.8} />
        <Punto p={p} r={r > 5 ? 1.6 : 1.2} />
    </g>
)

const Plataforma = ({ e, esq }) => {
    const pie = esq.piernas.cerca.pie
    const c = [pie[0] + e.desplazar[0], pie[1] + e.desplazar[1]]
    const a = e.angulo * Math.PI / 180
    const v = [Math.cos(a) * e.largo / 2, Math.sin(a) * e.largo / 2]
    return <Linea a={[c[0] - v[0], c[1] - v[1]]} b={[c[0] + v[0], c[1] + v[1]]} w={3.5} opacity={0.55} />
}

// Lo que va detras del cuerpo.
const EquipoFondo = ({ equipo, esq }) => equipo.map((e, i) => {
    if (e.tipo === 'banco') return <Banco key={i} e={e} />
    if (e.tipo === 'polea') return <Polea key={i} e={e} esq={esq} />
    if (e.tipo === 'barraFija') return <Linea key={i} a={[e.de, e.y]} b={[e.a, e.y]} w={2.6} opacity={0.7} />
    if (e.tipo === 'paralela') {
        return (
            <g key={i}>
                <Linea a={[e.de, e.y]} b={[e.a, e.y]} w={3} opacity={0.6} />
                <g opacity={0.3}>
                    <Linea a={[e.de + 3, e.y]} b={[e.de + 3, PISO]} w={2} />
                    <Linea a={[e.a - 3, e.y]} b={[e.a - 3, PISO]} w={2} />
                </g>
            </g>
        )
    }
    if (e.tipo === 'mancuerna' && !e.solo) return <Disco key={i} p={manoLejos(esq)} r={4.2} opacity={0.4} />
    return null
})

// Lo que va delante: lo que se agarra con la mano de este lado.
const EquipoFrente = ({ equipo, esq }) => equipo.map((e, i) => {
    if (e.tipo === 'barra') return <Disco key={i} p={manoCerca(esq)} r={e.r || 8.5} />
    if (e.tipo === 'mancuerna') return <Disco key={i} p={manoCerca(esq)} r={4.2} />
    if (e.tipo === 'agarre') return <Agarre key={i} esq={esq} equipo={equipo} />
    if (e.tipo === 'plataforma') return <Plataforma key={i} e={e} esq={esq} />
    if (e.tipo === 'rodillo') {
        const pie = esq.piernas.cerca.pie
        const d = esq.extra.rodillo || [0, 0]
        return <Punto key={i} p={[pie[0] + d[0], pie[1] + d[1]]} r={3.6} opacity={0.5} />
    }
    return null
})

/*
  Encuadre por ejercicio: la caja que contiene al michi y su equipo en todo
  el movimiento, cuadrada y con un margen. Es la misma para todos los frames
  (si no, el dibujo "saltaria" de tamano al animarse) y hace que en las
  miniaturas el gato ocupe el cuadro en vez de quedar chiquito en el medio
  de un lienzo de 100x100.
*/
const encuadres = new Map()
const encuadre = (slug, def) => {
    if (encuadres.has(slug)) return encuadres.get(slug)
    const xs = []
    const ys = []
    const sumar = (p, r = 0) => { xs.push(p[0] - r, p[0] + r); ys.push(p[1] - r, p[1] + r) }
    for (let t = 0; t <= 1.0001; t += 0.25) {
        const e = armar(poseEn(def.poses, t))
        sumar(e.cadera, 7); sumar(e.hombro, 7); sumar(e.cabeza, 16)
        for (const b of [e.brazos.cerca, e.brazos.lejos]) { sumar(b.codo, 3); sumar(b.mano, 4) }
        for (const l of [e.piernas.cerca, e.piernas.lejos]) { sumar(l.rodilla, 4); sumar(l.pie, 4) }
        caminoCola(e).match(/-?[\d.]+ -?[\d.]+/g).forEach(par => sumar(par.split(' ').map(Number), 2))
        for (const q of def.equipo) {
            if (q.tipo === 'barra') sumar(e.brazos.cerca.mano, (q.r || 8.5) + 1)
            if (q.tipo === 'banco') { sumar(q.de, 3); sumar(q.a, 3) }
            if (q.tipo === 'polea') { sumar(q.ancla, 4); sumar([q.columna, q.ancla[1]], 2) }
            if (q.tipo === 'barraFija' || q.tipo === 'paralela') { sumar([q.de, q.y], 2); sumar([q.a, q.y], 2) }
        }
    }
    const usaPiso = def.piso !== false
    const x0 = Math.min(...xs)
    const x1 = Math.max(...xs)
    const y0 = Math.min(...ys)
    const y1 = Math.max(...ys, usaPiso ? PISO + 3 : -Infinity)
    const lado = Math.max(x1 - x0, y1 - y0) + 6
    const cx = (x0 + x1) / 2
    // Apoyado abajo: si sobra alto, el aire queda arriba y no bajo el piso.
    const caja = [cx - lado / 2, y1 + 3 - lado, lado, lado].map(n => Math.round(n * 10) / 10)
    encuadres.set(slug, caja)
    return caja
}

/** t de la pose para un frame del catalogo; sin frame, la pose de portada. */
const tDeFrame = (def, index, frameCount) => {
    if (index == null) return def.portada ?? 1
    return frameCount <= 1 ? 0 : (index - 1) / (frameCount - 1)
}

export const MichiFrame = ({ slug, index, frameCount = 3, size = 64, tone = 'ink', className = '' }) => {
    const id = `michi${useId().replace(/[^a-zA-Z0-9]/g, '')}`
    const def = POSES[slug]
    const t = tDeFrame(def, index, frameCount)
    const esq = useMemo(() => armar(poseEn(def.poses, t)), [def, t])
    const caja = encuadre(slug, def)

    return (
        <svg
            viewBox={caja.join(' ')}
            width={size}
            height={size}
            className={`shrink-0 ${className}`}
            style={{ color: tone === 'accent' ? 'var(--color-accent)' : 'var(--color-ink)' }}
            stroke="currentColor"
            fill="none"
            role="img"
            aria-label={`Michi haciendo el ejercicio, pose ${index ?? 1}`}
        >
            <defs>
                <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
                    <rect x="-10" y="-10" width="120" height="120" fill="white" />
                    <g stroke="black">
                        <Pierna p={esq.piernas.cerca} borde={BORDE} />
                        <Brazo b={esq.brazos.cerca} borde={BORDE} />
                    </g>
                </mask>
                <mask id={`${id}c`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
                    <rect x="-10" y="-10" width="120" height="120" fill="white" />
                    <HuecosCabeza esq={esq} />
                </mask>
            </defs>

            {def.piso !== false && <Linea a={[caja[0] + 2, PISO + 2]} b={[caja[0] + caja[2] - 2, PISO + 2]} w={1} opacity={0.25} />}
            <EquipoFondo equipo={def.equipo} esq={esq} />

            <g mask={`url(#${id})`}>
                <g opacity={0.4}>
                    <Pierna p={esq.piernas.lejos} />
                    <Brazo b={esq.brazos.lejos} />
                </g>
                <path d={caminoCola(esq)} strokeWidth={3.6} strokeLinecap="round" />
                <Linea a={esq.cadera} b={esq.hombro} w={13} />
            </g>

            <Pierna p={esq.piernas.cerca} />
            <Brazo b={esq.brazos.cerca} />
            {/* La cabeza va al final: un brazo que sube no le tapa la cara. */}
            <g mask={`url(#${id}c)`}>
                <Cabeza esq={esq} />
            </g>
            <EquipoFrente equipo={def.equipo} esq={esq} />
        </svg>
    )
}
