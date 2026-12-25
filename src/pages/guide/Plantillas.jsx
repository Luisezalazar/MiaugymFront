import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { armarPlan, DIVISIONES, esquemaPara, NIVELES, OBJETIVOS } from '../../services/planEntrenamiento'
import { crearRutinas } from './crearRutinas'

const Selector = ({ etiqueta, opciones, valor, onCambiar }) => (
    <div role="group" aria-label={etiqueta}>
        <p className="text-sm font-semibold mb-1.5">{etiqueta}</p>
        <div className="flex flex-wrap gap-2">
            {opciones.map(o => (
                <button key={o.valor} type="button" onClick={() => onCambiar(o.valor)} aria-pressed={valor === o.valor}
                    className={`min-w-11 px-3.5 py-2 rounded-full border text-sm font-medium transition
                        ${valor === o.valor ? 'bg-accent text-on-accent border-accent' : 'bg-raised border-line text-ink-muted hover:border-accent hover:text-ink'}`}>
                    {o.label}
                </button>
            ))}
        </div>
    </div>
)

/* Rutinas de ejemplo segun dias, objetivo y nivel, con un boton para crearlas. */
export const Plantillas = () => {
    const { t, lang } = useLang()
    const { perfil, authFetch, user } = useAuth()
    const navigate = useNavigate()

    // Arranca con lo que respondio en el cuestionario.
    const [dias, setDias] = useState(Math.min(6, perfil?.trainingDays || 3))
    const [objetivo, setObjetivo] = useState(perfil?.fitnessGoal || 'muscle')
    const [nivel, setNivel] = useState(perfil?.experience || 'beginner')
    const [creando, setCreando] = useState(false)
    const [error, setError] = useState(false)

    const plan = armarPlan({ dias, objetivo, nivel, lang })
    const esquema = esquemaPara(objetivo, nivel, dias)
    const division = DIVISIONES[dias]

    const crear = async () => {
        if (!window.confirm(t('guide.confirmCreate', { n: plan.length }))) return
        setCreando(true)
        setError(false)
        try {
            await crearRutinas(authFetch, user?.id, plan)
            navigate('/myRoutine')
        } catch {
            setError(true)
            setCreando(false)
        }
    }

    return (
        <>
            <div className="bg-raised border border-line rounded-2xl p-4 sm:p-5 space-y-4">
                <Selector etiqueta={t('onb.daysShort')} valor={dias} onCambiar={setDias}
                    opciones={[1, 2, 3, 4, 5, 6].map(n => ({ valor: n, label: String(n) }))} />
                <Selector etiqueta={t('onb.goalShort')} valor={objetivo} onCambiar={setObjetivo}
                    opciones={OBJETIVOS.map(o => ({ valor: o, label: t(`onb.goal.${o}`) }))} />
                <Selector etiqueta={t('onb.levelShort')} valor={nivel} onCambiar={setNivel}
                    opciones={NIVELES.map(n => ({ valor: n, label: t(`onb.level.${n}`) }))} />
            </div>

            <h3 className="font-display text-xl mt-6">{t(`guide.split.${division.id}`)}</h3>
            <p className="text-ink-muted mt-0.5">
                {t('onb.planSummary', { s: esquema.c.series, r: esquema.c.reps, d: esquema.descanso })}
                {division.repite && <> {t('onb.planRepeat')}</>}
            </p>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
                {plan.map(r => (
                    <div key={r.name} className="bg-raised border border-line rounded-2xl p-4">
                        <h4 className="font-display text-lg">{r.name}</h4>
                        <ul className="mt-2 space-y-1.5 text-sm">
                            {r.routineExercise.map(e => (
                                <li key={e.slug} className="flex justify-between gap-3">
                                    <span className="text-ink-muted min-w-0">{e.name}</span>
                                    <span className="shrink-0 tabular-nums">{e.series} × {e.repetitions}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}
            </div>

            {error && (
                <p role="alert" className="flex items-start gap-2.5 mt-4 p-3 rounded-xl bg-danger-soft text-danger text-sm">
                    <AlertCircle size={18} className="shrink-0 mt-px" /> {t('guide.createError')}
                </p>
            )}

            <button type="button" onClick={crear} disabled={creando} className="btn btn-primary btn-lg mt-5 w-full sm:w-auto">
                <Sparkles size={18} /> {creando ? t('guide.creating') : t('guide.create', { n: plan.length })}
            </button>
        </>
    )
}
