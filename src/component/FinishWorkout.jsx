import React, { useEffect, useState } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'
import { BASE_URL } from '../services/apiConfig'
import { fechaLocal } from '../services/localDate'
import { encolar } from '../services/outbox'
import { ExerciseFrame } from './ExerciseFrame'

/*
  Cierre del entrenamiento.

  El peso viene precargado con el del plan, porque lo normal es que coincida:
  se corrige solo si ese dia levantaste distinto. Las series completadas salen
  del contador que ya se llevaba en pantalla.
*/
export const FinishWorkout = ({ open, onClose, routine, exercises, count, completed, startedAt }) => {
    const { getToken } = useAuth()
    const { t } = useLang()

    const [filas, setFilas] = useState([])
    const [notas, setNotas] = useState('')
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    // Al abrir se arma el borrador con lo que se hizo en la sesion.
    useEffect(() => {
        if (!open) return
        setError('')
        setNotas('')
        setFilas(exercises.map((e, i) => ({
            name: e.name,
            exerciseId: e.exerciseId ?? null,
            slug: e.exercise?.slug ?? null,
            weight: String(e.weight ?? ''),
            plannedSets: parseInt(e.series) || 0,
            completedSets: count[i] || 0,
            repetitions: String(e.repetitions ?? ''),
            hecho: Boolean(completed[i]),
        })))
    }, [open, exercises, count, completed])

    const cambiar = (i, campo, valor) => {
        setFilas(prev => prev.map((f, j) => (j === i ? { ...f, [campo]: valor } : f)))
    }

    const guardar = async () => {
        const token = getToken()
        if (!token) return

        setGuardando(true)
        setError('')
        const cuerpo = {
            routineId: routine?.id ?? null,
            routineName: routine?.name ?? '',
            // La fecha la pone el cliente: es la unica que conoce la
            // zona horaria real del usuario.
            localDate: fechaLocal(),
            notes: notas.trim() || null,
            startedAt: startedAt ? new Date(startedAt).toISOString() : undefined,
            logs: filas.map(f => ({
                name: f.name,
                exerciseId: f.exerciseId,
                weight: f.weight,
                completedSets: parseInt(f.completedSets) || 0,
                plannedSets: f.plannedSets,
                repetitions: f.repetitions,
            })),
        }

        try {
            const res = await fetch(`${BASE_URL}/session/finishSession`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(cuerpo),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                setError(body.error || t('track.saveFailed'))
                return
            }

            onClose({ guardado: true })
        } catch (err) {
            /*
              Sin red (gimnasio en subsuelo) el entrenamiento se encola en vez
              de perderse: se sube solo cuando vuelve la conexion.
            */
            console.error('Sin conexion, se encola el entrenamiento:', err)
            encolar(cuerpo)
            onClose({ guardado: true, offline: true })
        } finally {
            setGuardando(false)
        }
    }

    if (!open) return null

    const seriesHechas = filas.reduce((n, f) => n + (parseInt(f.completedSets) || 0), 0)

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
            onClick={() => !guardando && onClose({ guardado: false })}
        >
            <div
                className="w-full sm:max-w-xl max-h-[92vh] sm:max-h-[88vh] flex flex-col
                    bg-raised border border-line rounded-t-2xl sm:rounded-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={t('track.finishTitle')}
            >
                <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold text-ink">{t('track.finishTitle')}</h2>
                        <p className="text-sm text-ink-muted mt-0.5 truncate">
                            {routine?.name} · {seriesHechas} {seriesHechas === 1 ? t('track.set') : t('track.sets')}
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

                <p className="px-5 pb-3 text-sm text-ink-muted border-b border-line">
                    {t('track.confirmHint')}
                </p>

                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                    {filas.map((f, i) => (
                        <div key={i} className={`p-3 rounded-xl border bg-sunken
                            ${f.hecho ? 'border-success' : 'border-line'}`}>
                            <div className="flex items-center gap-3">
                                <ExerciseFrame slug={f.slug} size={40} />
                                <div className="min-w-0 flex-1">
                                    <div className="font-medium text-ink truncate">{f.name}</div>
                                    <div className="text-xs text-ink-muted mt-0.5 tabular-nums">
                                        {t('track.planned')}: {f.plannedSets} × {f.repetitions}
                                    </div>
                                </div>
                                {f.hecho && <Check size={18} className="text-success shrink-0" />}
                            </div>

                            <div className="grid grid-cols-2 gap-2 mt-3">
                                <div>
                                    <label className="block text-xs font-medium mb-1 text-ink-muted">
                                        {t('form.weight')} (kg)
                                    </label>
                                    <input
                                        type="number"
                                        value={f.weight}
                                        onChange={(e) => cambiar(i, 'weight', e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg bg-raised border border-line text-ink
                                            focus:outline-none focus:ring-2 focus:ring-accent transition"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium mb-1 text-ink-muted">
                                        {t('track.setsDone')}
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={f.completedSets}
                                        onChange={(e) => cambiar(i, 'completedSets', e.target.value)}
                                        className="w-full px-3 py-2 rounded-lg bg-raised border border-line text-ink
                                            focus:outline-none focus:ring-2 focus:ring-accent transition"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Nota libre: es lo que explica un bajon cuando mirás el
                    historial semanas despues. */}
                <div className="px-5 pb-4">
                    <label htmlFor="notas" className="block text-xs font-medium mb-1.5 text-ink-muted">
                        {t('track.notes')}
                    </label>
                    <textarea
                        id="notas"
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

                <div className="px-5 py-4 border-t border-line">
                    <button
                        onClick={guardar}
                        disabled={guardando}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl
                            font-semibold bg-accent text-on-accent hover:bg-accent-hover transition
                            disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {guardando
                            ? <><Loader2 size={18} className="animate-spin" /> {t('track.saving')}</>
                            : <><Check size={18} /> {t('track.save')}</>}
                    </button>
                </div>
            </div>
        </div>
    )
}
