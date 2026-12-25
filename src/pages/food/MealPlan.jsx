import React, { useState } from 'react'
import { Apple, Coffee, Moon, RefreshCw, Sun } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { REPARTO } from '../../services/nutricion'
import { miles } from '../nutrition/formato'
import { extrasDe, ingredientes, porcion } from './alimentos'
import { leerCambios, otraIdea, platoDe } from './cambios'
import { COMIDAS, PLANES } from './mealPlans'

const ICONOS = { breakfast: Coffee, lunch: Sun, snack: Apple, dinner: Moon }

/*
  Las cuatro comidas de un dia, con las cantidades ajustadas a los numeros de
  la persona, o a un dia de ejemplo si todavia no los calculo. Lo que dice cada
  plato es lo que suma de verdad: por el redondeo no da exacto el objetivo.
*/
export const MealPlan = ({ plan, dia, numeros }) => {
    const { t, lang } = useLang()
    const { user } = useAuth()
    const [cambios, setCambios] = useState(() => leerCambios(user?.id))
    const meta = numeros || PLANES[plan].ejemplo

    const platos = COMIDAS.map(comida => {
        const plato = platoDe(cambios, plan, dia, comida)
        return { comida, plato, ...porcion(plato.items, meta.kcal * REPARTO[comida], meta.proteina * REPARTO[comida], extrasDe(comida)) }
    })
    const total = (campo) => platos.reduce((n, p) => n + p[campo], 0)

    return (
        <>
        <ol className="rounded-2xl border border-line bg-raised divide-y divide-line">
            {platos.map(({ comida, plato, items, kcal, prot }) => {
                const Icono = ICONOS[comida]
                return (
                    <li key={comida} className="flex gap-3 p-4">
                        <span className="shrink-0 w-10 h-10 grid place-items-center rounded-full bg-accent-soft text-accent"><Icono size={19} /></span>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-ink-muted">{t(`meals.${comida}`)}</p>
                            <p className="font-semibold leading-snug mt-0.5">{plato[lang === 'es' ? 'es' : 'en']}</p>
                            <p className="text-sm text-ink-muted mt-0.5">{ingredientes(plato, items, lang)}</p>
                            <p className="text-sm font-medium text-accent tabular-nums mt-1">
                                {t('meals.adds', { k: miles(Math.round(kcal / 10) * 10, lang), p: Math.round(prot) })}
                            </p>
                        </div>
                        <button type="button" onClick={() => setCambios(otraIdea(user?.id, cambios, plan, dia, comida))}
                            aria-label={t('meals.otherFor', { m: t(`meals.${comida}`) })} title={t('meals.other')}
                            className="btn btn-secondary btn-icon shrink-0 self-center"><RefreshCw size={17} /></button>
                    </li>
                )
            })}
        </ol>
        <p className="mt-3 px-4 py-3 rounded-xl bg-sunken font-medium tabular-nums">
            {t('meals.dayAdds', { k: miles(Math.round(total('kcal') / 10) * 10, lang), p: Math.round(total('prot')) })}
        </p>
        </>
    )
}
