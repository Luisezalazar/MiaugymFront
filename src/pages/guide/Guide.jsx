import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, BookOpen, Info, Lightbulb, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { armarPlan, DIVISIONES, esquemaPara, NIVELES, OBJETIVOS } from '../../services/planEntrenamiento'
import { GUIA } from './guiaContenido'

/*
  Guia para armar una rutina: texto corto por secciones y, al final, las
  rutinas de ejemplo con un boton para crearlas.
*/

// "<b>texto</b>" del contenido a negrita, sin innerHTML.
const ConNegrita = ({ texto }) => (
    <>
        {String(texto).split(/(<b>.*?<\/b>)/g).map((parte, i) =>
            parte.startsWith('<b>')
                ? <strong key={i} className="text-ink font-semibold">{parte.slice(3, -4)}</strong>
                : <React.Fragment key={i}>{parte}</React.Fragment>)}
    </>
)

const Selector = ({ etiqueta, opciones, valor, onCambiar }) => (
    <div>
        <div className="text-xs font-medium text-ink-muted mb-1.5">{etiqueta}</div>
        <div className="flex flex-wrap gap-1.5">
            {opciones.map(o => (
                <button key={o.valor} type="button" onClick={() => onCambiar(o.valor)} aria-pressed={valor === o.valor}
                    className={`px-3 py-1.5 rounded-lg text-sm border transition
                        ${valor === o.valor ? 'border-accent bg-accent-soft text-accent font-semibold' : 'border-line bg-raised text-ink-muted hover:text-ink'}`}>
                    {o.label}
                </button>
            ))}
        </div>
    </div>
)

