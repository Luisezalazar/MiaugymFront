import React from 'react'
import { useLocation } from 'react-router-dom'
import { useLang } from '../../context/language'
import { FormRegistro } from './FormRegistro'

export const CreateGoal = () => {
    const { t } = useLang()
    const { state } = useLocation()
    return (
        <div className="max-w-xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight mb-6">{t('goal.create')}</h1>
            {/* Lo que ya habias escrito en la pantalla de Peso. */}
            <FormRegistro pesoInicial={state?.peso ?? ''} />
        </div>
    )
}
