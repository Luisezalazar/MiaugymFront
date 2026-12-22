import React, { useEffect, useState } from 'react'
import { Check, ChevronRight, CircleDashed, Loader2, Pencil, X } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'
import { BASE_URL } from '../services/apiConfig'
import { fechaLocal } from '../services/localDate'
import { encolar } from '../services/outbox'
import { ExerciseFrame } from './ExerciseFrame'
import { armarCierre } from './workout/cierre'
import { aRegistro, seriesHechas, resumenSeries } from './workout/setsModel'

/*
  Cierre del entrenamiento.

  El peso de cada serie ya se cargo al terminar cada ejercicio (LogExercise).
  Aca solo queda un resumen para revisar, la nota y guardar. Los ejercicios
  que no registraste aparecen aparte, con un boton para hacerlo ahora: no se
  guardan si no los registras, porque inventar que los hiciste con el peso
  del plan ensuciaba el historial.
*/
export const FinishWorkout = ({ open, onClose, routine, exercises, registros, onRegistrar, startedAt, notasIniciales = '', onNotas }) => {
    const { getToken, authFetch } = useAuth()
    const { t } = useLang()

    const [notas, setNotas] = useState('')
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        if (!open) return
        setError('')
        setNotas(notasIniciales)
        // Solo al abrir: despues manda lo que escribis.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open])

    if (!open) return null

    const hechos = exercises.map((e, i) => ({ e, i, fila: registros[i] })).filter(x => x.fila)
    const pendientes = exercises.map((e, i) => ({ e, i })).filter(x => !registros[x.i])
    const totalSeries = hechos.reduce((n, x) => n + seriesHechas(x.fila), 0)

    const cambiarNotas = (v) => { setNotas(v); onNotas?.(v) }

    const guardar = async () => {
        if (hechos.length === 0) {
            setError(t('track.nothingLogged'))
            return
        }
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
            logs: hechos.map(x => aRegistro(x.fila)),
        }

        try {
            // Si la sesion vencio, authFetch pide entrar de nuevo ahi mismo y
            // reintenta: lo anotado sigue en pantalla.
            const res = await authFetch(`${BASE_URL}/session/finishSession`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify(cuerpo),
            })

            if (!res.ok) {
                const body = await res.json().catch(() => ({}))
                setError(res.status === 401 || res.status === 403
                    ? t('auth.relogin.needed')
                    : (body.error || t('track.saveFailed')))
                return
            }

            // Ya se guardo: si la respuesta no se puede leer, se cierra igual.
            const sesion = await res.json().catch(() => null)
            onClose({ guardado: true, cierre: armarCierre({ cuerpo, resumen: sesion?.summary }) })
        } catch (err) {
            /*
              Sin red (gimnasio en subsuelo) el entrenamiento se encola en vez
              de perderse: se sube solo cuando vuelve la conexion.
            */
            console.error('Sin conexion, se encola el entrenamiento:', err)
            encolar(cuerpo)
            onClose({ guardado: true, cierre: armarCierre({ cuerpo, offline: true }) })
        } finally {
            setGuardando(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
            onClick={() => !guardando && onClose({ guardado: false })}
        >
            <div
                className="w-full sm:max-w-lg max-h-[92vh] sm:max-h-[88vh] flex flex-col
                    bg-raised border border-line rounded-t-2xl sm:rounded-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={t('track.finishTitle')}
            >
                <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
                    <div className="min-w-0">
                        <h2 className="text-lg font-display text-ink">{t('track.finishTitle')}</h2>
                        <p className="text-sm text-ink-muted mt-0.5 truncate">
                            {routine?.name} · {hechos.length}/{exercises.length} {t('track.exercisesShort')}
                            {' · '}{totalSeries} {totalSeries === 1 ? t('track.set') : t('track.sets')}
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
                    {hechos.length > 0 && (
                        <ul className="space-y-2">
                            {hechos.map(({ e, i, fila }) => (
                                <li key={i}>
                                    <button
                                        type="button"
                                        onClick={() => onRegistrar(i)}
                                        className="w-full flex items-center gap-3 p-3 rounded-xl bg-sunken border border-success
                                            text-left hover:border-accent transition"
                                    >
                                        <ExerciseFrame slug={fila.slug} size={36} />
                                        <div className="min-w-0 flex-1">
                                            <div className="font-medium text-ink truncate">{e.name}</div>
                                            <div className="text-xs text-ink-muted mt-0.5 tabular-nums truncate">
                                                {/* Sin peso ni reps no hay resumen: solo el x/y, sin un punto suelto. */}
                                                {resumenSeries(fila) ? `${resumenSeries(fila)} · ` : ''}{seriesHechas(fila)}/{fila.plannedSets}
                                            </div>
                                        </div>
                                        <Pencil size={16} className="shrink-0 text-ink-faint" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    {pendientes.length > 0 && (
                        <div>
                            <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint mb-2">
                                {t('track.pending')}
                            </div>
                            <ul className="space-y-2">
                                {pendientes.map(({ e, i }) => (
                                    <li key={i}>
                                        <button
                                            type="button"
                                            onClick={() => onRegistrar(i)}
                                            className="w-full flex items-center gap-3 p-3 rounded-xl border border-dashed border-line
                                                text-left hover:border-accent transition"
                                        >
                                            <CircleDashed size={20} className="shrink-0 text-ink-faint" />
                                            <div className="min-w-0 flex-1">
                                                <div className="font-medium text-ink-muted truncate">{e.name}</div>
                                                <div className="text-xs text-ink-faint mt-0.5">{t('track.notLogged')}</div>
                                            </div>
                                            <span className="flex items-center gap-1 text-sm font-semibold text-accent shrink-0">
                                                {t('track.logNow')} <ChevronRight size={16} />
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Nota libre: es lo que explica un bajon cuando mirás el
                        historial semanas despues. */}
                    <div>
                        <label htmlFor="notas" className="block text-xs font-medium mb-1.5 text-ink-muted">
                            {t('track.notes')}
                        </label>
                        <textarea
                            id="notas"
                            value={notas}
                            onChange={(e) => cambiarNotas(e.target.value)}
                            rows={2}
                            maxLength={1000}
                            placeholder={t('track.notesHint')}
                            className="w-full px-3 py-2 rounded-lg bg-sunken border border-line text-ink
                                placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent
                                focus:border-accent transition resize-none"
                        />
                    </div>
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