export const Guide = () => {
    const { t, lang } = useLang()
    const { perfil, authFetch, user } = useAuth()
    const navigate = useNavigate()
    const g = GUIA[lang] || GUIA.es

    // Arranca con lo que respondio en el cuestionario.
    const [dias, setDias] = useState(Math.min(6, perfil?.trainingDays || 3))
    const [objetivo, setObjetivo] = useState(perfil?.fitnessGoal || 'muscle')
    const [nivel, setNivel] = useState(perfil?.experience || 'beginner')
    const [creando, setCreando] = useState(false)
    const [error, setError] = useState('')

    const plan = armarPlan({ dias, objetivo, nivel, lang })
    const esquema = esquemaPara(objetivo, nivel)
    const division = DIVISIONES[dias]

    const crear = async () => {
        if (!window.confirm(t('guide.confirmCreate', { n: plan.length }))) return
        setCreando(true)
        setError('')
        try {
            for (const rutina of plan) {
                const res = await authFetch(`${BASE_URL}/routine/createRoutine`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ ...rutina, personId: user?.id }),
                })
                if (!res.ok) throw new Error()
            }
            navigate('/myRoutine')
        } catch {
            setError(t('onb.routineError'))
            setCreando(false)
        }
    }

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
            <div className="flex items-start gap-3 mb-2">
                <span className="p-2 rounded-lg bg-sunken text-ink-muted shrink-0"><BookOpen size={24} /></span>
                <div>
                    <h1 className="text-2xl sm:text-3xl font-display">{g.title}</h1>
                    <p className="text-sm text-ink-muted mt-1">{g.subtitle}</p>
                </div>
            </div>

            {/* Indice */}
            <nav className="flex flex-wrap gap-2 mt-6">
                {g.sections.map(s => (
                    <a key={s.id} href={`#${s.id}`}
                        className="text-xs px-2.5 py-1 rounded-full border border-line text-ink-muted hover:text-ink hover:border-accent transition">
                        {s.title.replace(/^\d+\.\s*/, '')}
                    </a>
                ))}
                <a href="#plantillas"
                    className="text-xs px-2.5 py-1 rounded-full border border-line-strong text-ink font-medium hover:border-accent transition">
                    {g.templatesTitle}
                </a>
            </nav>

            <div className="mt-8 space-y-10">
                {g.sections.map(s => (
                    <section key={s.id} id={s.id} className="scroll-mt-20">
                        <h2 className="text-lg font-display text-ink mb-2">{s.title}</h2>
                        {s.intro && <p className="text-sm text-ink-muted mb-3"><ConNegrita texto={s.intro} /></p>}

                        {s.table && (
                            <div className="overflow-x-auto rounded-xl border border-line">
                                <table className="w-full text-sm">
                                    <thead className="bg-sunken">
                                        <tr>{s.table.head.map(h => <th key={h} className="text-left font-semibold text-ink px-3 py-2">{h}</th>)}</tr>
                                    </thead>
                                    <tbody>
                                        {s.table.rows.map(fila => (
                                            <tr key={fila[0]} className="border-t border-line bg-raised">
                                                {fila.map((c, i) => (
                                                    <td key={i} className={`px-3 py-2 align-top ${i === 0 ? 'font-medium text-ink whitespace-nowrap' : 'text-ink-muted'}`}>{c}</td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {s.list && (
                            <ul className="space-y-2 text-sm text-ink-muted list-disc pl-5 marker:text-ink-faint">
                                {s.list.map((item, i) => <li key={i}><ConNegrita texto={item} /></li>)}
                            </ul>
                        )}

                        {s.tips && (
                            <div className="mt-3 p-4 rounded-xl bg-sunken border border-line space-y-2">
                                {s.tips.map((tip, i) => (
                                    <p key={i} className="text-sm text-ink flex gap-2">
                                        <Lightbulb size={16} className="text-ink-muted shrink-0 mt-0.5" /> <span>{tip}</span>
                                    </p>
                                ))}
                            </div>
                        )}
                    </section>
                ))}

                {/* Rutinas de ejemplo */}
                <section id="plantillas" className="scroll-mt-20">
                    <h2 className="text-lg font-display text-ink mb-1">{g.templatesTitle}</h2>
                    <p className="text-sm text-ink-muted mb-4">{g.templatesIntro}</p>

                    <div className="bg-raised border border-line rounded-xl p-4 space-y-4">
                        <Selector etiqueta={t('onb.daysShort')} valor={dias} onCambiar={setDias}
                            opciones={[1, 2, 3, 4, 5, 6].map(n => ({ valor: n, label: String(n) }))} />
                        <Selector etiqueta={t('onb.goalShort')} valor={objetivo} onCambiar={setObjetivo}
                            opciones={OBJETIVOS.map(o => ({ valor: o, label: t(`onb.goal.${o}`) }))} />
                        <Selector etiqueta={t('onb.levelShort')} valor={nivel} onCambiar={setNivel}
                            opciones={NIVELES.map(n => ({ valor: n, label: t(`onb.level.${n}`) }))} />
                    </div>

                    <p className="text-sm text-ink-muted mt-4 flex gap-2">
                        <Info size={16} className="shrink-0 mt-0.5 text-ink-muted" />
                        <span>
                            <strong className="text-ink">{t(`guide.split.${division.id}`)}</strong>
                            {' · '}{t('onb.planSummary', { s: esquema.c.series, r: esquema.c.reps, d: esquema.descanso })}
                            {division.repite && <> {t('onb.planRepeat')}</>}
                        </span>
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                        {plan.map(r => (
                            <div key={r.name} className="bg-raised border border-line rounded-xl p-4">
                                <h3 className="font-display text-lg text-ink">{r.name}</h3>
                                <ul className="mt-3 space-y-1.5 text-sm">
                                    {r.routineExercise.map(e => (
                                        <li key={e.slug} className="flex justify-between gap-3">
                                            <span className="text-ink-muted truncate">{e.name}</span>
                                            <span className="text-ink-faint shrink-0 tabular-nums">{e.series}×{e.repetitions}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {error && (
                        <div role="alert" className="flex items-start gap-2.5 mt-4 p-3 rounded-lg bg-danger-soft border border-danger text-danger text-sm">
                            <AlertCircle size={18} className="shrink-0 mt-px" /> <span>{error}</span>
                        </div>
                    )}

                    <button type="button" onClick={crear} disabled={creando}
                        className="mt-5 w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold
                            bg-accent text-on-accent hover:bg-accent-hover transition disabled:opacity-60">
                        <Sparkles size={18} />
                        {creando ? t('guide.creating') : t('guide.create', { n: plan.length })}
                    </button>
                </section>

                <p className="text-xs text-ink-faint border-t border-line pt-4 flex gap-2">
                    <AlertCircle size={14} className="shrink-0 mt-0.5" /> {g.disclaimer}
                </p>
            </div>
        </div>
    )
}
