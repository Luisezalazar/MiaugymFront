import React from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Equal, Minus, Plus, Repeat2 } from 'lucide-react'
import { Indice } from '../../component/aprender/Indice'
import { useLang } from '../../context/language'
import { NUTRICION } from '../../contenido/nutricion'

const ICONOS = { deficit: Minus, recomp: Repeat2, surplus: Plus, maintenance: Equal }

export const Aprender = () => {
    const { t, lang } = useLang()
    const { metas, lecciones, nota } = NUTRICION[lang === 'es' ? 'es' : 'en']
    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight">{t('learn.foodTitle')}</h1>
            <p className="text-ink-muted mt-1">{t('learn.foodText')}</p>

            <h2 className="font-display text-2xl mt-7 mb-3">{t('learn.goals')}</h2>
            <div className="grid sm:grid-cols-2 gap-3">
                {metas.map(m => {
                    const Icono = ICONOS[m.id]
                    return (
                        <Link key={m.id} to={`/nutrition/learn/${m.id}`} className="flex items-center gap-4 p-4 sm:p-5 rounded-2xl bg-accent-soft transition hover:ring-2 hover:ring-accent">
                            <span className="shrink-0 w-11 h-11 grid place-items-center rounded-full bg-accent text-on-accent"><Icono size={21} strokeWidth={2.5} /></span>
                            <span className="flex-1 min-w-0">
                                <span className="block font-display text-xl leading-tight">{m.titulo}</span>
                                <span className="block text-sm text-ink-muted mt-0.5">{m.bajada}</span>
                            </span>
                            <ChevronRight size={18} className="shrink-0 text-accent" />
                        </Link>
                    )
                })}
            </div>

            <h2 className="font-display text-2xl mt-8 mb-3">{t('learn.fromZero')}</h2>
            <Indice lecciones={lecciones} base="/nutrition/learn" prefijo="nutricion" />
            <p className="mt-8 pt-4 border-t border-line text-sm text-ink-muted">{nota}</p>
        </div>
    )
}
