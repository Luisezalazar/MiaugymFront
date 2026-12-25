import React, { useState } from 'react'
import { TrendingUp, X } from 'lucide-react'
import { useLang } from '../../../context/language'
import { formatWeight } from '../../../services/format'
import { sugerirPeso } from '../../../component/workout/progresion'

/* La vez pasada pudiste mas: subir el peso del plan con un toque. */
export const Sugerencia = ({ ejercicio, ultimo, onSubir, className = '' }) => {
    const { t } = useLang()
    const [descartada, setDescartada] = useState(false)
    const [subiendo, setSubiendo] = useState(false)
    // Sin id no es una fila de la rutina: no hay plan que cambiar.
    const s = ejercicio.id && !descartada && sugerirPeso(ejercicio, ultimo)
    if (!s) return null

    const subir = async () => { setSubiendo(true); await onSubir(s.peso); setSubiendo(false) }

    return (
        <div className={`flex items-center gap-2 pl-3 pr-1 py-1 rounded-xl bg-success-soft text-left ${className}`}>
            <span className="min-w-0 flex-1 text-xs text-ink">
                {t(s.motivo === 'reps' ? 'train.raiseWhyReps' : 'train.raiseWhyHeavier')}
            </span>
            <button type="button" disabled={subiendo} onClick={subir}
                className="shrink-0 h-9 px-2 inline-flex items-center gap-1.5 text-sm font-semibold text-success hover:underline disabled:opacity-50">
                <TrendingUp size={15} /> {t('train.raiseTo', { peso: formatWeight(s.peso, ejercicio.unit) })}
            </button>
            <button type="button" onClick={() => setDescartada(true)} aria-label={t('train.raiseDismiss')} title={t('train.raiseDismiss')}
                className="shrink-0 size-9 grid place-items-center rounded-lg text-ink-muted hover:text-ink transition">
                <X size={15} />
            </button>
        </div>
    )
}
