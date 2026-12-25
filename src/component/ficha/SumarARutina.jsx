import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, Check, Plus, X } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { valoresPara } from '../../services/armarRutina'
import { leerEdicion } from '../../services/borradorRutina'
import { esquemaPara } from '../../services/planEntrenamiento'
import { firmaDe, leerBorrador } from '../../services/workoutDraft'

/* Pie de la ficha: suma el ejercicio al final de una rutina tuya. */
export const SumarARutina = ({ name, ejercicio }) => {
    const { user, authFetch, perfil } = useAuth()
    const { t } = useLang()
    const [abierto, setAbierto] = useState(false)
    const [rutinas, setRutinas] = useState(null)
    const [guardando, setGuardando] = useState(null)
    // { error: true, texto } o { texto }
    const [aviso, setAviso] = useState(null)

    const pedir = async (ruta, opciones) => {
        const r = await authFetch(`${BASE_URL}${ruta}`, opciones)
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
    }

    const abrir = async () => {
        setAbierto(true)
        setAviso(null)
        try {
            setRutinas((await pedir('/person/getPersonRoutine')).routines || [])
        } catch (e) {
            console.error('Error cargando las rutinas:', e)
            setAbierto(false)
            setAviso({ error: true, texto: t('sumar.loadError') })
        }
    }

    const sumar = async (rutina) => {
        setGuardando(rutina.id)
        setAviso(null)
        try {
            // El servidor guarda la rutina entera: se parte de como esta ahora.
            const actual = await pedir(`/routine/getRoutine/${rutina.id}`)
            const nuevo = {
                name, exerciseId: ejercicio?.id ?? null, weight: '', unit: 'kg',
                ...valoresPara(ejercicio || {}, esquemaPara(perfil?.fitnessGoal, perfil?.experience, perfil?.trainingDays)),
            }
            const guardada = await pedir(`/routine/updateRoutine/${rutina.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: actual.name,
                    duration: actual.duration,
                    routineExercise: [
                        ...actual.routineExercise.map(({ id, name: n, exerciseId, weight, unit, series, repetitions }) =>
                            ({ id, name: n, exerciseId, weight, unit, series, repetitions })),
                        nuevo,
                    ],
                }),
            })
            setRutinas(lista => lista.map(r => (r.id === rutina.id ? { ...r, routineExercise: guardada.routineExercise } : r)))
            setAviso({ texto: t('sumar.done', { r: rutina.name, s: nuevo.series, reps: nuevo.repetitions }) })
        } catch (e) {
            console.error('Error sumando el ejercicio:', e)
            setAviso({ error: true, texto: t('sumar.error') })
        } finally {
            setGuardando(null)
        }
    }

    const estadoDe = (r) => {
        const lista = r.routineExercise || []
        if (lista.some(e => (ejercicio?.id && e.exerciseId === ejercicio.id) || e.name === name)) return 'esta'
        // Cambiarle los ejercicios descartaria las series ya anotadas o lo que estabas editando.
        if (leerBorrador(r.id, firmaDe(lista))) return 'empezada'
        return leerEdicion(user.id, r) ? 'sinGuardar' : null
    }

    return (
        <div className="border-t border-line px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
            {aviso && (
                <p role={aviso.error ? 'alert' : 'status'} className={`flex items-start gap-2 mb-3 text-sm ${aviso.error ? 'text-danger' : 'text-success'}`}>
                    {aviso.error ? <AlertCircle size={18} className="shrink-0 mt-px" /> : <Check size={18} className="shrink-0 mt-px" />}
                    <span className="min-w-0 break-words">{aviso.texto}</span>
                </p>
            )}
            {!abierto ? (
                <button type="button" onClick={abrir} className="btn btn-primary btn-lg w-full"><Plus size={18} /> {t('sumar.button')}</button>
            ) : (
                <>
                    <div className="flex items-center justify-between gap-3 mb-2">
                        <h3 className="font-semibold">{t('sumar.which')}</h3>
                        <button type="button" onClick={() => { setAbierto(false); setAviso(null) }} aria-label={t('sumar.close')}
                            className="w-10 h-10 -mr-2 grid place-items-center rounded-lg text-ink-muted hover:text-ink hover:bg-sunken transition">
                            <X size={18} />
                        </button>
                    </div>
                    {!rutinas ? (
                        <div role="status" className="h-24 rounded-xl bg-sunken animate-pulse motion-reduce:animate-none"><span className="sr-only">{t('auth.loading')}</span></div>
                    ) : rutinas.length === 0 ? (
                        <>
                            <p className="text-sm text-ink-muted mb-3">{t('routine.emptyTitle')}</p>
                            <Link to="/createRoutine" className="btn btn-secondary w-full"><Plus size={18} /> {t('routine.create')}</Link>
                        </>
                    ) : (
                        <ul className="max-h-52 overflow-y-auto overscroll-contain space-y-2">
                            {rutinas.map(r => {
                                const estado = estadoDe(r)
                                return (
                                    <li key={r.id}>
                                        <button type="button" onClick={() => sumar(r)} disabled={Boolean(estado) || guardando !== null}
                                            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl border border-line text-left transition
                                                enabled:hover:border-accent disabled:cursor-default">
                                            <span className={`flex-1 min-w-0 font-medium break-words ${estado ? 'text-ink-muted' : ''}`}>{r.name}</span>
                                            {estado ? (
                                                <span className="shrink-0 flex items-center gap-1 text-sm text-ink-muted">
                                                    {estado === 'esta' && <Check size={16} className="text-success" />} {t(`sumar.${estado}`)}
                                                </span>
                                            ) : guardando === r.id
                                                ? <span className="shrink-0 text-sm text-ink-muted">{t('form.updatingRoutine')}</span>
                                                : <Plus size={18} className="shrink-0 text-accent" />}
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </>
            )}
        </div>
    )
}
