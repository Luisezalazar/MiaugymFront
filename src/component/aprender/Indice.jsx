import React from 'react'
import { Link } from 'react-router-dom'
import { Check, ChevronRight } from 'lucide-react'
import { useLang } from '../../context/language'
import { useLeidas } from './leidas'

/*
  Las lecciones en orden, con las leidas marcadas y la que sigue resaltada.
  Con `etapas` ({ id: titulo }) se agrupan por el campo `etapa` de cada una.
*/
export const Indice = ({ lecciones, etapas, base, prefijo }) => {
    const { t } = useLang()
    const { leidas } = useLeidas()
    const leida = (l) => leidas.includes(`${prefijo}:${l.id}`)
    const hechas = lecciones.filter(leida).length
    const sigue = lecciones.find(l => !leida(l))

    const fila = (l) => {
        const lista = leida(l)
        return (
            <li key={l.id}>
                <Link to={`${base}/${l.id}`} className={`h-full flex items-center gap-3 p-3.5 rounded-2xl border bg-raised transition hover:border-accent
                    ${l === sigue ? 'border-accent' : 'border-line'}`}>
                    <span className={`shrink-0 w-9 h-9 grid place-items-center rounded-full font-display
                        ${lista ? 'bg-accent text-on-accent' : l === sigue ? 'bg-accent-soft text-accent' : 'bg-sunken text-ink-muted'}`}>
                        {lista ? <Check size={18} strokeWidth={3} aria-label={t('learn.read')} /> : lecciones.indexOf(l) + 1}
                    </span>
                    <span className="flex-1 min-w-0">
                        <span className="block font-semibold leading-snug">{l.titulo}</span>
                        <span className="block text-sm text-ink-muted">{l.bajada}</span>
                    </span>
                    <ChevronRight size={18} className="shrink-0 text-ink-faint" />
                </Link>
            </li>
        )
    }

    return (
        <>
            {hechas > 0 && (
                <div className="flex items-center gap-3 mb-4">
                    <div className="flex-1 h-2 rounded-full bg-line overflow-hidden" aria-hidden="true">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${(hechas / lecciones.length) * 100}%` }} />
                    </div>
                    <span className="text-sm text-ink-muted tabular-nums">{t('learn.progress', { a: hechas, b: lecciones.length })}</span>
                </div>
            )}
            {etapas ? Object.entries(etapas).map(([id, titulo]) => (
                <section key={id} className="mb-6">
                    <h2 className="font-display text-2xl mb-3">{titulo}</h2>
                    <ol className="grid sm:grid-cols-2 gap-2">{lecciones.filter(l => l.etapa === id).map(fila)}</ol>
                </section>
            )) : <ol className="grid sm:grid-cols-2 gap-2">{lecciones.map(fila)}</ol>}
        </>
    )
}
