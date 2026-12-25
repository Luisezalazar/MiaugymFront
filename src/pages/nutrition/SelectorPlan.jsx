import React from 'react'
import { useLang } from '../../context/language'
import { PLANES_ID } from '../../services/nutricion'

/* Deficit, recomposicion, volumen o mantenimiento. */
export const SelectorPlan = ({ valor, onElegir }) => {
    const { t } = useLang()
    return (
        <div role="group" aria-label={t('nutri.goal')} className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PLANES_ID.map(id => (
                <button key={id} type="button" aria-pressed={valor === id} onClick={() => onElegir(id)}
                    className={`px-3 py-2.5 rounded-xl border font-semibold transition
                        ${valor === id ? 'bg-accent text-on-accent border-accent' : 'bg-raised border-line text-ink-muted hover:border-accent hover:text-ink'}`}>
                    {t(`nutri.${id}`)}
                </button>
            ))}
        </div>
    )
}
