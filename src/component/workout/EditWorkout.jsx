import React, { useEffect, useState } from 'react'
import { CalendarDays, Check, Loader2, Trash2, X } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { fechaLocal } from '../../services/localDate'
import { EjercicioSeries } from './SetsEditor'
import { aRegistro } from './setsModel'

/*
  Editar un entrenamiento ya guardado: fecha, peso de cada serie y nota.
  Tambien se puede quitar un ejercicio (uno de prueba, uno que no hiciste) o
  borrar el entrenamiento entero.

  Es el mismo formulario que al terminar, pero arranca de lo que se guardo y
  no del plan. Sirve para corregir un peso mal tipeado, una serie de mas o
  un entrenamiento cargado en el dia equivocado.

  A diferencia de "Terminar", editar no se encola sin conexion: corregir el
  pasado puede esperar, y una edicion encolada podria pisar otra posterior.
*/

/*
  Registro guardado -> fila del formulario.

  Las series hechas arrancan como "editadas" para que cambiar una no arrastre
  a las siguientes: son datos reales, no un plan a copiar. Las que faltan
  para llegar a lo planeado aparecen sin marcar, por si te olvidaste de una.
*/
const filaDesdeRegistro = (l) => {
    const pesos = l.setWeights?.length
        ? l.setWeights
        : Array.from({ length: l.completedSets || 0 }, () => l.weight ?? '')
    const reps = l.setReps || []
    const plan = l.plannedSets || 0
    const total = Math.max(pesos.length, plan, 1)
    const ultimo = pesos[pesos.length - 1] ?? l.weight ?? ''
    const ultimasReps = reps[pesos.length - 1] ?? ''

    return {
        name: l.name,
        exerciseId: l.exerciseId ?? null,
        slug: l.exercise?.slug ?? null,
        pesoPlan: String(l.weight ?? ''),
        unidad: l.unit || 'kg',
        plannedSets: plan,
        repetitions: String(l.repetitions ?? ''),
        series: Array.from({ length: total }, (_, s) => (
            s < pesos.length
                ? {
                    peso: String(pesos[s]), reps: String(reps[s] ?? ''),
                    hecha: true, editada: true, repsEditada: true, original: String(pesos[s]),
                }
                : { peso: String(ultimo), reps: String(ultimasReps), hecha: false, editada: false }
        )),
    }
}

