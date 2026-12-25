import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Apple, ChevronRight, GraduationCap, SlidersHorizontal } from 'lucide-react'
import { useLeidas } from '../../component/aprender/leidas'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { NUTRICION } from '../../contenido/nutricion'
import { diaDeSemana, fechaLocal } from '../../services/localDate'
import { leerCambios, platoDe } from '../food/cambios'
import { COMIDAS } from '../food/mealPlans'
import { SinNumeros, TarjetaNumeros } from './Numeros'
import { Ritmo } from './Ritmo'
import { SelectorPlan } from './SelectorPlan'
import { useNutricion } from './useNutricion'

const Fila = ({ a, icono, titulo, texto }) => (
    <Link to={a} className="flex items-center gap-3 p-4 rounded-2xl border border-line bg-raised transition hover:border-accent">
        <span className="shrink-0 w-10 h-10 grid place-items-center rounded-full bg-accent-soft text-accent">{icono}</span>
        <span className="flex-1 min-w-0">
            <span className="block font-semibold leading-snug">{titulo}</span>
            <span className="block text-sm text-ink-muted">{texto}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-ink-faint" />
    </Link>
)

/* La entrada de Nutricion: cuanto comer, que comer hoy y que aprender. */
export const Nutricion = () => {
    const { t, lang } = useLang()
    const { user } = useAuth()
    const { objetivo, plan, guardar } = useNutricion()
    const { leidas } = useLeidas()
    const [hoy] = useState(() => (diaDeSemana(fechaLocal()) + 6) % 7)
    const [cambios] = useState(() => leerCambios(user?.id))

    const { metas, lecciones } = NUTRICION[lang === 'es' ? 'es' : 'en']
    const sigue = lecciones.find(l => !leidas.includes(`nutricion:${l.id}`))
    const meta = metas.find(m => m.id === objetivo)

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight">{t('nav.myNutrition')}</h1>
            <p className="text-ink-muted mt-1 mb-4">{t('nutri.pick')}</p>
            <SelectorPlan valor={objetivo} onElegir={id => guardar({ objetivo: id })} />

            <div className="grid lg:grid-cols-5 gap-4 lg:gap-6 mt-4">
                <div className="lg:col-span-3 min-w-0 space-y-4">
                    {plan ? (
                        <>
                            <TarjetaNumeros plan={plan}>
                                <Link to="/calculator" className="btn btn-secondary btn-sm mt-4"><SlidersHorizontal size={16} /> {t('nutri.details')}</Link>
                            </TarjetaNumeros>
                            <Ritmo plan={plan} objetivo={objetivo} />
                        </>
                    ) : <SinNumeros />}
                    <Fila a={`/nutrition/learn/${objetivo}`} icono={<GraduationCap size={19} />} titulo={t(`nutri.how.${objetivo}`)} texto={meta.bajada} />
                </div>

                <div className="lg:col-span-2 min-w-0 space-y-4">
                    <section className="rounded-2xl bg-raised border border-line p-4 sm:p-5">
                        <h2 className="font-display text-xl">{t('nutri.today')}</h2>
                        <dl className="mt-3 space-y-2.5">
                            {COMIDAS.map(c => (
                                <div key={c}>
                                    <dt className="text-sm text-ink-muted">{t(`meals.${c}`)}</dt>
                                    <dd className="font-medium leading-snug">{platoDe(cambios, objetivo, hoy, c)[lang === 'es' ? 'es' : 'en']}</dd>
                                </div>
                            ))}
                        </dl>
                        <Link to="/food" className="btn btn-secondary w-full mt-4">{t('nutri.seeMeals')}</Link>
                    </section>
                    <Fila a={sigue ? `/nutrition/learn/${sigue.id}` : '/nutrition/learn'} icono={<GraduationCap size={19} />}
                        titulo={sigue ? sigue.titulo : t('nav.learnFood')} texto={sigue ? sigue.bajada : t('nav.learnFoodDesc')} />
                    <Fila a="/calculatorFoods" icono={<Apple size={19} />} titulo={t('nav.calculatorFoods')} texto={t('nav.calculatorFoodsDesc')} />
                </div>
            </div>
        </div>
    )
}
