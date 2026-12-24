import React, { useMemo, useState } from 'react'
import { ChevronDown, Medal } from 'lucide-react'
import { ProgressChart } from '../../component/ProgressChart'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { formatWeight } from '../../services/format'
import { fechaLocal } from '../../services/localDate'
import { mejoraDeRecord, ordenarRecords } from './progreso'

const DESTACADOS = 3

/* Los records mas nuevos arriba. Tocar uno muestra su progresion. */
export const Records = ({ records, sesiones }) => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const [todos, setTodos] = useState(false)
    const [abierto, setAbierto] = useState(null)
    // Ejercicio -> su historial: cada uno se pide una sola vez.
    const [historiales, setHistoriales] = useState({})

    const orden = useMemo(
        () => ordenarRecords(records).map(r => ({ ...r, mejora: mejoraDeRecord(r, sesiones) })), [records, sesiones])
    const peso = (n, u) => formatWeight(String(n).replace('.', lang === 'es' ? ',' : '.'), u)

    // El año solo si no es este: "24 dic", "3 mar 2025".
    const fecha = (iso) => {
        const corta = new Date(`${iso}T12:00:00`).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'short' })
        return iso.slice(0, 4) === fechaLocal().slice(0, 4) ? corta : `${corta} ${iso.slice(0, 4)}`
    }

    const abrir = async (nombre) => {
        if (abierto === nombre) { setAbierto(null); return }
        setAbierto(nombre)
        if (historiales[nombre]) return
        try {
            const r = await authFetch(`${BASE_URL}/session/getExerciseHistory?name=${encodeURIComponent(nombre)}`)
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            const datos = await r.json()
            setHistoriales(h => ({ ...h, [nombre]: datos }))
        } catch (err) {
            console.error('Error cargando la progresion:', err)
            setAbierto(actual => (actual === nombre ? null : actual))
        }
    }

    return (
        <section className="mt-8">
            <h2 className="font-display text-lg mb-3">{t('track.records')}</h2>
            <ul className="grid sm:grid-cols-3 gap-3 items-start">
                {(todos ? orden : orden.slice(0, DESTACADOS)).map(r => (
                    <li key={r.name} className={`bg-raised border rounded-2xl overflow-hidden transition
                        ${abierto === r.name ? 'border-accent' : 'border-line hover:border-accent'}`}>
                        <button type="button" onClick={() => abrir(r.name)} aria-expanded={abierto === r.name}
                            className="w-full flex items-center gap-3 p-4 text-left">
                            <span className="w-10 h-10 shrink-0 grid place-items-center rounded-full bg-accent-soft text-accent">
                                <Medal size={20} />
                            </span>
                            <span className="flex-1 min-w-0">
                                <span className="block text-sm text-ink-muted break-words">{r.name}</span>
                                <span className="flex flex-wrap items-baseline gap-x-2">
                                    <span className="font-display text-2xl">{peso(r.weight, r.unit)}</span>
                                    {r.mejora && <span className="text-sm font-semibold text-success">+{peso(r.mejora, r.unit)}</span>}
                                </span>
                                {r.localDate && (
                                    <span className="block text-xs text-ink-muted">
                                        {fecha(r.localDate)}
                                    </span>
                                )}
                            </span>
                            <ChevronDown size={18} className={`shrink-0 text-ink-faint transition ${abierto === r.name ? 'rotate-180' : ''}`} />
                        </button>
                        {abierto === r.name && (
                            <div className="px-4 pb-4">
                                {historiales[r.name]
                                    ? <ProgressChart datos={historiales[r.name]} />
                                    : <div role="status" className="h-32 rounded-xl bg-sunken animate-pulse"><span className="sr-only">{t('auth.loading')}</span></div>}
                            </div>
                        )}
                    </li>
                ))}
            </ul>
            {orden.length > DESTACADOS && (
                <button type="button" onClick={() => setTodos(v => !v)} aria-expanded={todos} className="btn btn-secondary mt-3 w-full sm:w-auto">
                    {todos ? t('prog.showLess') : t('prog.allRecords', { n: orden.length })}
                </button>
            )}
        </section>
    )
}
