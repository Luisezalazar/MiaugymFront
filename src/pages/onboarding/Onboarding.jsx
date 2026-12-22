import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    ArrowLeft, ArrowRight, BookOpen, Check, ClipboardList, Dumbbell, Flame,
    HeartPulse, Scale, Sparkles, Trophy, AlertCircle,
} from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { conComa, pesoNumero } from '../../services/peso'
import {
    armarPlan, DIAS_SUGERIDOS, DIVISIONES, esquemaPara, NIVELES, OBJETIVOS, SEMANA,
} from '../../services/planEntrenamiento'

/*
  Cuestionario inicial. Aparece la primera vez que se entra (ProtectedRoute
  manda aca si el perfil no tiene onboardedAt) y despues se puede volver a
  abrir desde el menu de la cuenta para cambiar las respuestas.

  Pasos: objetivo, experiencia, dias, peso y rutina. Todo se guarda junto al
  final; "Saltar" solo lo marca como visto.
*/

const PASOS = ['goal', 'level', 'days', 'weight', 'routine']

const ICONO_OBJETIVO = { lose: Flame, muscle: Dumbbell, strength: Trophy, health: HeartPulse }

// Nombre corto del dia: 2026-12-20 es domingo, asi que +d da el dia d.
const nombreDia = (d, lang, formato = 'short') =>
    new Date(Date.UTC(2026, 11, 20 + d)).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US',
        { weekday: formato, timeZone: 'UTC' })

const Opcion = ({ activa, onClick, icono: Icono, titulo, texto }) => (
    <button type="button" onClick={onClick} aria-pressed={activa}
        className={`w-full text-left flex items-start gap-3 p-4 rounded-xl border-2 transition
            ${activa ? 'border-accent bg-accent-soft' : 'border-line bg-raised hover:border-line-strong'}`}>
        {Icono && (
            <span className={`p-2 rounded-lg shrink-0 ${activa ? 'bg-accent text-on-accent' : 'bg-sunken text-ink-muted'}`}>
                <Icono size={20} />
            </span>
        )}
        <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{titulo}</span>
            {texto && <span className="block text-sm text-ink-muted mt-0.5">{texto}</span>}
        </span>
        {activa && <Check size={20} className="text-accent shrink-0 mt-1" />}
    </button>
)

