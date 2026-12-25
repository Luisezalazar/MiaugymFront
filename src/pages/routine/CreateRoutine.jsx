import React, { useCallback, useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { REGIONES } from '../../component/bodyRegions'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { atajoDe, valoresPara } from '../../services/armarRutina'
import { esquemaPara } from '../../services/planEntrenamiento'
import { mayuscula } from '../home/inicio'
import { PasoAjustes } from './crear/PasoAjustes'
import { PasoEjercicios } from './crear/PasoEjercicios'
import { PasoMusculos } from './crear/PasoMusculos'

/*
  Crear una rutina en tres pasos: musculos, ejercicios y ajustes. Para cambiar
  una que ya existe esta EditRoutine, con todo en una pantalla.

  El paso va en la URL para que "atras" del celular vuelva un paso y no pierda
  la rutina; lo elegido queda en esta pestaña por si se recarga.
*/

const PASOS = 3
const VACIA = { zonas: [], nombre: null, elegidos: [], descanso: null }

const leer = (clave) => {
    try { return { ...VACIA, ...JSON.parse(sessionStorage.getItem(clave)) } } catch { return VACIA }
}

export const CreateRoutine = () => {
    const { user, perfil, authFetch } = useAuth()
    const { t, lang } = useLang()
    const navigate = useNavigate()
    const [params, setParams] = useSearchParams()

    const clave = `miaugym.nuevaRutina.${user?.id ?? ''}`
    const [rutina, setRutina] = useState(() => leer(clave))
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    const { zonas, elegidos } = rutina
    const esquema = esquemaPara(perfil?.fitnessGoal, perfil?.experience, perfil?.trainingDays)
    const descanso = rutina.descanso ?? esquema.descanso
    const cambiar = useCallback((cambio) => setRutina(r => ({ ...r, ...(typeof cambio === 'function' ? cambio(r) : cambio) })), [])

    useEffect(() => {
        try { sessionStorage.setItem(clave, JSON.stringify(rutina)) } catch { /* sin espacio: se sigue sin guardar */ }
    }, [clave, rutina])

    // Hasta que lo escribas, el nombre sale de los musculos: "Empuje" o "Pecho y biceps".
    const sugerido = () => {
        const atajo = atajoDe(zonas)
        if (atajo) return t(`crear.kit.${atajo}`)
        const nombres = zonas.slice(0, 3).map(z => t(REGIONES[z].key).toLowerCase())
        return mayuscula(new Intl.ListFormat(lang, { type: 'conjunction' }).format(nombres))
    }
    const nombre = rutina.nombre ?? sugerido()

    // Un paso al que todavia no se puede llegar (URL vieja, recarga) baja al anterior.
    const tope = !nombre.trim() ? 1 : elegidos.length === 0 ? 2 : 3
    const paso = Math.min(Math.max(1, Number(params.get('paso')) || 1), tope)
    const irA = (n) => { setError(''); setParams(n === 1 ? {} : { paso: String(n) }) }
    useEffect(() => { window.scrollTo(0, 0) }, [paso])

    const agregar = (e) => cambiar(r => ({
        elegidos: [...r.elegidos, {
            clave: e.exerciseId ? `c${e.exerciseId}` : `m${Date.now()}`,
            exerciseId: e.exerciseId ?? null, slug: e.slug ?? null, name: e.name, equipment: e.equipment ?? null,
            weight: '', unit: 'kg', ...valoresPara(e, esquema),
        }],
    }))
    const quitar = (id) => cambiar(r => ({ elegidos: r.elegidos.filter(x => x.clave !== id) }))
    const alternar = (e) => {
        const ya = elegidos.find(x => (e.clave ? x.clave === e.clave : x.exerciseId === e.exerciseId))
        if (ya) quitar(ya.clave)
        else agregar(e)
    }
    const mover = (i, d) => cambiar(r => {
        const lista = [...r.elegidos]
        const [x] = lista.splice(i, 1)
        lista.splice(i + d, 0, x)
        return { elegidos: lista }
    })

    const guardar = async () => {
        setGuardando(true)
        setError('')
        try {
            const res = await authFetch(`${BASE_URL}/routine/createRoutine`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: nombre.trim(),
                    duration: descanso || null,
                    routineExercise: elegidos.map(({ name, exerciseId, weight, unit, series, repetitions }) =>
                        ({ name, exerciseId, weight: weight.trim(), unit, series, repetitions: repetitions.trim() })),
                }),
            })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            sessionStorage.removeItem(clave)
            navigate('/myRoutine', { replace: true })
        } catch (e) {
            console.error('Error creando la rutina:', e)
            setError(t('crear.saveError'))
            setGuardando(false)
        }
    }

    const empezarDeCero = () => {
        if (elegidos.length > 0 && !window.confirm(t('crear.confirmReset'))) return
        setRutina(VACIA)
        irA(1)
    }

    const puedeSeguir = paso === 1 ? Boolean(nombre.trim()) : elegidos.length > 0
    const empezada = zonas.length > 0 || elegidos.length > 0

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
            <div className="flex items-center justify-between gap-3 mb-2 min-h-8">
                <span className="text-sm font-medium text-ink-muted">{t('onb.step', { i: paso, n: PASOS })}</span>
                {empezada && (
                    <button type="button" disabled={guardando} onClick={empezarDeCero}
                        className="text-sm text-ink-muted hover:text-ink transition py-1.5">
                        {t('track.startOver')}
                    </button>
                )}
            </div>
            <div className="h-1.5 rounded-full bg-sunken overflow-hidden mb-6" aria-hidden="true">
                <div className="h-full bg-accent transition-all duration-300" style={{ width: `${(paso / PASOS) * 100}%` }} />
            </div>

            <h1 className="font-display text-3xl leading-tight break-words">{paso === 3 ? nombre : t(`crear.title${paso}`)}</h1>
            <p className="text-ink-muted mt-1 mb-6">{t(`crear.text${paso}`)}</p>

            {paso === 1 && (
                <PasoMusculos zonas={zonas} onZonas={(z) => cambiar({ zonas: z })}
                    nombre={nombre} onNombre={(n) => cambiar({ nombre: n })} />
            )}
            {paso === 2 && <PasoEjercicios zonas={zonas} elegidos={elegidos} onAlternar={alternar} onAgregar={agregar} />}
            {paso === 3 && (
                <PasoAjustes elegidos={elegidos} onMover={mover} onQuitar={quitar}
                    onCambiar={(id, c) => cambiar(r => ({ elegidos: r.elegidos.map(x => (x.clave === id ? { ...x, ...c } : x)) }))}
                    descanso={descanso} descansoSugerido={esquema.descanso} onDescanso={(s) => cambiar({ descanso: s })} />
            )}

            {/* Siempre a mano: en el celular queda justo arriba del menu. */}
            <div className="sticky z-30 bottom-[calc(4rem+env(safe-area-inset-bottom))] lg:bottom-0 -mx-4 sm:-mx-6 mt-8 px-4 sm:px-6 py-3
                bg-surface/95 backdrop-blur border-t border-line">
                {error && (
                    <p role="alert" className="flex items-start gap-2 mb-3 text-sm text-danger">
                        <AlertCircle size={18} className="shrink-0 mt-px" /> {error}
                    </p>
                )}
                <div className="flex items-center gap-3">
                    {paso > 1 && (
                        <button type="button" onClick={() => irA(paso - 1)} disabled={guardando} aria-label={t('onb.back')} className="btn btn-secondary btn-lg">
                            <ArrowLeft size={18} /> <span className="hidden sm:inline">{t('onb.back')}</span>
                        </button>
                    )}
                    <button type="button" disabled={!puedeSeguir || guardando} onClick={paso === PASOS ? guardar : () => irA(paso + 1)}
                        className="btn btn-primary btn-lg flex-1">
                        {paso === PASOS ? (
                            <><Check size={18} /> {t(guardando ? 'form.creatingRoutine' : 'form.createRoutine')}</>
                        ) : (
                            <>{paso === 2 && elegidos.length > 0 ? t('crear.continueWith', { n: elegidos.length }) : t('onb.next')} <ArrowRight size={18} /></>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
