import React, { useState } from 'react'
import { Apple, Coffee, Moon, RefreshCw, Sun } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { REPARTO } from '../../services/nutricion'
import { miles } from '../nutrition/formato'
import { leerCambios, otraIdea, platoDe } from './cambios'
import { COMIDAS } from './mealPlans'

const ICONOS = { breakfast: Coffee, lunch: Sun, snack: Apple, dinner: Moon }

/*
  Las cuatro comidas de un dia. Con el plan calculado, cada una dice a cuanto
  apuntar; los platos son ideas con cantidades fijas y no suman eso exacto.
*/
export const MealPlan = ({ plan, dia, numeros }) => {
    const { t, lang } = useLang()
    const { user } = useAuth()
    const [cambios, setCambios] = useState(() => leerCambios(user?.id))

    return (
        <ol className="rounded-2xl border border-line bg-raised divide-y divide-line">
            {COMIDAS.map(comida => {
                const Icono = ICONOS[comida]
                const [plato, ingredientes] = platoDe(cambios, plan, dia, comida, lang)
                const parte = REPARTO[comida]
                return (
                    <li key={comida} className="flex gap-3 p-4">
                        <span className="shrink-0 w-10 h-10 grid place-items-center rounded-full bg-accent-soft text-accent"><Icono size={19} /></span>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm text-ink-muted">{t(`meals.${comida}`)}</p>
                            <p className="font-semibold leading-snug mt-0.5">{plato}</p>
                            <p className="text-sm text-ink-muted mt-0.5">{ingredientes}</p>
                            {numeros && <p className="text-sm font-medium text-accent tabular-nums mt-1">{t('meals.target', {
                                k: miles(Math.round(numeros.kcal * parte / 10) * 10, lang), p: Math.round(numeros.proteina * parte / 5) * 5,
                            })}</p>}
                        </div>
                        <button type="button" onClick={() => setCambios(otraIdea(user?.id, cambios, plan, dia, comida))}
                            aria-label={t('meals.otherFor', { m: t(`meals.${comida}`) })} title={t('meals.other')}
                            className="btn btn-secondary btn-icon shrink-0 self-center"><RefreshCw size={17} /></button>
                    </li>
                )
            })}
        </ol>
    )
}
