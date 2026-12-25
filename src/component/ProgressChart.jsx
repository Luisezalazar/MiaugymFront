import React, { useMemo } from 'react'
import { useLang } from '../context/language'
import { diasEntre } from '../services/localDate'
import { convertirPeso, unidad } from './workout/setsModel'

/*
  Progresión de peso de un ejercicio.

  SVG a mano y no una librería de gráficos: es una sola serie de pocos puntos,
  y una dependencia de charting pesaría más que toda esta pantalla.

  Los colores salen de los tokens del tema (currentColor y las variables), así
  que funciona igual en claro y en oscuro.
*/

const ALTO = 120
const ANCHO = 320
const MARGEN = { top: 12, right: 10, bottom: 22, left: 34 }

/*
  Tambien dibuja el peso corporal (pantalla Peso): ahi llega `meta`, que se
  marca con una linea, y la diferencia es buena si te acerca a la meta (bajar
  no siempre es malo, ni subir siempre bueno). `sufijo` cambia la unidad que
  se escribe cuando no es un peso ("reps").

  Con `porFecha` la distancia entre puntos es la de los dias: una pausa de un
  mes se ve como un mes.
*/
export const ProgressChart = ({ datos, meta = null, vacio = null, sufijo = null, porFecha = false }) => {
    const { t, lang } = useLang()

    /*
      Se ordenan de viejo a nuevo y se descartan los pesos no medibles: el
      campo es texto libre y "corporal" no va en un eje numérico.
    */
    /*
      Todo se dibuja en la unidad del registro mas reciente: si un dia lo
      hiciste en una maquina en libras, ese punto se convierte en vez de
      saltar 60 -> 132 como si hubieras duplicado el peso.
    */
    const u = useMemo(() => {
        const reciente = [...(datos || [])].sort((a, b) => b.localDate.localeCompare(a.localDate))[0]
        return unidad(reciente?.unit)
    }, [datos])

    const puntos = useMemo(() => {
        return (datos || [])
            .map(d => ({ ...d, peso: Number(String(convertirPeso(d.weight, unidad(d.unit), u)).replace(',', '.')) }))
            .filter(d => Number.isFinite(d.peso) && d.peso > 0)
            .sort((a, b) => a.localDate.localeCompare(b.localDate))
    }, [datos, u])

    if (puntos.length < 2) {
        return <p className="text-sm text-ink-faint">{vacio ?? t('track.progressionEmpty')}</p>
    }

    const medida = sufijo ?? u
    const conMeta = Number.isFinite(meta) && meta > 0
    const pesos = [...puntos.map(p => p.peso), ...(conMeta ? [meta] : [])]
    const min = Math.min(...pesos)
    const max = Math.max(...pesos)
    // Un margen del 10% evita que la línea quede pegada a los bordes, y el
    // mínimo de 1 evita dividir por cero cuando todos los pesos son iguales.
    const rango = Math.max(max - min, 1)
    const pisoY = min - rango * 0.1
    const techoY = max + rango * 0.1

    const anchoUtil = ANCHO - MARGEN.left - MARGEN.right
    const altoUtil = ALTO - MARGEN.top - MARGEN.bottom

    const total = diasEntre(puntos[0].localDate, puntos[puntos.length - 1].localDate)
    const x = (i) => MARGEN.left + anchoUtil * (porFecha && total > 0
        ? diasEntre(puntos[0].localDate, puntos[i].localDate) / total
        : i / (puntos.length - 1))
    const y = (peso) => MARGEN.top + altoUtil - ((peso - pisoY) / (techoY - pisoY)) * altoUtil

    const linea = puntos.map((p, i) => `${i === 0 ? 'M' : 'L'} ${x(i).toFixed(1)} ${y(p.peso).toFixed(1)}`).join(' ')
    const area = `${linea} L ${x(puntos.length - 1).toFixed(1)} ${MARGEN.top + altoUtil} L ${x(0).toFixed(1)} ${MARGEN.top + altoUtil} Z`

    const ultimo = puntos[puntos.length - 1]
    const primero = puntos[0]
    const diferencia = ultimo.peso - primero.peso
    const mejora = conMeta
        ? Math.abs(ultimo.peso - meta) < Math.abs(primero.peso - meta)
        : diferencia > 0

    const num = (v) => (lang === 'es' ? String(v).replace('.', ',') : String(v))

    const fechaCorta = (iso) =>
        new Date(`${iso}T12:00:00`).toLocaleDateString(
            lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'short' })

    return (
        <div>
            <svg
                viewBox={`0 0 ${ANCHO} ${ALTO}`}
                className="w-full h-auto"
                role="img"
                aria-label={`${t('track.progression')}: ${num(primero.peso)} ${medida} → ${num(ultimo.peso)} ${medida}`}
            >
                {/* Referencias de mínimo y máximo */}
                {[max, min].map((v, i) => (
                    <g key={i}>
                        <line
                            x1={MARGEN.left} x2={ANCHO - MARGEN.right}
                            y1={y(v)} y2={y(v)}
                            stroke="var(--color-line)" strokeWidth="1" strokeDasharray="3 3"
                        />
                        <text
                            x={MARGEN.left - 6} y={y(v) + 3}
                            textAnchor="end" fontSize="9"
                            fill="var(--color-ink-faint)"
                        >
                            {num(v)}
                        </text>
                    </g>
                ))}

                {conMeta && (
                    <g>
                        <line
                            x1={MARGEN.left} x2={ANCHO - MARGEN.right}
                            y1={y(meta)} y2={y(meta)}
                            stroke="var(--color-success)" strokeWidth="1.5" strokeDasharray="6 4"
                        />
                        {/* Del lado donde la curva esta mas lejos de la meta: asi no se pisan. */}
                        <text x={mejora ? MARGEN.left + 4 : ANCHO - MARGEN.right} y={y(meta) - 4}
                            textAnchor={mejora ? 'start' : 'end'} fontSize="9" fill="var(--color-success)">
                            {t('goal.target')} {num(meta)}
                        </text>
                    </g>
                )}

                <path d={area} fill="var(--color-accent)" opacity="0.12" />
                <path d={linea} fill="none" stroke="var(--color-accent)" strokeWidth="2"
                    strokeLinejoin="round" strokeLinecap="round" />

                {puntos.map((p, i) => (
                    <circle
                        key={i}
                        cx={x(i)} cy={y(p.peso)}
                        r={i === puntos.length - 1 ? 4 : 2.5}
                        fill="var(--color-accent)"
                    >
                        <title>{`${fechaCorta(p.localDate)}: ${num(p.peso)} ${medida}`}</title>
                    </circle>
                ))}

                {/* Solo las fechas de los extremos: con más se superponen */}
                <text x={MARGEN.left} y={ALTO - 6} fontSize="9" fill="var(--color-ink-faint)">
                    {fechaCorta(primero.localDate)}
                </text>
                <text x={ANCHO - MARGEN.right} y={ALTO - 6} fontSize="9"
                    textAnchor="end" fill="var(--color-ink-faint)">
                    {fechaCorta(ultimo.localDate)}
                </text>
            </svg>

            <div className="flex items-baseline justify-between mt-1 text-sm">
                <span className="text-ink-muted tabular-nums">
                    {num(primero.peso)} {medida} → <span className="font-semibold text-ink">{num(ultimo.peso)} {medida}</span>
                </span>
                {diferencia !== 0 && (
                    <span className={`font-medium tabular-nums ${mejora ? 'text-success' : 'text-warning'}`}>
                        {diferencia > 0 ? '+' : ''}{num(Math.round(diferencia * 10) / 10)} {medida}
                    </span>
                )}
            </div>
        </div>
    )
}
