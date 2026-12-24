import React from 'react'
import { useLang } from '../context/language'
import { REGIONES } from './bodyRegions'

/*
  Figura del cuerpo para elegir ejercicios por musculo.

  Tocar el pecho filtra el catalogo por pecho. Cada zona agrupa los musculos
  del catalogo que le corresponden: la espalda del dibujo son "Lats" y
  "Back", las piernas de adelante son "Quads" y "Legs".

  Es una figura humana con proporciones reales (unas 8 cabezas de alto) y
  los musculos con su forma: pectorales, abdominales con sus divisiones,
  cuadriceps, dorsales en V, etc. Se dibuja la mitad izquierda y se espeja
  sobre x = 80. Las lineas de definicion (abdominales, clavicula, columna)
  son decorativas y no capturan toques. Cada zona es un boton accesible con
  teclado y lector de pantalla.
*/

const espejo = 'translate(160 0) scale(-1 1)'

// Una forma y su espejo: casi todo el cuerpo es simetrico.
const Par = ({ d }) => (
    <>
        <path d={d} />
        <path d={d} transform={espejo} />
    </>
)

/* ---------- Silueta (no se elige) ---------- */

const TORSO = 'M80 52 L62 54 C52 56 44 60 42 68 C48 74 54 78 56 84 C58 100 61 120 62 136 C62 146 58 152 56 160 C55 166 56 170 58 174 L80 178 Z'
const BRAZO = 'M44 60 C36 62 33 72 33 84 C32 96 30 108 30 118 C28 128 25 138 23 150 C22 158 21 164 21 168 L29 170 C30 164 33 154 36 144 C39 134 42 126 44 120 C47 110 50 100 52 90 C54 82 55 76 54 70 Z'
const MANO = 'M21 167 C18 173 16 181 18 189 C20 194 25 195 27 190 C29 184 30 176 29 169 Z'
const PIERNA = 'M57 158 C54 176 53 196 56 216 C58 226 58 232 57 240 C54 256 56 274 60 290 L70 290 C70 280 74 262 74 248 C74 240 72 234 72 228 C74 214 77 196 79.5 180 L80 172 L62 160 Z'
const PIE = 'M60 288 C58 294 57.5 300 58.5 304 C60 307.5 68.5 307.5 70 304 C71 299 70.5 293 70 288 Z'

const Silueta = ({ espalda }) => (
    <g className="fill-[color-mix(in_oklab,var(--color-ink)_11%,var(--color-raised))]
        stroke-[color-mix(in_oklab,var(--color-ink)_30%,var(--color-raised))] stroke-[0.8]">
        <Par d={BRAZO} />
        <Par d={MANO} />
        <Par d={PIERNA} />
        <Par d={PIE} />
        <Par d={TORSO} />
        <path d="M72 34 L72 47 C70 51 66 53 62 55 L98 55 C94 53 90 51 88 47 L88 34 Z" />
        {!espalda && <Par d="M67 20 C64 19 63 25 64 28 C65 31 67 31 68 30 Z" />}
        <ellipse cx="80" cy="22" rx="13" ry="16.5" />
    </g>
)

// Lineas de definicion: decorativas, sin eventos.
const Detalles = ({ espalda }) => (
    <g className="fill-none stroke-[color-mix(in_oklab,var(--color-ink)_42%,var(--color-raised))] stroke-[0.6] pointer-events-none"
        strokeLinecap="round">
        {espalda ? (
            <>
                <path d="M80 46 L80 148" />
                <Par d="M66 244 C66 256 66 266 66 274" />
                <Par d="M33 118 C36 121 40 122 44 121" />
            </>
        ) : (
            <>
                <Par d="M63 56 C69 58 75 57 79 59" />
                <path d="M80 95 L80 151" />
                <Par d="M70.5 112 C74 111 77 111 79.5 112" />
                <Par d="M70.5 126 C74 125 77 125 79.5 126" />
                <Par d="M71 139 C74 138.5 77 138.5 79.5 139" />
                <ellipse cx="80" cy="144" rx="1.2" ry="1.6" />
                <Par d="M61 229 C62 225 68 225 70 229 C70 234 62 234 61 229 Z" />
                <Par d="M60 164 C66 168 72 172 78 176" />
                <Par d="M65 174 C63 190 63.5 206 66 220" />
            </>
        )}
    </g>
)

