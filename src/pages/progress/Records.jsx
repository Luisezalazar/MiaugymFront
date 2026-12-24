import React, { useMemo, useState } from 'react'
import { ChevronRight, Medal } from 'lucide-react'
import { fechaCorta } from '../../component/ficha/ficha'
import { useAbrirFicha } from '../../component/ficha/useAbrirFicha'
import { useLang } from '../../context/language'
import { formatWeight } from '../../services/format'
import { mejoraDeRecord, ordenarRecords } from './progreso'

const DESTACADOS = 3

/* Los records mas nuevos arriba. Tocar uno abre la ficha del ejercicio. */
export const Records = ({ records, sesiones }) => {
    const { t, lang } = useLang()
    const abrirFicha = useAbrirFicha()
    const [todos, setTodos] = useState(false)

    const orden = useMemo(
        () => ordenarRecords(records).map(r => ({ ...r, mejora: mejoraDeRecord(r, sesiones) })), [records, sesiones])
    const peso = (n, u) => formatWeight(String(n).replace('.', lang === 'es' ? ',' : '.'), u)

    return (
        <section className="mt-8">
            <h2 className="font-display text-lg mb-3">{t('track.records')}</h2>
            <ul className="grid sm:grid-cols-3 gap-3">
                {(todos ? orden : orden.slice(0, DESTACADOS)).map(r => (
                    <li key={r.name}>
                        <button type="button" onClick={() => abrirFicha(r.name)} title={t('ficha.open')}
                            className="w-full h-full flex items-center gap-3 p-4 text-left bg-raised border border-line hover:border-accent rounded-2xl transition">
                            <span className="w-10 h-10 shrink-0 grid place-items-center rounded-full bg-accent-soft text-accent">
                                <Medal size={20} />
                            </span>
                            <span className="flex-1 min-w-0">
                                <span className="block text-sm text-ink-muted break-words">{r.name}</span>
                                <span className="flex flex-wrap items-baseline gap-x-2">
                                    <span className="font-display text-2xl">{peso(r.weight, r.unit)}</span>
                                    {r.mejora && <span className="text-sm font-semibold text-success">+{peso(r.mejora, r.unit)}</span>}
                                </span>
                                {r.localDate && <span className="block text-xs text-ink-muted">{fechaCorta(r.localDate, lang)}</span>}
                            </span>
                            <ChevronRight size={18} className="shrink-0 text-ink-faint" />
                        </button>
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
