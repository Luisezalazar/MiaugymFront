import React from 'react'
import { Link } from 'react-router-dom'
import { Calculator, Info } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { armarNutricion } from '../../services/nutricion'
import { pesoTexto } from '../../services/peso'
import { COLORES } from '../food/colores'
import { miles } from './formato'
import { useNutricion } from './useNutricion'

const MACROS = [
    { id: 'proteina', kcal: 4, color: COLORES.protein },
    { id: 'hidratos', kcal: 4, color: COLORES.carbs },
    { id: 'grasas', kcal: 9, color: COLORES.fat },
]

/* Las calorias del dia en grande y como se reparten en los tres macros. */
export const TarjetaNumeros = ({ plan, children }) => {
    const { t, lang } = useLang()
    const total = MACROS.reduce((n, m) => n + plan[m.id] * m.kcal, 0)
    return (
        <section className="rounded-3xl bg-raised border border-line overflow-hidden">
            <div className="bg-accent text-on-accent p-5 sm:p-6">
                <p className="font-semibold">{t(`nutri.for.${plan.objetivo}`)}</p>
                <p className="font-display text-5xl sm:text-6xl tabular-nums leading-none mt-2">{miles(plan.kcal, lang)}</p>
                <p className="mt-1.5">{t('nutri.perDay')}</p>
            </div>
            <div className="p-5 sm:p-6">
                <div className="flex gap-0.5 h-3 rounded-full overflow-hidden" aria-hidden="true">
                    {MACROS.map(m => <div key={m.id} className={m.color} style={{ width: `${(plan[m.id] * m.kcal / total) * 100}%` }} />)}
                </div>
                <dl className="grid grid-cols-3 gap-3 mt-4">
                    {MACROS.map(m => (
                        <div key={m.id}>
                            <dt className="flex items-center gap-1.5 text-sm text-ink-muted">
                                <span className={`shrink-0 w-2.5 h-2.5 rounded-full ${m.color}`} aria-hidden="true" />{t(`nutri.${m.id}`)}
                            </dt>
                            <dd className="font-display text-2xl tabular-nums">{plan[m.id]} g</dd>
                        </div>
                    ))}
                </dl>
                {plan.ritmo && (
                    <p className="text-sm text-ink-muted mt-4">
                        {t(`nutri.rate.${plan.objetivo}`, { a: pesoTexto(plan.ritmo[0], lang), b: pesoTexto(plan.ritmo[1], lang) })}
                    </p>
                )}
                {plan.aviso && (
                    <p className="flex gap-2 mt-4 p-3 rounded-xl bg-warning-soft text-sm">
                        <Info size={17} className="shrink-0 mt-0.5 text-warning" /> <span>{t(`nutri.warn.${plan.aviso}`)}</span>
                    </p>
                )}
                {children}
            </div>
        </section>
    )
}

/* Invitacion a cargar los datos, para quien todavia no lo hizo. */
export const SinNumeros = () => {
    const { t } = useLang()
    return (
        <section className="rounded-3xl bg-accent-soft p-5 sm:p-6">
            <h2 className="font-display text-2xl leading-tight">{t('nutri.setupTitle')}</h2>
            <p className="text-ink-muted mt-1.5 mb-4">{t('nutri.setupText')}</p>
            <Link to="/calculator" className="btn btn-primary w-full sm:w-auto"><Calculator size={18} /> {t('nutri.setup')}</Link>
        </section>
    )
}

/* Para las lecciones: tus numeros con el plan de esa leccion, no con el elegido. */
export const NumerosDeLeccion = ({ plan: pedido }) => {
    const { perfil } = useAuth()
    const { datos, objetivo, plan } = useNutricion()
    if (!plan) return <SinNumeros />
    const cual = pedido || objetivo
    return <TarjetaNumeros plan={armarNutricion(datos, cual, perfil?.experience)} />
}