/* ---------- Zonas ---------- */

const HOMBRO = 'M60 55 C50 54 40 58 37 68 C35 76 36 84 39 90 C42 82 48 74 56 70 C58 64 60 60 60 55 Z'
const ANTEBRAZO = 'M31 122 C27 132 24 146 22 162 C24 164 27 164 29 163 C32 152 37 140 42 128 C44 124 43 121 41 120 C37 122 33 122 31 122 Z'
const BRAZO_ALTO = 'M39 92 C36 100 35 110 37 118 C40 121 45 120 47 116 C50 106 51 96 51 88 C48 84 42 86 39 92 Z'

const FORMAS_FRENTE = {
    hombros: <Par d={HOMBRO} />,
    pecho: <Par d="M79.5 60 C72 58 63 58 58 66 C55 74 56 84 61 90 C67 95 76 95 79.5 92 Z" />,
    biceps: <Par d={BRAZO_ALTO} />,
    antebrazos: <Par d={ANTEBRAZO} />,
    abdomen: (
        <>
            <Par d="M79.5 97 L70 97 C68 110 68 128 70 144 C73 150 77 152 79.5 152 Z" />
            <Par d="M67 98 C62 104 60 120 62 138 C64 144 67 146 68 140 C66 126 66 110 67 98 Z" />
        </>
    ),
    aductores: <Par d="M75 168 C78 174 79.5 180 79.5 186 C78.5 196 76 204 73.5 210 C72.5 198 72.5 184 73.5 172 Z" />,
    cuadriceps: <Par d="M58 166 C55 180 55 200 58 216 C60 224 64 228 68 228 C71 226 72 220 72 210 C71 196 71 182 72 170 C67 168 62 166 58 166 Z" />,
    gemelos: (
        <>
            <Par d="M58.5 240 C55 252 55.5 266 60 282 C62.5 268 63.5 254 63 240 Z" />
            <Par d="M68.5 238 C74 248 74 262 70 276 C68 264 67 250 66 240 Z" />
        </>
    ),
}

// El orden importa: las formas son opacas y la ultima queda arriba.
const FORMAS_ESPALDA = {
    deltoidesPosterior: <Par d={HOMBRO} />,
    triceps: <Par d={BRAZO_ALTO} />,
    antebrazos: <Par d={ANTEBRAZO} />,
    dorsales: <Par d="M57 78 C56 92 60 110 66 126 C69 132 73 134 75.5 130 C74.5 118 74.5 104 76 92 C70 88 63 84 57 78 Z" />,
    lumbares: <path d="M75 108 L80 112 L85 108 L87.5 146 C84 150 76 150 72.5 146 Z" />,
    // Trapecio y escapulas despues de los dorsales: quedan dibujados encima.
    trapecio: (
        <>
            <Par d="M62 62 C68 62 73 68 74 80 C70 86 63 84 60 76 C59 70 60 65 62 62 Z" />
            <path d="M80 40 C77 46 70 52 61 56 C68 60 73 70 75 86 L80 108 L85 86 C87 70 92 60 99 56 C90 52 83 46 80 40 Z" />
        </>
    ),
    gluteos: <Par d="M79.5 150 C70 148 60 152 58 162 C56 174 64 184 79.5 182 Z" />,
    isquios: <Par d="M58 184 C56 198 57 212 61 226 C64 230 70 230 72 226 C74 212 76 198 78 188 C72 189 64 188 58 184 Z" />,
    gemelos: <Par d="M59 236 C54 248 55 262 61 272 C64 278 67 278 68 272 C72 264 74 252 72 240 C68 236 63 234 59 236 Z" />,
}

/* ---------- Componente ---------- */

