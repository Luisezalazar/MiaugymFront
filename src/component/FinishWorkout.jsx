import React, { useEffect, useState } from 'react'
import { Check, Loader2, X } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'
import { BASE_URL } from '../services/apiConfig'
import { fechaLocal } from '../services/localDate'
import { encolar } from '../services/outbox'
import { EjercicioSeries } from './workout/SetsEditor'
import { aRegistro } from './workout/setsModel'

/*
  Cierre del entrenamiento, con el peso de cada serie.

  Cada serie arranca con el peso del plan, asi que en el caso comun no hay
  nada que tocar: se confirma y listo. Solo se corrige la serie donde
  cambiaste el peso.

  El formulario de cada ejercicio es EjercicioSeries, compartido con la
  pantalla de editar un entrenamiento.
*/

/*
  Cuantas series se marcan como hechas al abrir.

  Si usaste el contador durante el entrenamiento, eso manda: es lo que hiciste
  de verdad. Si no lo tocaste (contador en 0), se marcan todas las planeadas,
  que es lo que normalmente pasa.
*/
const seriesIniciales = (plan, contador) => {
    const hechas = contador > 0 ? contador : plan
    const total = Math.max(plan, contador, 1)
    return { hechas, total }
}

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
        setFilas(exercises.map((e, i) => {
            const plan = parseInt(e.series) || 0
            const peso = String(e.weight ?? '').trim()
            const { hechas, total } = seriesIniciales(plan, count[i] || 0)
            return {
                name: e.name,
                exerciseId: e.exerciseId ?? null,
                slug: e.exercise?.slug ?? null,
                pesoPlan: peso,
                plannedSets: plan,
                repetitions: String(e.repetitions ?? ''),
                hecho: Boolean(completed[i]),
                series: Array.from({ length: total }, (_, s) => ({
                    peso,
                    hecha: s < hechas,
                    editada: false,
                })),
            }
        }))
    }, [open, exercises, count, completed])

    const actualizarFila = (i, fila) =>
        setFilas(prev => prev.map((f, fi) => (fi === i ? fila : f)))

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
            logs: filas.map(aRegistro),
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

    const seriesHechas = filas.reduce((n, f) => n + f.series.filter(s => s.hecha).length, 0)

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
                    {t('track.setsHint')}
                </p>

                <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
                    {filas.map((f, i) => (
                        <EjercicioSeries
                            key={i}
                            fila={f}
                            resaltado={f.hecho}
                            onChange={(fila) => actualizarFila(i, fila)}
                        />
                    ))}
                </div>

                {/* Nota libre: es lo que explica un bajon cuando mirás el
                    historial semanas despues. */}
                <div className="px-5 pb-4 pt-1">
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
