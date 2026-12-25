import React from 'react'
import { useLang } from '../../context/language'
import { COLORES } from './colores'
import { PLANES } from './mealPlans'

/* Como se reparte el plato. Los porcentajes son texto y no parte de la foto: se leen y se traducen. */
export const Plato = ({ plan }) => {
    const { t } = useLang()
    const { img, plato } = PLANES[plan]
    return (
        // Al lado o abajo segun el lugar que haya, no segun la pantalla: en
        // Comidas va en una columna angosta.
        <div className="@container"><div className="flex flex-col @md:flex-row items-center gap-5 @md:gap-8">
            <img src={img} alt="" width="640" height="640" className="w-48 @md:w-56 h-auto rounded-full shrink-0" />
            <dl className="w-full space-y-3">
                {['veg', 'protein', 'carbs'].map(id => (
                    <div key={id}>
                        <div className="flex items-baseline justify-between gap-3">
                            <dt className="font-medium">{t(`meals.${id}`)}</dt>
                            <dd className="font-display text-xl tabular-nums whitespace-nowrap">{plato[id]} %</dd>
                        </div>
                        <div className="h-2.5 rounded-full bg-sunken overflow-hidden mt-1" aria-hidden="true">
                            <div className={`h-full rounded-full ${COLORES[id]}`} style={{ width: `${plato[id]}%` }} />
                        </div>
                    </div>
                ))}
            </dl>
        </div></div>
    )
}