export const EditWorkout = ({ sesion, onClose }) => {
    const { getToken, authFetch } = useAuth()
    const { t } = useLang()

    const [fecha, setFecha] = useState('')
    const [notas, setNotas] = useState('')
    const [filas, setFilas] = useState([])
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')
    const [confirmarBorrado, setConfirmarBorrado] = useState(false)

    useEffect(() => {
        if (!sesion) return
        setFecha(sesion.localDate)
        setNotas(sesion.notes || '')
        setFilas((sesion.logs || []).map(filaDesdeRegistro))
        setError('')
        setConfirmarBorrado(false)
    }, [sesion])

    // Escape cierra, salvo mientras guarda.
    useEffect(() => {
        if (!sesion) return
        const alTeclear = (e) => { if (e.key === 'Escape' && !guardando) onClose({ guardado: false }) }
        document.addEventListener('keydown', alTeclear)
        return () => document.removeEventListener('keydown', alTeclear)
    }, [sesion, guardando, onClose])

    if (!sesion) return null

    const hoy = fechaLocal()
    const actualizarFila = (i, fila) =>
        setFilas(prev => prev.map((f, fi) => (fi === i ? fila : f)))

    const guardar = async () => {
        if (!fecha || fecha > hoy) {
            setError(t('track.errDate'))
            return
        }
        const token = getToken()
        if (!token) return

        setGuardando(true)
        setError('')
        try {
            const res = await authFetch(`${BASE_URL}/session/updateSession/${sesion.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    localDate: fecha,
                    notes: notas.trim() || null,
                    logs: filas.map(aRegistro),
                }),
            })
            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                setError(body.error || t('track.saveFailed'))
                return
            }
            onClose({ guardado: true })
        } catch (err) {
            console.error('Error editando el entrenamiento:', err)
            setError(t('track.editOffline'))
        } finally {
            setGuardando(false)
        }
    }

    /*
      Quitar un ejercicio se aplica al guardar, como el resto de la edicion.
      Si es el ultimo, quitarlo seria borrar el entrenamiento: se pide esa
      confirmacion en vez de dejar un entrenamiento vacio.
    */
    const quitarFila = (i) => {
        if (filas.length <= 1) { setConfirmarBorrado(true); return }
        setFilas(prev => prev.filter((_, fi) => fi !== i))
    }

    const borrar = async () => {
        const token = getToken()
        if (!token) return
        setGuardando(true)
        setError('')
        try {
            const res = await authFetch(`${BASE_URL}/session/deleteSession/${sesion.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            })
            if (!res.ok) {
                setError(t('track.saveFailed'))
                return
            }
            // Se devuelve la sesion original: Progreso la usa para "Deshacer".
            onClose({ guardado: false, borrada: sesion })
        } catch (err) {
            console.error('Error borrando el entrenamiento:', err)
            setError(t('track.editOffline'))
        } finally {
            setGuardando(false)
        }
    }

    const quitados = (sesion.logs || []).length - filas.length
    const seriesHechas = filas.reduce((n, f) => n + f.series.filter(s => s.hecha).length, 0)

    return (
        // Tocar afuera NO cierra: es un formulario de correccion y perder los
        // cambios por un toque de mas es peor que tener que tocar la X.
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4">
            <div
                className="w-full sm:max-w-xl max-h-[92vh] sm:max-h-[88vh] flex flex-col
                    bg-raised border border-line rounded-t-2xl sm:rounded-2xl shadow-xl"
                role="dialog"
                aria-modal="true"
                aria-label={t('track.editTitle')}
            >
                <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold text-ink">{t('track.editTitle')}</h2>
                        <p className="text-sm text-ink-muted mt-0.5 truncate">
                            {sesion.routineName} · {seriesHechas} {seriesHechas === 1 ? t('track.set') : t('track.sets')}
                        </p>
                    </div>
                    <button
                        onClick={() => onClose({ guardado: false })}
                        disabled={guardando}
                        aria-label={t('catalog.close')}
                        className="p-2 rounded-md text-ink-muted hover:text-ink hover:bg-sunken transition disabled:opacity-40"
                    >
                        <X size={20} />
                    </button>
                </div>

                {error && (
                    <div role="alert" className="mx-5 mb-3 p-3 rounded-lg bg-danger-soft border border-danger text-danger text-sm">
                        {error}
                    </div>
                )}

                <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-4">
                    <div>
                        <label htmlFor="fecha-sesion" className="flex items-center gap-1.5 text-xs font-medium mb-1.5 text-ink-muted">
                            <CalendarDays size={14} /> {t('track.date')}
                        </label>
                        <input
                            id="fecha-sesion"
                            type="date"
                            value={fecha}
                            max={hoy}
                            onChange={(e) => setFecha(e.target.value)}
                            className="w-full sm:w-auto px-3 py-2 rounded-lg bg-sunken border border-line text-ink
                                focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
                        />
                    </div>

                    <p className="text-sm text-ink-muted">{t('track.editHint')}</p>

                    <div className="space-y-3">
                        {filas.map((f, i) => (
                            <EjercicioSeries
                                key={`${f.name}-${i}`}
                                fila={f}
                                onChange={(fila) => actualizarFila(i, fila)}
                                accion={(
                                    <button
                                        type="button"
                                        onClick={() => quitarFila(i)}
                                        disabled={guardando}
                                        aria-label={`${t('track.removeExercise')}: ${f.name}`}
                                        title={t('track.removeExercise')}
                                        className="p-1.5 -mr-1 rounded-md text-ink-faint hover:text-danger hover:bg-danger-soft
                                            transition disabled:opacity-40"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                )}
                            />
                        ))}
                    </div>

                    {quitados > 0 && (
                        <p className="text-xs text-ink-muted">
                            {t('track.removedPending').replace('{n}', quitados)}
                        </p>
                    )}

                    <div>
                        <label htmlFor="notas-edicion" className="block text-xs font-medium mb-1.5 text-ink-muted">
                            {t('track.notes')}
                        </label>
                        <textarea
                            id="notas-edicion"
                            value={notas}
                            onChange={(e) => setNotas(e.target.value)}
                            rows={2}
                            maxLength={1000}
                            placeholder={t('track.notesHint')}
                            className="w-full px-3 py-2 rounded-lg bg-sunken border border-line text-ink
                                placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent
                                focus:border-accent transition resize-none"
                        />
                    </div>

                    {/* Borrar todo: en dos pasos, al final, lejos de "Guardar". */}
                    {confirmarBorrado ? (
                        <div role="alert" className="p-3 rounded-lg bg-danger-soft border border-danger">
                            <p className="text-sm text-ink">{t('track.confirmDelete')}</p>
                            <div className="flex gap-2 mt-2.5">
                                <button
                                    type="button"
                                    onClick={borrar}
                                    disabled={guardando}
                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold
                                        bg-danger text-white hover:opacity-90 transition disabled:opacity-60"
                                >
                                    <Trash2 size={15} /> {t('track.deleteConfirm')}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setConfirmarBorrado(false)}
                                    disabled={guardando}
                                    className="px-3 py-1.5 rounded-lg text-sm font-medium border border-line
                                        text-ink-muted hover:text-ink hover:bg-raised transition"
                                >
                                    {t('track.cancel')}
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => setConfirmarBorrado(true)}
                            disabled={guardando}
                            className="flex items-center gap-2 text-sm font-medium text-danger hover:underline disabled:opacity-60"
                        >
                            <Trash2 size={15} /> {t('track.deleteSession')}
                        </button>
                    )}
                </div>

                <div className="px-5 py-4 border-t border-line flex gap-3">
                    <button
                        onClick={() => onClose({ guardado: false })}
                        disabled={guardando}
                        className="px-4 py-3 rounded-xl font-medium border border-line text-ink-muted
                            hover:text-ink hover:bg-sunken transition disabled:opacity-60"
                    >
                        {t('track.cancel')}
                    </button>
                    <button
                        onClick={guardar}
                        disabled={guardando}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl
                            font-semibold bg-accent text-on-accent hover:bg-accent-hover transition
                            disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {guardando
                            ? <><Loader2 size={18} className="animate-spin" /> {t('track.saving')}</>
                            : <><Check size={18} /> {t('track.saveChanges')}</>}
                    </button>
                </div>
            </div>
        </div>
    )
}
