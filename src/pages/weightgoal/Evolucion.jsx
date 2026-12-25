import React, { useState } from 'react'
import { useLang } from '../../context/language'
import { ProgressChart } from '../../component/ProgressChart'
import { diasEntre, fechaLocal } from '../../services/localDate'

const PERIODOS = [['goal.month', 30], ['goal.quarter', 90], ['goal.all', Infinity]]

/* La curva del peso. Los periodos aparecen cuando ya hay mas de un mes anotado. */
export const Evolucion = ({ puntos, meta }) => {
    const { t } = useLang()
    const [dias, setDias] = useState(Infinity)
    const hoy = fechaLocal()
    const del = (n) => puntos.filter(p => diasEntre(p.localDate, hoy) <= n)
    const conPeriodos = puntos.length > 2 && diasEntre(puntos[0].localDate, hoy) > 30

    return (
        <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h2 className="font-display text-lg">{t('goal.evolution')}</h2>
                {conPeriodos && (
                    <div className="flex gap-1.5">
                        {PERIODOS.map(([texto, n]) => (
                            <button key={texto} type="button" onClick={() => setDias(n)} aria-pressed={dias === n} disabled={del(n).length < 2}
                                className={`px-3 py-1.5 rounded-full border text-sm font-medium transition disabled:opacity-40
                                    ${dias === n ? 'bg-accent text-on-accent border-accent' : 'bg-raised border-line text-ink-muted enabled:hover:text-ink'}`}>
                                {t(texto)}
                            </button>
                        ))}
                    </div>
                )}
            </div>
            <div className="bg-raised border border-line rounded-2xl p-4">
                <div className="max-w-2xl mx-auto">
                    <ProgressChart datos={conPeriodos ? del(dias) : puntos} meta={meta} vacio={t('goal.chartEmpty')} porFecha />
                </div>
            </div>
        </section>
    )
}
