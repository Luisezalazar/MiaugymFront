import React from 'react'
import { useLang } from '../../context/language'
import { PLANES, COMIDAS } from './mealPlans'

/*
  Un plan de comidas de la semana (deficit, superavit o mantenimiento).

  Antes eran tablas de tres columnas: en el celular el plato y los
  ingredientes quedaban en columnas angostisimas. Ahora cada dia es una fila
  que se lee de arriba a abajo: dia, plato, ingredientes.
*/
export const MealPlan = ({ plan }) => {
    const { t, lang } = useLang()
    const datos = PLANES[plan]
    if (!datos) return null
    const idioma = lang === 'es' ? 'es' : 'en'

    return (
        <div>
            <h2 className='text-center text-2xl font-display'>{t(`meals.${plan}`)}</h2>
            <div className='py-4'>
                <img src={datos.img} alt='' className='w-full max-w-md mx-auto rounded-xl' />
            </div>

            {COMIDAS.map(comida => (
                <section key={comida} className='mt-6'>
                    <h3 className='font-display text-lg mb-3'>{t(`meals.${comida}`)}</h3>
                    <ol className='rounded-xl border border-line bg-raised divide-y divide-line'>
                        {datos.comidas[comida].map((fila, i) => {
                            const [plato, ingredientes] = fila[idioma]
                            return (
                                <li key={i} className='grid grid-cols-[5.5rem_1fr] gap-3 px-4 py-3'>
                                    <span className='text-sm font-medium text-ink-faint pt-0.5'>{t(`day.${i}`)}</span>
                                    <div className='min-w-0'>
                                        <div className='font-medium text-ink'>{plato}</div>
                                        <div className='text-sm text-ink-muted mt-0.5'>{ingredientes}</div>
                                    </div>
                                </li>
                            )
                        })}
                    </ol>
                </section>
            ))}
        </div>
    )
}