export const Onboarding = () => {
    const { perfil, setPerfil, authFetch, user } = useAuth()
    const { t, lang } = useLang()
    const navigate = useNavigate()

    // Si ya lo respondio antes, se esta editando: se precarga todo.
    const editando = Boolean(perfil?.onboardedAt)

    const [paso, setPaso] = useState(0)
    const [objetivo, setObjetivo] = useState(perfil?.fitnessGoal ?? null)
    const [nivel, setNivel] = useState(perfil?.experience ?? null)
    const [dias, setDias] = useState(perfil?.trainingDays ?? null)
    const [diasFijos, setDiasFijos] = useState(editando ? (perfil?.trainingWeekdays?.length ?? 0) > 0 : true)
    const [semana, setSemana] = useState(perfil?.trainingWeekdays ?? [])
    const [pesoActual, setPesoActual] = useState(perfil?.currentWeight ? conComa(perfil.currentWeight) : '')
    const [pesoMeta, setPesoMeta] = useState(perfil?.targetWeight ? conComa(perfil.targetWeight) : '')
    const [rutina, setRutina] = useState(null)
    const [rutinasExistentes, setRutinasExistentes] = useState(null)

    const [guardando, setGuardando] = useState(false)
    const [progreso, setProgreso] = useState('')
    const [error, setError] = useState('')

    // Cuantas rutinas tiene ya: cambia lo que se le ofrece en el ultimo paso.
    useEffect(() => {
        let vivo = true
        authFetch(`${BASE_URL}/person/getPersonRoutine`)
            .then(r => r.ok ? r.json() : null)
            .then(d => { if (vivo && d) setRutinasExistentes((d.routines || []).length) })
            .catch(() => { })
        return () => { vivo = false }
    }, [authFetch])

    const elegirCantidad = (n) => {
        setDias(n)
        if (diasFijos) setSemana(DIAS_SUGERIDOS[n][0])
    }

    const alternarDia = (d) => {
        const nueva = semana.includes(d) ? semana.filter(x => x !== d) : [...semana, d]
        setSemana(nueva)
        if (nueva.length > 0) setDias(nueva.length)
    }

    const cambiarFijos = (fijos) => {
        setDiasFijos(fijos)
        if (fijos && dias && semana.length === 0) setSemana(DIAS_SUGERIDOS[dias][0])
    }

    const ordenar = (lista) => SEMANA.filter(d => lista.includes(d))

    const pesoActualNum = pesoNumero(pesoActual)
    const pesoMetaNum = pesoNumero(pesoMeta)
    const pesoInvalido = (v, n) => String(v).trim() !== '' && (n === null || n < 20 || n > 400)

    const plan = useMemo(
        () => (dias ? armarPlan({ dias, objetivo, nivel, lang }) : []),
        [dias, objetivo, nivel, lang])
    const esquema = esquemaPara(objetivo, nivel)

    const puedeSeguir = () => {
        const id = PASOS[paso]
        if (id === 'goal') return Boolean(objetivo)
        if (id === 'level') return Boolean(nivel)
        if (id === 'days') return Boolean(dias) && (!diasFijos || semana.length > 0)
        if (id === 'weight') return !pesoInvalido(pesoActual, pesoActualNum) && !pesoInvalido(pesoMeta, pesoMetaNum)
        if (id === 'routine') return Boolean(rutina)
        return true
    }

    const guardarPerfil = async (body) => {
        const res = await authFetch(`${BASE_URL}/person/profile`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        })
        const datos = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(datos.error || `HTTP ${res.status}`)
        setPerfil(datos)
        return datos
    }

    const saltar = async () => {
        setGuardando(true)
        setError('')
        try {
            await guardarPerfil({ skip: true })
            navigate('/home', { replace: true })
        } catch {
            setError(t('onb.saveError'))
            setGuardando(false)
        }
    }

    const terminar = async () => {
        setGuardando(true)
        setError('')
        try {
            setProgreso(t('onb.savingProfile'))
            await guardarPerfil({
                fitnessGoal: objetivo,
                experience: nivel,
                trainingDays: dias,
                trainingWeekdays: diasFijos ? semana : [],
                currentWeight: pesoActualNum ?? undefined,
                targetWeight: pesoMetaNum ?? (editando ? null : undefined),
            })

            if (rutina === 'generate') {
                for (let i = 0; i < plan.length; i++) {
                    setProgreso(t('onb.creatingRoutine', { i: i + 1, n: plan.length }))
                    const res = await authFetch(`${BASE_URL}/routine/createRoutine`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ ...plan[i], personId: user?.id }),
                    })
                    if (!res.ok) throw new Error('routine')
                }
                navigate('/myRoutine', { replace: true })
            } else if (rutina === 'have') {
                navigate(rutinasExistentes > 0 ? '/myRoutine' : '/createRoutine', { replace: true })
            } else if (rutina === 'guide') {
                navigate('/guide', { replace: true })
            } else {
                navigate('/home', { replace: true })
            }
        } catch (e) {
            setError(e.message === 'routine' ? t('onb.routineError') : t('onb.saveError'))
            setGuardando(false)
            setProgreso('')
        }
    }

    const siguiente = () => {
        if (!puedeSeguir()) return
        if (paso < PASOS.length - 1) setPaso(paso + 1)
        else terminar()
    }

    const descanso = SEMANA.filter(d => !semana.includes(d))
    const division = dias ? DIVISIONES[dias] : null

    // Cuanto falta para la meta y a que ritmo razonable.
    const diferencia = pesoActualNum && pesoMetaNum ? pesoMetaNum - pesoActualNum : null
    const ritmo = diferencia === null ? null : diferencia < 0 ? 0.5 : 0.25
    const semanas = diferencia ? Math.ceil(Math.abs(diferencia) / ritmo) : null

    const inputClase = 'w-full px-3 py-2.5 rounded-lg bg-sunken border border-line text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition'

    return (
        <div className="max-w-xl mx-auto px-4 py-8">

            {/* Encabezado y avance */}
            <div className="flex items-center justify-between gap-3 mb-3">
                <span className="text-xs font-medium text-ink-muted">
                    {t('onb.step', { i: paso + 1, n: PASOS.length })}
                </span>
                {editando ? (
                    <button type="button" onClick={() => navigate(-1)} disabled={guardando}
                        className="text-sm text-ink-muted hover:text-ink transition">
                        {t('onb.cancel')}
                    </button>
                ) : (
                    <button type="button" onClick={saltar} disabled={guardando}
                        className="text-sm text-ink-muted hover:text-ink transition">
                        {t('onb.skip')}
                    </button>
                )}
            </div>
            <div className="h-1.5 rounded-full bg-sunken overflow-hidden mb-8">
                <div className="h-full bg-accent transition-all duration-300"
                    style={{ width: `${((paso + 1) / PASOS.length) * 100}%` }} />
            </div>

            {paso === 0 && (
                <p className="text-sm text-ink-muted mb-2">
                    {editando ? t('onb.editIntro') : t('onb.intro', { user: user?.user || '' })}
                </p>
            )}

            {/* --- 1. Objetivo --- */}
            {PASOS[paso] === 'goal' && (
                <section>
                    <h1 className="text-2xl font-display mb-5">{t('onb.goalTitle')}</h1>
                    <div className="space-y-3">
                        {OBJETIVOS.map(o => (
                            <Opcion key={o} activa={objetivo === o} onClick={() => setObjetivo(o)}
                                icono={ICONO_OBJETIVO[o]}
                                titulo={t(`onb.goal.${o}`)} texto={t(`onb.goal.${o}Desc`)} />
                        ))}
                    </div>
                </section>
            )}

            {/* --- 2. Experiencia --- */}
            {PASOS[paso] === 'level' && (
                <section>
                    <h1 className="text-2xl font-display mb-5">{t('onb.levelTitle')}</h1>
                    <div className="space-y-3">
                        {NIVELES.map(n => (
                            <Opcion key={n} activa={nivel === n} onClick={() => setNivel(n)}
                                titulo={t(`onb.level.${n}`)} texto={t(`onb.level.${n}Desc`)} />
                        ))}
                    </div>
                </section>
            )}

            {/* --- 3. Dias --- */}
            {PASOS[paso] === 'days' && (
                <section>
                    <h1 className="text-2xl font-display">{t('onb.daysTitle')}</h1>
                    <p className="text-sm text-ink-muted mt-1.5 mb-5">{t('onb.daysHint')}</p>

                    <div className="grid grid-cols-7 gap-2">
                        {[1, 2, 3, 4, 5, 6, 7].map(n => (
                            <button key={n} type="button" onClick={() => elegirCantidad(n)}
                                aria-pressed={dias === n}
                                className={`py-3 rounded-lg border-2 font-bold tabular-nums transition
                                    ${dias === n ? 'border-accent bg-accent text-on-accent' : 'border-line bg-raised hover:border-line-strong text-ink'}`}>
                                {n}
                            </button>
                        ))}
                    </div>

                    {dias && (
                        <div className="mt-6">
                            <div role="radiogroup" className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-sunken mb-4">
                                {[true, false].map(fijo => (
                                    <button key={String(fijo)} type="button" role="radio" aria-checked={diasFijos === fijo}
                                        onClick={() => cambiarFijos(fijo)}
                                        className={`px-2 py-2 rounded-md text-sm font-medium transition
                                            ${diasFijos === fijo ? 'bg-raised text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}`}>
                                        {fijo ? t('onb.fixedDays') : t('onb.flexibleDays')}
                                    </button>
                                ))}
                            </div>

                            {diasFijos ? (
                                <>
                                    <p className="text-sm font-medium text-ink mb-2">{t('onb.whichDays')}</p>
                                    <div className="grid grid-cols-7 gap-1.5">
                                        {SEMANA.map(d => {
                                            const activo = semana.includes(d)
                                            return (
                                                <button key={d} type="button" onClick={() => alternarDia(d)}
                                                    aria-pressed={activo}
                                                    aria-label={nombreDia(d, lang, 'long')}
                                                    className={`py-2.5 rounded-lg border text-xs font-semibold capitalize transition
                                                        ${activo ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-raised text-ink-muted hover:text-ink'}`}>
                                                    {nombreDia(d, lang).replace('.', '')}
                                                </button>
                                            )
                                        })}
                                    </div>

                                    {DIAS_SUGERIDOS[dias]?.length > 1 && (
                                        <div className="flex flex-wrap items-center gap-2 mt-3">
                                            <span className="text-xs text-ink-faint">{t('onb.suggested')}</span>
                                            {DIAS_SUGERIDOS[dias].map(op => (
                                                <button key={op.join()} type="button" onClick={() => { setSemana(op); setDias(op.length) }}
                                                    className="text-xs px-2.5 py-1 rounded-full border border-line hover:border-accent text-ink-muted hover:text-ink transition capitalize">
                                                    {ordenar(op).map(d => nombreDia(d, lang).replace('.', '')).join(' · ')}
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {semana.length > 0 && (
                                        <div className="mt-5 p-4 rounded-xl bg-raised border border-line text-sm space-y-1">
                                            <p><span className="text-ink-muted">{t('onb.youTrain')}</span>{' '}
                                                <span className="font-medium capitalize">{ordenar(semana).map(d => nombreDia(d, lang, 'long')).join(', ')}</span></p>
                                            <p><span className="text-ink-muted">{t('onb.youRest')}</span>{' '}
                                                <span className="font-medium capitalize">
                                                    {descanso.length ? descanso.map(d => nombreDia(d, lang, 'long')).join(', ') : t('onb.noRest')}
                                                </span></p>
                                            <p className="text-xs text-ink-faint pt-1">{t('onb.restKeepsStreak')}</p>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <p className="text-sm text-ink-muted p-4 rounded-xl bg-raised border border-line">
                                    {t('onb.flexibleHint', { n: dias })}
                                </p>
                            )}

                            {dias === 7 && (
                                <p className="text-sm text-warning mt-3 flex gap-2">
                                    <AlertCircle size={16} className="shrink-0 mt-0.5" />{t('onb.sevenWarning')}
                                </p>
                            )}
                        </div>
                    )}
                </section>
            )}

            {/* --- 4. Peso --- */}
            {PASOS[paso] === 'weight' && (
                <section>
                    <h1 className="text-2xl font-display">{t('onb.weightTitle')}</h1>
                    <p className="text-sm text-ink-muted mt-1.5 mb-5">{t('onb.weightHint')}</p>

                    <div className="grid grid-cols-2 gap-3">
                        <label className="block">
                            <span className="block text-sm font-medium mb-1.5">{t('onb.currentWeight')}</span>
                            <div className="relative">
                                <input inputMode="decimal" value={pesoActual} onChange={e => setPesoActual(e.target.value)}
                                    placeholder="75" className={`${inputClase} pr-10`} />
                                <span className="absolute inset-y-0 right-3 flex items-center text-sm text-ink-faint">kg</span>
                            </div>
                        </label>
                        <label className="block">
                            <span className="block text-sm font-medium mb-1.5">{t('onb.targetWeight')}</span>
                            <div className="relative">
                                <input inputMode="decimal" value={pesoMeta} onChange={e => setPesoMeta(e.target.value)}
                                    placeholder={t('onb.optional')} className={`${inputClase} pr-10`} />
                                <span className="absolute inset-y-0 right-3 flex items-center text-sm text-ink-faint">kg</span>
                            </div>
                        </label>
                    </div>

                    {(pesoInvalido(pesoActual, pesoActualNum) || pesoInvalido(pesoMeta, pesoMetaNum)) && (
                        <p className="text-sm text-danger mt-3">{t('onb.weightInvalid')}</p>
                    )}

                    {semanas ? (
                        <div className="mt-5 p-4 rounded-xl bg-raised border border-line text-sm flex gap-3">
                            <Scale size={18} className="text-ink-muted shrink-0 mt-0.5" />
                            <p>
                                {t(diferencia < 0 ? 'onb.toLose' : 'onb.toGain', { kg: conComa(Math.abs(diferencia)) })}{' '}
                                {t('onb.pace', { kg: String(ritmo).replace('.', ','), n: semanas })}
                            </p>
                        </div>
                    ) : null}

                    {objetivo === 'lose' && diferencia > 0 && (
                        <p className="text-sm text-warning mt-3">{t('onb.goalMismatchLose')}</p>
                    )}
                    {objetivo === 'muscle' && diferencia < 0 && (
                        <p className="text-sm text-ink-muted mt-3">{t('onb.goalMismatchMuscle')}</p>
                    )}
                </section>
            )}

            {/* --- 5. Rutina --- */}
            {PASOS[paso] === 'routine' && (
                <section>
                    <h1 className="text-2xl font-display mb-5">{t('onb.routineTitle')}</h1>
                    <div className="space-y-3">
                        <Opcion activa={rutina === 'generate'} onClick={() => setRutina('generate')}
                            icono={Sparkles} titulo={t('onb.routine.generate')}
                            texto={t('onb.routine.generateDesc', { n: plan.length, split: t(`guide.split.${division?.id}`) })} />
                        <Opcion activa={rutina === 'have'} onClick={() => setRutina('have')}
                            icono={ClipboardList} titulo={t('onb.routine.have')}
                            texto={rutinasExistentes > 0
                                ? t('onb.routine.haveExisting', { n: rutinasExistentes })
                                : t('onb.routine.haveDesc')} />
                        <Opcion activa={rutina === 'guide'} onClick={() => setRutina('guide')}
                            icono={BookOpen} titulo={t('onb.routine.guide')} texto={t('onb.routine.guideDesc')} />
                    </div>

                    {rutina === 'generate' && (
                        <div className="mt-5 space-y-3">
                            <p className="text-sm text-ink-muted">
                                {t('onb.planSummary', { s: esquema.c.series, r: esquema.c.reps, d: esquema.descanso })}
                                {division?.repite && <> {t('onb.planRepeat')}</>}
                            </p>
                            {plan.map(r => (
                                <details key={r.name} className="group bg-raised border border-line rounded-xl">
                                    <summary className="cursor-pointer list-none flex items-center justify-between gap-3 p-4">
                                        <span className="font-semibold">{r.name}</span>
                                        <span className="text-xs text-ink-muted shrink-0">
                                            {r.routineExercise.length} {t('routine.exercises')}
                                        </span>
                                    </summary>
                                    <ul className="px-4 pb-4 space-y-1.5 text-sm">
                                        {r.routineExercise.map(e => (
                                            <li key={e.slug} className="flex justify-between gap-3">
                                                <span className="text-ink-muted truncate">{e.name}</span>
                                                <span className="text-ink-faint shrink-0 tabular-nums">{e.series}×{e.repetitions}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </details>
                            ))}
                            <p className="text-xs text-ink-faint">{t('onb.planEditable')}</p>
                        </div>
                    )}
                </section>
            )}

            {error && (
                <div role="alert" className="flex items-start gap-2.5 mt-6 p-3 rounded-lg bg-danger-soft border border-danger text-danger text-sm">
                    <AlertCircle size={18} className="shrink-0 mt-px" /> <span>{error}</span>
                </div>
            )}

            {/* Navegacion */}
            <div className="flex items-center gap-3 mt-8">
                {paso > 0 && (
                    <button type="button" onClick={() => setPaso(paso - 1)} disabled={guardando}
                        className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-line font-medium text-ink-muted hover:text-ink transition">
                        <ArrowLeft size={18} /> {t('onb.back')}
                    </button>
                )}
                <button type="button" onClick={siguiente} disabled={!puedeSeguir() || guardando}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg font-semibold
                        bg-accent text-on-accent hover:bg-accent-hover transition disabled:opacity-50 disabled:cursor-not-allowed">
                    {guardando ? progreso : paso === PASOS.length - 1 ? (
                        <><Check size={18} /> {t('onb.finish')}</>
                    ) : (
                        <>{PASOS[paso] === 'weight' && !pesoActual && !pesoMeta ? t('onb.skipStep') : t('onb.next')} <ArrowRight size={18} /></>
                    )}
                </button>
            </div>
        </div>
    )
}
