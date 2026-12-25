import React from 'react'
import { Check } from 'lucide-react'
import { useLang } from '../../../context/language'
import { formatWeight } from '../../../services/format'
import { proximaSerie } from '../../../component/workout/setsModel'
import { contarSeries } from './ejercicio'

/* "40 kg × 10", "40 kg", "10 reps", o vacio si no se anoto nada. */
const textoSerie = (serie, unidad, t) => {
    const peso = formatWeight(serie.peso, unidad)
    const reps = String(serie.reps ?? '').trim()
    if (peso && reps) return `${peso} × ${reps}`
    return peso || (reps && `${reps} ${t('track.reps').toLowerCase()}`)
}

/*
  Las series del ejercicio, una por una: con que peso y cuantas repeticiones
  hiciste las que ya estan. Tocar una hecha la corrige; tocar la que sigue la
  anota.
*/
export const SeriesHoy = ({ ejercicio, fila, terminado, onAnotar, onCorregir, className = '' }) => {
    const { t } = useLang()
    const { total } = contarSeries(ejercicio, fila)
    const sigue = fila ? proximaSerie(fila) : 0

    return (
        <ol className={`flex flex-wrap gap-1.5 ${className}`}>
            {Array.from({ length: Math.max(total, fila?.series.length || 0) }).map((_, i) => {
                const serie = fila?.series[i]
                if (serie?.hecha) {
                    return (
                        <li key={i}>
                            <button type="button" onClick={onCorregir}
                                aria-label={t('train.fixSet', { n: i + 1, texto: textoSerie(serie, fila.unidad, t) })}
                                className={`h-9 px-3 rounded-full inline-flex items-center gap-1.5 text-sm font-semibold tabular-nums transition hover:opacity-80
                                    ${terminado ? 'bg-success-soft text-success' : 'bg-accent-soft text-accent'}`}>
                                <Check size={14} strokeWidth={3} />
                                {textoSerie(serie, fila.unidad, t) || t('track.setN', { n: i + 1 })}
                            </button>
                        </li>
                    )
                }
                if (terminado) return null
                const base = 'h-9 min-w-9 px-3 rounded-full inline-flex items-center justify-center text-sm tabular-nums border'
                return (
                    <li key={i}>
                        {i === sigue ? (
                            <button type="button" onClick={onAnotar} aria-label={t('track.setN', { n: i + 1 })}
                                className={`${base} border-dashed border-accent text-ink font-semibold hover:bg-accent-soft transition`}>
                                {i + 1}
                            </button>
                        ) : (
                            <span className={`${base} border-line text-ink-muted`}>{i + 1}</span>
                        )}
                    </li>
                )
            })}
        </ol>
    )
}
