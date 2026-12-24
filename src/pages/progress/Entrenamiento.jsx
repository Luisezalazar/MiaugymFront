import React, { useState } from 'react'
import { ChevronDown, Pencil, StickyNote, Trash2 } from 'lucide-react'
import { useLang } from '../../context/language'
import { useAbrirFicha } from '../../component/ficha/useAbrirFicha'
import { formatRegistro } from '../../services/format'
import { seriesDe } from './progreso'

/* Un entrenamiento del historial: cerrado es un renglon, abierto trae todo. */
export const Entrenamiento = ({ sesion, fecha, abiertoAlInicio, onEditar, onBorrar }) => {
    const { t, lang } = useLang()
    const abrirFicha = useAbrirFicha()
    const [abierto, setAbierto] = useState(abiertoAlInicio)
    // Borrar es en dos pasos dentro de la tarjeta, sin el confirm() del navegador.
    const [confirmando, setConfirmando] = useState(false)

    return (
        <li className="bg-raised border border-line rounded-2xl">
            <button type="button" onClick={() => setAbierto(v => !v)} aria-expanded={abierto}
                className="w-full flex items-center gap-3 p-4 text-left rounded-2xl">
                <span className="flex-1 min-w-0">
                    <span className="block font-semibold break-words">{sesion.routineName}</span>
                    <span className="block text-sm text-ink-muted first-letter:uppercase">{fecha}</span>
                </span>
                <span className="shrink-0 text-right text-sm text-ink-muted tabular-nums">
                    <span className="block font-semibold text-ink">{t('musc.sets', { n: seriesDe(sesion) })}</span>
                    {sesion.volume > 0 && `${sesion.volume.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')} kg`}
                </span>
                <ChevronDown size={18} className={`shrink-0 text-ink-faint transition ${abierto ? 'rotate-180' : ''}`} />
            </button>

            {abierto && (
                <div className="px-4 pb-4">
                    {sesion.logs?.length > 0 && (
                        <ul className="pt-3 border-t border-line space-y-1.5">
                            {sesion.logs.map(l => (
                                <li key={l.id} className="flex justify-between gap-3 text-sm">
                                    <button type="button" onClick={() => abrirFicha(l.name, l.exercise?.slug)} title={t('ficha.open')}
                                        className="min-w-0 break-words text-left underline decoration-line-strong underline-offset-4 hover:text-accent transition">{l.name}</button>
                                    <span className="text-ink-muted text-right tabular-nums">{formatRegistro(l)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                    {sesion.notes && (
                        <p className="flex items-start gap-2 mt-3 text-sm text-ink-muted">
                            <StickyNote size={15} className="shrink-0 mt-0.5 text-ink-faint" />
                            <span className="min-w-0 break-words">{sesion.notes}</span>
                        </p>
                    )}

                    {confirmando ? (
                        <div role="alert" className="mt-4 p-3 rounded-xl bg-danger-soft border border-danger">
                            <p className="text-sm">{t('track.confirmDelete')}</p>
                            <div className="flex gap-2 mt-2.5">
                                <button type="button" onClick={() => onBorrar(sesion)} className="btn btn-danger btn-sm">
                                    <Trash2 size={15} /> {t('track.deleteConfirm')}
                                </button>
                                <button type="button" onClick={() => setConfirmando(false)} className="btn btn-secondary btn-sm">
                                    {t('track.cancel')}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex gap-2 mt-4">
                            <button type="button" onClick={() => onEditar(sesion)} className="btn btn-secondary btn-sm">
                                <Pencil size={15} /> {t('routine.edit')}
                            </button>
                            <button type="button" onClick={() => setConfirmando(true)} className="btn btn-secondary btn-sm">
                                <Trash2 size={15} /> {t('track.deleteConfirm')}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </li>
    )
}
