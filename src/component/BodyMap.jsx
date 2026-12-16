import React from 'react'
import { useLang } from '../context/language'
import { REGIONES } from './bodyRegions'

/*
  Figura del cuerpo para elegir ejercicios por musculo.

  Tocar el pecho filtra el catalogo por pecho. Cada zona agrupa los musculos
  del catalogo que le corresponden: la espalda del dibujo son "Lats" y
  "Back", las piernas de adelante son "Quads" y "Legs".

  Es un dibujo esquematico hecho a mano (formas simples, simetricas), no una
  lamina anatomica: alcanza para reconocer la zona y tocarla con el dedo.
  Cada zona es un boton accesible con teclado y lector de pantalla.
*/


// Espejo horizontal de una forma (la figura es simetrica sobre x = 80).
const espejo = 'translate(160 0) scale(-1 1)'

/* ---------- Formas ---------- */

// Partes que no se eligen: cabeza, cuello, manos, cadera, rodillas, pies.
const Base = ({ espalda }) => (
    <g className="fill-[color-mix(in_oklab,var(--color-ink)_26%,var(--color-raised))]">
        <ellipse cx="80" cy="24" rx="14" ry="17" />
        <path d="M73 38 h14 l2 14 h-18 z" />
        {[0, 1].map(lado => (
            <g key={lado} transform={lado ? espejo : undefined}>
                <circle cx="31" cy="161" r="5.5" />
                <ellipse cx="66" cy="231" rx="7" ry="5" />
                <ellipse cx="64" cy="300" rx="9" ry="4.5" />
            </g>
        ))}
        {!espalda && <path d="M64 146 Q80 152 96 146 L94 162 Q80 168 66 162 Z" />}
    </g>
)

const FORMAS_FRENTE = {
    hombros: (
        <>
            <ellipse cx="51" cy="66" rx="11" ry="13" transform="rotate(-18 51 66)" />
            <ellipse cx="51" cy="66" rx="11" ry="13" transform={`${espejo} rotate(-18 51 66)`} />
        </>
    ),
    pecho: (
        <>
            <path d="M80.5 58 L64 57 Q55 61 57 75 Q61 89 80.5 88 Z" />
            <path d="M80.5 58 L64 57 Q55 61 57 75 Q61 89 80.5 88 Z" transform={espejo} />
        </>
    ),
    biceps: (
        <>
            <ellipse cx="44" cy="97" rx="8" ry="17" transform="rotate(12 44 97)" />
            <ellipse cx="44" cy="97" rx="8" ry="17" transform={`${espejo} rotate(12 44 97)`} />
        </>
    ),
    antebrazos: (
        <>
            <path d="M44 116 Q46 136 36 154 L28 152 Q30 132 36 116 Z" />
            <path d="M44 116 Q46 136 36 154 L28 152 Q30 132 36 116 Z" transform={espejo} />
        </>
    ),
    abdomen: (
        <>
            <rect x="69" y="92" width="22" height="52" rx="6" />
            <path d="M66 94 Q58 112 62 138 L66 143 Z" />
            <path d="M66 94 Q58 112 62 138 L66 143 Z" transform={espejo} />
        </>
    ),
    aductores: <path d="M76 166 L84 166 L82 204 Q80 207 78 204 Z" />,
    cuadriceps: (
        <>
            <path d="M65 164 Q56 190 60 222 L72 224 Q76 196 74 166 Z" />
            <path d="M65 164 Q56 190 60 222 L72 224 Q76 196 74 166 Z" transform={espejo} />
        </>
    ),
    gemelos: (
        <>
            <path d="M61 238 Q57 262 61 290 L68 290 Q73 262 70 238 Z" />
            <path d="M61 238 Q57 262 61 290 L68 290 Q73 262 70 238 Z" transform={espejo} />
        </>
    ),
}

