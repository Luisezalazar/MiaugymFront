import React from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Leccion } from '../../component/aprender/Leccion'
import { useLang } from '../../context/language'
import { NUTRICION } from '../../contenido/nutricion'
import { Plato } from '../food/Plato'
import { NumerosDeLeccion } from './Numeros'
import { useNutricion } from './useNutricion'

const PlatoDelPlan = () => <Plato plan={useNutricion().objetivo} />
const VIVOS = { numeros: NumerosDeLeccion, plato: PlatoDelPlan }

export const LeccionNutricion = () => {
    const { id } = useParams()
    const { t, lang } = useLang()
    const { metas, lecciones, nota } = NUTRICION[lang === 'es' ? 'es' : 'en']
    const i = lecciones.findIndex(l => l.id === id)
    const leccion = lecciones[i] || metas.find(m => m.id === id)
    if (!leccion) return <Navigate to="/nutrition/learn" replace />
    // key: al pasar a la siguiente, las preguntas empiezan sin responder.
    return <Leccion key={id} leccion={leccion} siguiente={i >= 0 ? lecciones[i + 1] : undefined} base="/nutrition/learn"
        prefijo="nutricion" volver={{ a: '/nutrition/learn', texto: t('learn.foodTitle') }} nota={nota} vivos={VIVOS} />
}