const APAGADA = 'fill-[color-mix(in_oklab,var(--color-ink)_24%,var(--color-raised))] stroke-[color-mix(in_oklab,var(--color-ink)_45%,var(--color-raised))]'

// Cuanto se trabajo la zona, de nada a mucho.
const NIVELES = [
    APAGADA,
    'fill-[color-mix(in_oklab,var(--color-accent)_35%,var(--color-raised))] stroke-accent',
    'fill-[color-mix(in_oklab,var(--color-accent)_65%,var(--color-raised))] stroke-accent',
    'fill-accent stroke-accent',
]

const claseDeZona = (activa, nivel) => {
    // Con niveles el color ya dice cuanto trabajaste: la elegida se marca con el borde.
    if (nivel !== undefined) return `${NIVELES[nivel]} ${activa ? 'stroke-ink! stroke-[3]!' : 'hover:stroke-ink!'}`
    if (activa) return 'fill-accent stroke-accent'
    return `${APAGADA} hover:fill-[color-mix(in_oklab,var(--color-accent)_45%,var(--color-raised))] hover:stroke-accent`
}

const Figura = ({ formas, espalda, seleccion, onElegir, titulo, niveles, describir }) => {
    const { t } = useLang()
    return (
        <figure className="flex flex-col items-center">
            <svg viewBox="14 0 132 312" className="w-full max-w-[170px] h-auto" role="group" aria-label={titulo}>
                <Silueta espalda={espalda} />
                {Object.entries(formas).map(([id, forma]) => {
                    // Con una lista se eligen varias: quien la maneja agrega o quita.
                    const varias = Array.isArray(seleccion)
                    const activa = varias ? seleccion.includes(id) : seleccion === id
                    const elegir = () => onElegir(activa && !varias ? null : id)
                    const nombre = t(REGIONES[id].key)
                    const etiqueta = describir ? `${nombre}: ${describir(id)}` : nombre
                    return (
                        <g
                            key={id}
                            role="button"
                            tabIndex={0}
                            aria-label={etiqueta}
                            aria-pressed={activa}
                            onClick={elegir}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir() }
                            }}
                            className={`cursor-pointer outline-none transition-colors stroke-[0.7]
                                focus-visible:stroke-accent focus-visible:stroke-2
                                ${claseDeZona(activa, niveles && (niveles[id] || 0))}`}
                        >
                            <title>{etiqueta}</title>
                            {forma}
                        </g>
                    )
                })}
                <Detalles espalda={espalda} />
            </svg>
            <figcaption className="text-xs font-medium text-ink-faint mt-1">{titulo}</figcaption>
        </figure>
    )
}

/* Las dos caras en chico, solo para mirar: el texto de al lado dice lo mismo. */
export const CuerpoMini = ({ niveles }) => (
    <span aria-hidden="true" className="flex gap-1 shrink-0 self-center">
        {[FORMAS_FRENTE, FORMAS_ESPALDA].map((formas, i) => (
            <svg key={i} viewBox="14 0 132 312" className="h-28 w-12 stroke-[0.7]">
                <Silueta espalda={i === 1} />
                {Object.entries(formas).map(([id, forma]) => (
                    <g key={id} className={NIVELES[niveles[id] || 0]}>{forma}</g>
                ))}
            </svg>
        ))}
    </span>
)

/*
  Sin `niveles` elige musculos en el catalogo. Con `niveles` ({ pecho: 0..3 })
  pinta cada zona segun lo trabajado; `describir(id)` lo dice en palabras.
*/
export const BodyMap = ({ seleccion, onElegir, niveles, describir }) => {
    const { t } = useLang()
    return (
        <div className="grid grid-cols-2 gap-2 sm:gap-6 max-w-sm mx-auto">
            <Figura formas={FORMAS_FRENTE} seleccion={seleccion} onElegir={onElegir} niveles={niveles} describir={describir} titulo={t('body.front')} />
            <Figura formas={FORMAS_ESPALDA} espalda seleccion={seleccion} onElegir={onElegir} niveles={niveles} describir={describir} titulo={t('body.back')} />
        </div>
    )
}
