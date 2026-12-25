import React, { useEffect } from 'react'
import { Check, Timer, Trash2, Undo2, X } from 'lucide-react'
import { useLang } from '../../context/language'
import { ExerciseFrame } from '../ExerciseFrame'
import { LastTime } from '../LastTime'
import { EjercicioSeries } from './SetsEditor'
import { SerieActual } from './SerieActual'
import { seriesHechas } from './setsModel'

/*
  Anotar un ejercicio mientras entrenas. `modo`:
    'serie'     la que acabas de hacer (serie = su indice), una sola y en
                grande. En la ultima planeada el boton cierra el ejercicio.
    'corregir'  todas las series de un ejercicio que sigue abierto
    'ejercicio' registrarlo entero de una

  Se muestra el descanso en curso: este panel tapa el cronometro y es justo
  el momento en que lo estas mirando.
*/
export const LogExercise = ({
    fila, modo = 'ejercicio', serie = null, registrado, ultimo, descanso,
    onChange, onGuardar, onGuardarSerie, onQuitar, onDeshacerSerie, onCerrar,
}) => {
    const { t } = useLang()

    useEffect(() => {
        if (!fila) return
        const alTeclear = (e) => { if (e.key === 'Escape') onCerrar() }
        document.addEventListener('keydown', alTeclear)
        return () => document.removeEventListener('keydown', alTeclear)
    }, [fila, onCerrar])

    if (!fila) return null
    const hechas = seriesHechas(fila)
    const esSerie = modo === 'serie'
    const completo = hechas >= (fila.plannedSets || 1)
    const cierra = modo === 'ejercicio' || (esSerie && completo)
    // Lo que hace el boton grande, y tambien "Listo" en el teclado del celular.
    const accionPrincipal = cierra ? onGuardar : onGuardarSerie

    return (
        <div
            className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
            onClick={onCerrar}
        >
            <div
                className="w-full sm:max-w-md max-h-[90vh] flex flex-col bg-raised border border-line
                    rounded-t-2xl sm:rounded-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={t('track.logTitle')}
            >
                {/* Agarradera: en el celular sugiere que es un panel que se cierra */}
                <div className="sm:hidden mx-auto mt-2 h-1 w-10 rounded-full bg-line" />

                <div className="flex items-start gap-3 px-5 pt-4 pb-3">
                    <ExerciseFrame slug={fila.slug} size={48} />
                    <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
                            {esSerie
                                ? t('track.setOf', { n: serie + 1, total: Math.max(fila.plannedSets, serie + 1) })
                                : t(modo === 'corregir' ? 'track.fixTitle' : 'track.logTitle')}
                        </div>
                        <h2 className="text-lg font-display text-ink leading-tight truncate">{fila.name}</h2>
                        <div className="text-xs text-ink-muted mt-0.5 tabular-nums">
                            {t('track.planned')}: {fila.plannedSets} × {fila.repetitions}
                        </div>
                        {ultimo && (
                            <div className="mt-1">
                                <LastTime registro={ultimo} />
                            </div>
                        )}
                    </div>
                    <button
                        onClick={onCerrar}
                        aria-label={t('catalog.close')}
                        className="p-2 -mr-2 rounded-md text-ink-muted hover:text-ink hover:bg-sunken transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                {descanso && (
                    <div className="mx-5 mb-3 flex items-center gap-2 px-3 py-2 rounded-lg bg-accent-soft text-accent text-sm font-medium">
                        <Timer size={16} className="shrink-0" />
                        {t('train.rest')}
                        <span className="ml-auto font-mono font-bold tabular-nums" translate="no">{descanso}</span>
                    </div>
                )}

                <div className="flex-1 overflow-y-auto px-5 pt-1 pb-4">
                    {esSerie ? (
                        <SerieActual key={serie} fila={fila} serie={serie} onChange={onChange} onEnviar={accionPrincipal} />
                    ) : (
                        <>
                            {modo === 'ejercicio' && <p className="text-sm text-ink-muted mb-3">{t('track.setsHint')}</p>}
                            <EjercicioSeries fila={fila} onChange={onChange} sinEncabezado onEnviar={accionPrincipal} />
                        </>
                    )}
                </div>

                <div className="px-5 py-4 border-t border-line flex flex-wrap items-center gap-3">
                    {registrado && !esSerie && (
                        <button
                            type="button"
                            onClick={onQuitar}
                            aria-label={t('track.unlog')}
                            title={t('track.unlog')}
                            className="btn btn-secondary btn-icon hover:text-danger hover:border-danger hover:bg-danger-soft"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                    {/* Serie sumada sin querer: no se anota. */}
                    {esSerie && (
                        <button
                            type="button"
                            onClick={onDeshacerSerie}
                            aria-label={t('train.undoSet')}
                            title={t('train.undoSet')}
                            className="btn btn-secondary btn-icon hover:text-danger hover:border-danger hover:bg-danger-soft"
                        >
                            <Undo2 size={18} />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={accionPrincipal}
                        className="btn btn-primary btn-lg flex-1"
                    >
                        <Check size={18} />
                        {modo === 'ejercicio' ? t('track.logSave', { n: hechas })
                            : modo === 'corregir' ? t('track.saveChanges')
                                : completo ? t('track.saveAndFinish') : t('track.saveSet', { n: serie + 1 })}
                    </button>
                    {/* Hoy no das mas: se puede terminar antes de lo planeado. */}
                    {!cierra && hechas > 0 && (
                        <button type="button" onClick={onGuardar}
                            className="w-full py-2 -mb-2 text-sm font-semibold text-ink-muted hover:text-ink transition">
                            {t('track.finishWith', { n: hechas })}
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
