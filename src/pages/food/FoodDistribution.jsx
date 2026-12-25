import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, ChevronRight } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { diaDeSemana, fechaLocal } from '../../services/localDate'
import { armarNutricion, PLANES_ID } from '../../services/nutricion'
import { miles } from '../nutrition/formato'
import { SelectorPlan } from '../nutrition/SelectorPlan'
import { useNutricion } from '../nutrition/useNutricion'
import { MealPlan } from './MealPlan'
import { Plato } from './Plato'

// Lunes = 0, como estan escritos los menus.
const HOY = () => (diaDeSemana(fechaLocal()) + 6) % 7

export const FoodDistribution = () => {
    const { t, lang } = useLang()
    const { perfil } = useAuth()
    const { datos, objetivo, plan, guardar } = useNutricion()
    const [params, setParams] = useSearchParams()
    const [hoy] = useState(HOY)
    const [dia, setDia] = useState(hoy)

    // ?plan= permite mirar otro menu desde una leccion sin cambiarte el objetivo.
    const pedido = PLANES_ID.includes(params.get('plan')) ? params.get('plan') : null
    const viendo = pedido || objetivo
    const numeros = plan && (viendo === objetivo ? plan : armarNutricion(datos, viendo, perfil?.experience))

    const elegir = (id) => setParams(id === objetivo ? {} : { plan: id }, { replace: true })

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight mb-4">{t('nav.meals')}</h1>
            <SelectorPlan valor={viendo} onElegir={elegir} />
            {viendo !== objetivo && (
                <p className="flex flex-wrap items-center justify-between gap-2 mt-3 text-sm text-ink-muted">
                    {t('meals.notYours', { n: t(`nutri.${objetivo}`) })}
                    <button type="button" onClick={() => { guardar({ objetivo: viendo }); setParams({}, { replace: true }) }}
                        className="font-semibold text-accent hover:underline underline-offset-4 py-1">{t('meals.makeMine')}</button>
                </p>
            )}

            <div className="grid lg:grid-cols-5 gap-6 lg:gap-8 mt-6">
                <div className="lg:col-span-3 min-w-0">
                    <div role="group" aria-label={t('meals.pickDay')} className="grid grid-cols-7 gap-1.5">
                        {[0, 1, 2, 3, 4, 5, 6].map(d => (
                            <button key={d} type="button" aria-pressed={dia === d} onClick={() => setDia(d)}
                                aria-label={t(`day.${d}`) + (d === hoy ? `, ${t('day.today')}` : '')}
                                className={`relative py-2.5 rounded-xl border font-semibold transition
                                    ${dia === d ? 'bg-accent text-on-accent border-accent' : 'bg-raised border-line text-ink-muted hover:border-accent'}`}>
                                {t(`day.${d}`).slice(0, lang === 'es' ? 2 : 3)}
                                {d === hoy && <span className={`absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full ${dia === d ? 'bg-on-accent' : 'bg-accent'}`} />}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 mt-5 mb-3">
                        <h2 className="font-display text-2xl">{dia === hoy ? t('meals.todayTitle', { d: lang === 'es' ? t(`day.${dia}`).toLowerCase() : t(`day.${dia}`) }) : t(`day.${dia}`)}</h2>
                        {numeros ? (
                            <Link to="/calculator" className="text-sm font-semibold text-accent hover:underline underline-offset-4">
                                {t('meals.yourKcal', { k: miles(numeros.kcal, lang) })}
                            </Link>
                        ) : (
                            <Link to="/calculator" className="text-sm font-semibold text-accent hover:underline underline-offset-4">{t('nutri.setup')}</Link>
                        )}
                    </div>
                    <MealPlan plan={viendo} dia={dia} numeros={numeros} />
                    <p className="text-sm text-ink-muted mt-3">{t(numeros ? 'meals.examplesTarget' : 'meals.examples')} {t('meals.raw')}</p>
                </div>

                <aside className="lg:col-span-2 min-w-0">
                    <h2 className="font-display text-2xl mb-4">{t('meals.plate')}</h2>
                    <Plato plan={viendo} />
                    <Link to={`/nutrition/learn/${viendo}`}
                        className="flex items-center gap-3 mt-6 p-4 rounded-2xl border border-line bg-raised transition hover:border-accent">
                        <BookOpen size={20} className="shrink-0 text-accent" />
                        <span className="flex-1 font-semibold">{t(`nutri.how.${viendo}`)}</span>
                        <ChevronRight size={18} className="shrink-0 text-ink-faint" />
                    </Link>
                </aside>
            </div>
        </div>
    )
}
