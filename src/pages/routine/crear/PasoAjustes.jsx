import React from 'react'
import { ArrowDown, ArrowUp, Minus, Plus, Trash2 } from 'lucide-react'
import { ExerciseFrame } from '../../../component/ExerciseFrame'
import { esCorporal } from '../../../component/workout/equipo'
import { useLang } from '../../../context/language'
import { mmss, opcionesDescanso } from '../../../services/armarRutina'

const ICONO = 'w-10 h-10 grid place-items-center rounded-lg text-ink-muted hover:text-ink hover:bg-sunken transition disabled:opacity-30 disabled:hover:bg-transparent'
const MAX_SERIES = 12

export const PasoAjustes = ({ elegidos, onCambiar, onMover, onQuitar, descanso, descansoSugerido, onDescanso }) => {
    const { t } = useLang()

    return (
        <div className="space-y-7">
            <section>
                <h2 className="font-display text-lg mb-3">{t('crear.rest')}</h2>
                <div role="group" aria-label={t('crear.rest')} className="flex flex-wrap gap-2">
                    {opcionesDescanso(descansoSugerido).map(s => (
                        <button key={s} type="button" aria-pressed={descanso === s} onClick={() => onDescanso(s)}
                            className={`rounded-full border px-3.5 py-2 text-sm font-medium tabular-nums transition
                                ${descanso === s ? 'bg-accent border-accent text-on-accent' : 'bg-raised border-line-strong hover:border-accent'}`}>
                            {s === 0 ? t('crear.noTimer') : mmss(s)}
                        </button>
                    ))}
                </div>
            </section>

            <section>
                <h2 className="font-display text-lg">{t('form.exercises')}</h2>
                <p className="text-sm text-ink-muted mt-0.5 mb-3">{t('crear.adjustHint')}</p>
                <ol className="grid lg:grid-cols-2 gap-3">
                    {elegidos.map((x, i) => {
                        const corporal = esCorporal(x.equipment)
                        const id = (campo) => `${campo}-${x.clave}`
                        return (
                            <li key={x.clave} className="bg-raised border border-line rounded-2xl p-4">
                                <div className="flex items-center gap-3">
                                    <ExerciseFrame slug={x.slug} size={44} />
                                    <h3 className="flex-1 min-w-0 font-semibold leading-snug break-words">{x.name}</h3>
                                    <div className="flex shrink-0 -mr-2">
                                        <button type="button" onClick={() => onMover(i, -1)} disabled={i === 0}
                                            aria-label={`${t('form.moveUp')}: ${x.name}`} className={ICONO}><ArrowUp size={18} /></button>
                                        <button type="button" onClick={() => onMover(i, 1)} disabled={i === elegidos.length - 1}
                                            aria-label={`${t('form.moveDown')}: ${x.name}`} className={ICONO}><ArrowDown size={18} /></button>
                                        <button type="button" onClick={() => onQuitar(x.clave)}
                                            aria-label={t('crear.remove', { m: x.name })} className={`${ICONO} hover:text-danger`}><Trash2 size={18} /></button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-[auto_1fr_1fr] gap-2 mt-3">
                                    <div role="group" aria-label={t('form.series')}>
                                        <span className="block text-sm text-ink-muted mb-1">{t('form.series')}</span>
                                        <div className="flex items-center rounded-[0.875rem] border border-line-strong bg-field">
                                            <button type="button" onClick={() => onCambiar(x.clave, { series: x.series - 1 })} disabled={x.series <= 1}
                                                aria-label={t('crear.lessSets')} className="w-9 h-[2.625rem] grid place-items-center disabled:opacity-30"><Minus size={16} /></button>
                                            <span aria-live="polite" className="w-6 text-center font-semibold tabular-nums">{x.series}</span>
                                            <button type="button" onClick={() => onCambiar(x.clave, { series: x.series + 1 })} disabled={x.series >= MAX_SERIES}
                                                aria-label={t('crear.moreSets')} className="w-9 h-[2.625rem] grid place-items-center disabled:opacity-30"><Plus size={16} /></button>
                                        </div>
                                    </div>
                                    <div className="min-w-0">
                                        <label htmlFor={id('reps')} className="block text-sm text-ink-muted mb-1">{t('form.reps')}</label>
                                        <input id={id('reps')} type="text" value={x.repetitions} maxLength={20} autoComplete="off"
                                            onChange={(e) => onCambiar(x.clave, { repetitions: e.target.value })} className="campo w-full px-3" />
                                    </div>
                                    <div className="min-w-0">
                                        <label htmlFor={id('peso')} className="block text-sm text-ink-muted mb-1">{t(corporal ? 'track.extraWeight' : 'form.weight')}</label>
                                        <div className="relative">
                                            <input id={id('peso')} type="text" inputMode="decimal" value={x.weight} maxLength={12} autoComplete="off"
                                                onChange={(e) => onCambiar(x.clave, { weight: e.target.value })}
                                                placeholder={corporal ? '–' : '0'} className="campo w-full pl-3 pr-10" />
                                            {/* La unidad se toca para cambiarla: hay maquinas en libras. */}
                                            <button type="button" onClick={() => onCambiar(x.clave, { unit: x.unit === 'lb' ? 'kg' : 'lb' })}
                                                aria-label={`${t('track.unit')}: ${x.unit}`} title={t('track.unitToggle')}
                                                className="absolute right-1.5 top-1/2 -translate-y-1/2 px-1.5 py-1.5 rounded-md text-xs font-semibold bg-accent-soft text-accent">
                                                {x.unit}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        )
                    })}
                </ol>
            </section>
        </div>
    )
}
