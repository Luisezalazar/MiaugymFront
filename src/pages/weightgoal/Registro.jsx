import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, ChevronDown, Pencil, Trash2 } from 'lucide-react'
import { useLang } from '../../context/language'
import { notaVisible, pesoTexto } from '../../services/peso'
import { fechaCorta } from './registros'

/* Un registro del historial: cerrado es un renglon, abierto deja editarlo o borrarlo. */
export const Registro = ({ registro, cambio, acerca, onBorrar }) => {
    const { t, lang } = useLang()
    const [abierto, setAbierto] = useState(false)
    const [confirmando, setConfirmando] = useState(false)
    const [borrando, setBorrando] = useState(false)
    const [error, setError] = useState('')
    const nota = notaVisible(registro.objective)
    const fotos = registro.images?.length || 0

    const borrar = async () => {
        setBorrando(true)
        setError('')
        const problema = await onBorrar(registro.id)
        if (problema) { setError(problema); setBorrando(false) }
    }

    return (
        <li className="bg-raised border border-line rounded-2xl">
            <button type="button" onClick={() => setAbierto(v => !v)} aria-expanded={abierto} className="w-full flex items-center gap-3 p-4 text-left rounded-2xl">
                <span className="flex-1 min-w-0">
                    <span className="flex items-center gap-2 font-semibold">
                        {fechaCorta(registro.dia, lang)}
                        {fotos > 0 && (
                            <span className="flex items-center gap-1 text-sm font-normal text-ink-muted">
                                <Camera size={15} aria-hidden="true" /> {fotos}<span className="sr-only"> {t('goal.photos')}</span>
                            </span>
                        )}
                    </span>
                    {nota && <span className={`block text-sm text-ink-muted ${abierto ? 'break-words' : 'truncate'}`}>{nota}</span>}
                </span>
                <span className="shrink-0 text-right tabular-nums">
                    <span className="block font-display text-xl leading-tight">{registro.kg ? `${pesoTexto(registro.kg, lang)} kg` : registro.weight}</span>
                    {/* Alejarse de la meta no se pinta de rojo: un dia suelto no dice nada. */}
                    {Boolean(cambio) && (
                        <span className={`block text-sm ${acerca ? 'text-success' : 'text-ink-muted'}`}>
                            {cambio > 0 ? '+' : '−'}{pesoTexto(Math.abs(cambio), lang)}
                        </span>
                    )}
                </span>
                <ChevronDown size={18} className={`shrink-0 text-ink-faint transition ${abierto ? 'rotate-180' : ''}`} />
            </button>

            {abierto && (
                <div className="px-4 pb-4">
                    {confirmando ? (
                        <div role="alert" className="p-3 rounded-xl bg-danger-soft border border-danger">
                            <p className="text-sm">{t(fotos ? 'goal.confirmDeletePhotos' : 'goal.confirmDelete')}</p>
                            {error && <p className="mt-1.5 text-sm font-semibold text-danger">{error}</p>}
                            <div className="flex gap-2 mt-2.5">
                                <button type="button" onClick={borrar} disabled={borrando} className="btn btn-danger btn-sm">
                                    <Trash2 size={15} /> {t('track.deleteConfirm')}
                                </button>
                                <button type="button" onClick={() => { setConfirmando(false); setError('') }} disabled={borrando} className="btn btn-secondary btn-sm">
                                    {t('goal.cancel')}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex gap-2 pt-3 border-t border-line">
                            <Link to={`/editGoal/${registro.id}`} className="btn btn-secondary btn-sm"><Pencil size={15} /> {t('routine.edit')}</Link>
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
