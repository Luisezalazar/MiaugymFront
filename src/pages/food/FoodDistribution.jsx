import React, { useState } from 'react'
import { Equal, Minus, Plus } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { PortadaNutricion } from '../../component/PortadaNutricion'
import { MealPlan } from './MealPlan'

const OPCIONES = [
  { id: 'deficit', Icon: Minus },
  { id: 'surplus', Icon: Plus },
  { id: 'maintenance', Icon: Equal },
]

// El objetivo que se eligio en el cuestionario ya dice que plan mirar.
const PLAN_SEGUN_OBJETIVO = { lose: 'deficit', muscle: 'surplus', strength: 'surplus', health: 'maintenance' }

export const FoodDistribution = () => {
  const { t } = useLang()
  const { perfil } = useAuth()
  const [plan, setPlan] = useState(PLAN_SEGUN_OBJETIVO[perfil?.fitnessGoal] ?? null)

  return (
    <div className='max-w-3xl mx-auto px-4 sm:px-6 py-5 sm:py-8'>
      <PortadaNutricion img='/nutricion-comidas.webp' titulo={t('meals.title')} texto={t('meals.subtitle')} />

      <div className='grid sm:grid-cols-3 gap-2.5 sm:gap-3'>
        {OPCIONES.map(opcion => {
          const { id } = opcion
          // Como variable (no parametro destructurado) queda cubierta por el
          // varsIgnorePattern '^[A-Z_]' del eslint.config, que no ve uso en JSX.
          const Icon = opcion.Icon
          const activa = plan === id
          return (
            <button key={id} type='button' aria-pressed={activa} onClick={() => setPlan(id)}
              className={`flex sm:flex-col items-center sm:items-start gap-3 text-left p-3 sm:p-4 rounded-2xl border transition
                ${activa ? 'bg-accent-soft border-accent' : 'bg-raised border-line hover:border-line-strong'}`}>
              <span className={`shrink-0 inline-flex p-2.5 rounded-xl ${activa ? 'bg-accent text-on-accent' : 'bg-sunken text-ink-muted'}`}>
                <Icon size={18} />
              </span>
              <span className='min-w-0'>
                <span className={`block font-display text-lg leading-tight ${activa ? 'text-accent' : ''}`}>{t(`meals.${id}`)}</span>
                <span className='block text-sm text-ink-muted mt-0.5'>{t(`meals.${id}Hint`)}</span>
              </span>
            </button>
          )
        })}
      </div>

      {plan && <div className='mt-8'><MealPlan plan={plan} /></div>}
    </div>
  )
}
