import React from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Lightbulb } from 'lucide-react'
import { Leccion } from '../../component/aprender/Leccion'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { RUTINA } from '../../contenido/rutina'
import { mmss } from '../../services/armarRutina'
import { DIVISIONES, esquemaPara } from '../../services/planEntrenamiento'
import { Escaleras } from './Escaleras'
import { Primeros } from './Primeros'

const ParaVos = ({ children }) => (
    <p className="flex gap-3 p-4 rounded-2xl bg-accent-soft"><Lightbulb size={20} className="shrink-0 mt-0.5 text-accent" /><span>{children}</span></p>
)

/* Lo mismo que explica la leccion, con lo que respondiste en el cuestionario. */
const TusDias = () => {
    const { t } = useLang()
    const { perfil } = useAuth()
    const dias = perfil?.trainingDays
    if (!dias) return null
    return <ParaVos>{t('guide.yourSplit', { n: dias, s: t(`guide.split.${DIVISIONES[Math.min(7, dias)].id}`) })}</ParaVos>
}

const TuEsquema = () => {
    const { t } = useLang()
    const { perfil } = useAuth()
    if (!perfil?.fitnessGoal) return null
    const e = esquemaPara(perfil.fitnessGoal, perfil.experience, perfil.trainingDays)
    return <ParaVos>{t('guide.yourScheme', {
        o: t(`onb.goal.${perfil.fitnessGoal}`), s: e.c.series, r: e.c.reps, s2: e.a.series, r2: e.a.reps, d: mmss(e.descanso),
    })}</ParaVos>
}

const VIVOS = { primeros: Primeros, escaleras: Escaleras, tusDias: TusDias, esquema: TuEsquema }

export const LeccionRutina = () => {
    const { id } = useParams()
    const { lang } = useLang()
    const { titulo, lecciones, nota } = RUTINA[lang === 'es' ? 'es' : 'en']
    const i = lecciones.findIndex(l => l.id === id)
    if (i < 0) return <Navigate to="/guide" replace />
    return <Leccion key={id} leccion={lecciones[i]} siguiente={lecciones[i + 1]} base="/guide" prefijo="rutina"
        volver={{ a: '/guide', texto: titulo }} nota={nota} vivos={VIVOS} />
}
