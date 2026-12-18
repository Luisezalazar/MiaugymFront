import React, { useEffect } from 'react'
import { Check, Timer, Trash2, Undo2, X } from 'lucide-react'
import { useLang } from '../../context/language'
import { ExerciseFrame } from '../ExerciseFrame'
import { LastTime } from '../LastTime'
import { EjercicioSeries } from './SetsEditor'
import { seriesHechas } from './setsModel'

/*
  Registrar UN ejercicio, apenas lo terminas.

  Antes el peso de cada serie se cargaba todo junto al final: una lista de
  ocho ejercicios para recordar de memoria. Ahora aparece al completar el
  ejercicio (o al tocar su tilde), con todas las series marcadas al peso del
  plan: lo normal es confirmar y seguir.

  Se muestra el descanso en curso: este panel tapa el cronometro y es justo
  el momento en que lo estas mirando.
*/
/*
  Con "+ Serie" (serie = numero de la serie recien hecha) el panel es para
  anotar esa serie: el cursor va a su peso y el boton guarda solo la serie.
  En la ultima planeada, el boton registra el ejercicio entero.
*/
export const LogExercise = ({
    fila, registrado, ultimo, descanso, serie = null, ultimaPlaneada = false,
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
    // Lo que hace el boton grande, y tambien "Listo" en el teclado del celular.
    const accionPrincipal = serie !== null && !ultimaPlaneada ? onGuardarSerie : onGuardar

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
                    <ExerciseFrame slug={fila.slug} size={48} tone="accent" />
                    <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint">
                            {serie !== null
                                ? t('track.setOf', { n: serie, total: fila.plannedSets })
                                : t('track.logTitle')}
                        </div>
                        <h2 className="text-lg font-semibold text-ink leading-tight truncate">{fila.name}</h2>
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

                <div className="flex-1 overflow-y-auto px-5 pb-4">
                    <p className="text-sm text-ink-muted mb-3">
                        {serie !== null ? t('track.setHint', { n: serie }) : t('track.setsHint')}
                    </p>
                    <EjercicioSeries fila={fila} onChange={onChange} sinEncabezado
                        serieActual={serie !== null ? serie - 1 : null}
                        onEnviar={accionPrincipal} />
                </div>

                <div className="px-5 py-4 border-t border-line flex items-center gap-3">
                    {registrado && serie === null && (
                        <button
                            type="button"
                            onClick={onQuitar}
                            aria-label={t('track.unlog')}
                            title={t('track.unlog')}
                            className="p-3 rounded-xl border border-line text-ink-faint
                                hover:text-danger hover:border-danger hover:bg-danger-soft transition"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                    {/* Serie sumada sin querer: no se anota. */}
                    {serie !== null && onDeshacerSerie && (
                        <button
                            type="button"
                            onClick={onDeshacerSerie}
                            aria-label={t('train.undoSet')}
                            title={t('train.undoSet')}
                            className="p-3 rounded-xl border border-line text-ink-faint
                                hover:text-danger hover:border-danger hover:bg-danger-soft transition"
                        >
                            <Undo2 size={18} />
                        </button>
                    )}
                    {/* Serie a mitad del ejercicio: se puede terminar antes de lo planeado. */}
                    {serie !== null && !ultimaPlaneada && (
                        <button
                            type="button"
                            onClick={onGuardar}
                            className="px-3 py-3 rounded-xl border border-line text-sm font-medium text-ink-muted
                                hover:text-ink hover:bg-sunken transition"
                        >
                            {t('track.finishExercise')}
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={accionPrincipal}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl
                            font-semibold bg-accent text-on-accent hover:bg-accent-hover transition"
                    >
                        <Check size={18} />
                        {serie === null
                            ? t('track.logSave', { n: hechas })
                            : ultimaPlaneada ? t('track.saveAndFinish') : t('track.saveSet', { n: serie })}
                    </button>
                </div>
            </div>
        </div>
    )
}
