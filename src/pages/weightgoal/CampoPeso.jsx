import React from 'react'
import { useLang } from '../../context/language'

/* Solo el numero, en kg: con eso se arma el grafico y el "te faltan". */
export const CampoPeso = ({ id, valor, onChange, className = '', ...resto }) => {
    const { t, lang } = useLang()
    return (
        <span className={`relative block min-w-0 ${className}`}>
            <input id={id} type="text" inputMode="decimal" autoComplete="off" value={valor} onChange={(e) => onChange(e.target.value)}
                pattern="\d{2,3}([.,]\d{1,2})?" title={t('goal.errWeight')} placeholder={lang === 'es' ? '78,5' : '78.5'}
                className="campo w-full pl-3 pr-10 tabular-nums" {...resto} />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-faint pointer-events-none">kg</span>
        </span>
    )
}
