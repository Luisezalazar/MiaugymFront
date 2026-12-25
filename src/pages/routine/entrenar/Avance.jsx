import React from 'react'
import { useLang } from '../../../context/language'
import { contarSeries } from './ejercicio'

/*
  Avance del entrenamiento: un tramo por ejercicio, que se llena con sus
  series. Tocar uno lleva a ese ejercicio.
*/
export const Avance = ({ ejercicios, filas, registros, activo = null, onIr }) => {
    const { t } = useLang()
    const cuentas = ejercicios.map((e, i) => contarSeries(e, filas[i]))
    const terminados = ejercicios.filter((_, i) => registros[i]).length

    return (
        <div>
            <div className="flex items-baseline justify-between gap-3 text-sm tabular-nums">
                <span className="text-ink-muted">{t('train.exercisesOf', { n: terminados, total: ejercicios.length })}</span>
                <span className="font-semibold text-ink">
                    {t('train.setsOf', { n: cuentas.reduce((s, c) => s + c.hechas, 0), total: cuentas.reduce((s, c) => s + c.total, 0) })}
                </span>
            </div>
            <div className="flex gap-1 mt-0.5 -mb-2">
                {cuentas.map((c, i) => (
                    <button key={i} type="button" onClick={() => onIr(i)}
                        aria-label={t('train.goToExercise', { n: i + 1 })}
                        aria-current={i === activo ? 'step' : undefined}
                        className="flex-1 py-2 group">
                        <span className={`block h-2 rounded-full overflow-hidden bg-line transition
                            ${i === activo ? 'ring-2 ring-accent ring-offset-2 ring-offset-surface' : 'group-hover:bg-line-strong'}`}>
                            <span className={`block h-full rounded-full transition-all duration-300 ${registros[i] ? 'bg-success' : 'bg-accent'}`}
                                style={{ width: registros[i] ? '100%' : `${(c.hechas / c.total) * 100}%` }} />
                        </span>
                    </button>
                ))}
            </div>
        </div>
    )
}
