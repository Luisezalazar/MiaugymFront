import React from 'react'
import { useLang } from '../../context/language'
import { PLANES, COMIDAS } from './mealPlans'

// Los colores de cada comida en el dibujo del plato.
const PARTES = [
    { id: 'veg', color: 'bg-[#6fa244]' },
    { id: 'protein', color: 'bg-[#cf7a35]' },
    { id: 'carbs', color: 'bg-[#e3b54a]' },
]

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
            <h2 className='text-2xl font-display'>{t(`meals.${plan}`)}</h2>

            {/* Los porcentajes son texto y no parte de la foto: se leen, se traducen y no se cortan */}
            <div className='flex flex-col sm:flex-row items-center gap-5 sm:gap-8 mt-4'>
                <img src={datos.img} alt='' width='640' height='640'
                    className='w-56 sm:w-64 h-auto rounded-full shrink-0' />
                <dl className='w-full space-y-3'>
                    {PARTES.map(({ id, color }) => (
                        <div key={id}>
                            <div className='flex items-baseline justify-between gap-3'>
                                <dt className='font-medium'>{t(`meals.${id}`)}</dt>
                                <dd className='font-display text-xl tabular-nums'>{datos.plato[id]} %</dd>
                            </div>
                            <div className='h-2.5 rounded-full bg-sunken overflow-hidden mt-1' aria-hidden='true'>
                                <div className={`h-full rounded-full ${color}`} style={{ width: `${datos.plato[id]}%` }} />
                            </div>
                        </div>
                    ))}
                </dl>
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