// El orden importa: las formas son opacas y la ultima queda arriba.
const FORMAS_ESPALDA = {
    deltoidesPosterior: (
        <>
            <ellipse cx="51" cy="66" rx="11" ry="13" transform="rotate(-18 51 66)" />
            <ellipse cx="51" cy="66" rx="11" ry="13" transform={`${espejo} rotate(-18 51 66)`} />
        </>
    ),
    triceps: (
        <>
            <ellipse cx="44" cy="97" rx="8" ry="17" transform="rotate(12 44 97)" />
            <ellipse cx="44" cy="97" rx="8" ry="17" transform={`${espejo} rotate(12 44 97)`} />
        </>
    ),
    antebrazos: (
        <>
            <path d="M44 116 Q46 136 36 154 L28 152 Q30 132 36 116 Z" />
            <path d="M44 116 Q46 136 36 154 L28 152 Q30 132 36 116 Z" transform={espejo} />
        </>
    ),
    dorsales: (
        <>
            <path d="M62 62 L69 98 L77 122 Q63 120 59 102 Q55 82 62 62 Z" />
            <path d="M62 62 L69 98 L77 122 Q63 120 59 102 Q55 82 62 62 Z" transform={espejo} />
        </>
    ),
    lumbares: <path d="M72 104 L80 110 L88 104 L91 142 Q80 146 69 142 Z" />,
    // Despues de dorsales y lumbares: queda dibujado encima.
    trapecio: <path d="M80 44 L97 58 L89 96 L80 104 L71 96 L63 58 Z" />,
    gluteos: (
        <>
            <path d="M80.5 146 Q62 144 62 158 Q63 172 80.5 170 Z" />
            <path d="M80.5 146 Q62 144 62 158 Q63 172 80.5 170 Z" transform={espejo} />
        </>
    ),
    isquios: (
        <>
            <path d="M63 176 Q57 198 61 224 L72 224 Q77 200 76 176 Z" />
            <path d="M63 176 Q57 198 61 224 L72 224 Q77 200 76 176 Z" transform={espejo} />
        </>
    ),
    gemelos: (
        <>
            <path d="M60 238 Q54 254 60 274 Q64 290 68 290 Q74 262 71 238 Z" />
            <path d="M60 238 Q54 254 60 274 Q64 290 68 290 Q74 262 71 238 Z" transform={espejo} />
        </>
    ),
}

/* ---------- Componente ---------- */

const Figura = ({ formas, espalda, seleccion, onElegir, titulo }) => {
    const { t } = useLang()
    return (
        <figure className="flex flex-col items-center">
            <svg viewBox="20 0 120 310" className="w-full max-w-[150px] h-auto" role="group" aria-label={titulo}>
                <Base espalda={espalda} />
                {Object.entries(formas).map(([id, forma]) => {
                    const activa = seleccion === id
                    const etiqueta = t(REGIONES[id].key)
                    return (
                        <g
                            key={id}
                            role="button"
                            tabIndex={0}
                            aria-label={etiqueta}
                            aria-pressed={activa}
                            onClick={() => onElegir(activa ? null : id)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onElegir(activa ? null : id) }
                            }}
                            className={`cursor-pointer outline-none transition-colors stroke-[1.2]
                                focus-visible:stroke-accent focus-visible:stroke-2
                                ${activa
                                    ? 'fill-accent stroke-accent'
                                    : 'fill-[color-mix(in_oklab,var(--color-ink)_16%,var(--color-raised))] stroke-[color-mix(in_oklab,var(--color-ink)_38%,var(--color-raised))] hover:fill-[color-mix(in_oklab,var(--color-accent)_45%,var(--color-raised))] hover:stroke-accent'}`}
                        >
                            <title>{etiqueta}</title>
                            {forma}
                        </g>
                    )
                })}
            </svg>
            <figcaption className="text-xs font-medium text-ink-faint mt-1">{titulo}</figcaption>
        </figure>
    )
}

export const BodyMap = ({ seleccion, onElegir }) => {
    const { t } = useLang()
    return (
        <div className="grid grid-cols-2 gap-2 sm:gap-6 max-w-sm mx-auto">
            <Figura formas={FORMAS_FRENTE} seleccion={seleccion} onElegir={onElegir} titulo={t('body.front')} />
            <Figura formas={FORMAS_ESPALDA} espalda seleccion={seleccion} onElegir={onElegir} titulo={t('body.back')} />
        </div>
    )
}
