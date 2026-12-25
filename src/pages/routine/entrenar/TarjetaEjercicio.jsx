import React from 'react'
import { ArrowLeftRight, Check, CheckCheck, ImagePlus, Info, Pencil, Undo2 } from 'lucide-react'
import { useLang } from '../../../context/language'
import { ExerciseFrame } from '../../../component/ExerciseFrame'
import { MovingFrames } from '../../../component/MovingFrames'
import { SinIlustracion } from '../../../component/ExerciseArt'
import { LastTime } from '../../../component/LastTime'
import { CambioDeHoy } from '../../../component/workout/CambioDeHoy'
import { proximaSerie, resumenSeries, seriesHechas } from '../../../component/workout/setsModel'
import { SeriesHoy } from './SeriesHoy'
import { Sugerencia } from './Sugerencia'
import { contarSeries, textoPlan } from './ejercicio'

const Dibujo = ({ ejercicio: e, activo, apagado, size }) => {
    if (!e.exercise?.slug) return <SinIlustracion nombre={e.name} size={size + 8} apagado={apagado} />
    const comun = { slug: e.exercise.slug, frameCount: e.exercise.frameCount || 3, size }
    return (
        <span className={`shrink-0 grid place-items-center rounded-xl bg-sunken ${apagado ? 'opacity-60' : ''}`}
            style={{ width: size + 8, height: size + 8 }}>
            {activo ? <MovingFrames {...comun} /> : <ExerciseFrame {...comun} />}
        </span>
    )
}

/*
  Un ejercicio en la lista. Terminado ocupa un renglon con lo que hiciste; el
  que sigue es el unico con el dibujo en movimiento y el boton lleno, para
  encontrarlo de un vistazo.
*/
export const TarjetaEjercicio = ({
    ejercicio: e, fila, terminado, activo, ultimo,
    onFicha, onAnotar, onRegistrar, onCorregir, onRestar, onCambiar, onDeshacerCambio, onVincular, onSubir,
}) => {
    const { t } = useLang()

    if (terminado) {
        return (
            <button type="button" onClick={onRegistrar}
                className="w-full p-3 flex items-center gap-3 text-left rounded-2xl bg-raised border border-line hover:border-success transition">
                <Dibujo ejercicio={e} apagado size={40} />
                <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-ink leading-snug">{e.name}</span>
                    <span className="flex items-start gap-1.5 mt-0.5 text-sm font-medium text-success tabular-nums">
                        <Check size={15} strokeWidth={3} className="shrink-0 mt-0.5" />
                        {resumenSeries(fila) || t('track.setsDoneN', { n: seriesHechas(fila) })}
                    </span>
                </span>
                <Pencil size={16} className="shrink-0 mr-1 text-ink-faint" />
            </button>
        )
    }

    const { hechas, total } = contarSeries(e, fila)
    const completo = hechas >= total
    const sigue = fila ? proximaSerie(fila) + 1 : 1

    return (
        <div className={`p-4 rounded-2xl bg-raised border ${activo ? 'border-accent' : 'border-line'}`}>
            <div className="flex items-start gap-3">
                <Dibujo ejercicio={e} activo={activo} size={64} />
                <div className="min-w-0 flex-1">
                    <h2 className="font-display text-lg leading-snug">
                        <button type="button" onClick={onFicha} title={t('ficha.open')} className="text-left hover:text-accent transition break-words">
                            {e.name} <Info size={16} aria-label={t('ficha.open')} className="inline align-[-0.1em] text-ink-muted" />
                        </button>
                    </h2>
                    <p className="text-sm text-ink-muted mt-0.5 tabular-nums">{textoPlan(e)}</p>
                    <div className="mt-1"><LastTime registro={ultimo} pesoPlaneado={e.weight} unidadPlan={e.unit} /></div>
                    <div className="mt-1"><CambioDeHoy ejercicio={e} onDeshacer={hechas === 0 ? onDeshacerCambio : null} /></div>
                    {!e.exercise?.slug && e.id && (
                        <button type="button" onClick={onVincular}
                            className="flex items-center gap-1.5 py-1 text-xs font-medium text-ink-muted hover:text-accent transition">
                            <ImagePlus size={14} /> {t('train.findIllustration')}
                        </button>
                    )}
                </div>
            </div>

            {hechas === 0 && <Sugerencia ejercicio={e} ultimo={ultimo} onSubir={onSubir} className="mt-3" />}

            <SeriesHoy ejercicio={e} fila={fila} onAnotar={onAnotar} onCorregir={onCorregir} className="mt-3.5" />

            <div className="flex items-center gap-2 mt-3.5">
                <button type="button" onClick={completo ? onRegistrar : onAnotar}
                    className={`btn flex-1 ${completo ? 'btn-success' : activo ? 'btn-primary' : 'btn-secondary'}`}>
                    {completo ? <><Check size={18} /> {t('track.finishExercise')}</> : `+ ${t('track.setN', { n: sigue })}`}
                </button>
                {hechas === 0 ? (
                    <>
                        {/* Maquina ocupada: otro ejercicio, solo por hoy. */}
                        <button type="button" onClick={onCambiar} aria-label={t('swap.change')} title={t('swap.change')}
                            className="btn btn-secondary btn-icon w-11 min-h-11"><ArrowLeftRight size={18} /></button>
                        <button type="button" onClick={onRegistrar} aria-label={t('train.markAll')} title={t('train.markAll')}
                            className="btn btn-secondary btn-icon w-11 min-h-11"><CheckCheck size={18} /></button>
                    </>
                ) : (
                    <button type="button" onClick={onRestar} aria-label={t('train.undoSet')} title={t('train.undoSet')}
                        className="btn btn-secondary btn-icon w-11 min-h-11"><Undo2 size={18} /></button>
                )}
            </div>
        </div>
    )
}
