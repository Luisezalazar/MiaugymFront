import React from 'react'
import { X } from 'lucide-react'
import { BodyMap } from '../../../component/BodyMap'
import { REGIONES } from '../../../component/bodyRegions'
import { useLang } from '../../../context/language'
import { ATAJOS, atajoDe } from '../../../services/armarRutina'

export const PasoMusculos = ({ zonas, onZonas, nombre, onNombre }) => {
    const { t } = useLang()
    const alternar = (id) => onZonas(zonas.includes(id) ? zonas.filter(z => z !== id) : [...zonas, id])
    const atajo = atajoDe(zonas)

    return (
        <div className="grid md:grid-cols-2 gap-6 md:gap-10 items-start">
            <div>
                <div role="group" aria-label={t('crear.shortcuts')} className="flex flex-wrap gap-2 mb-5">
                    {Object.keys(ATAJOS).map(k => (
                        <button key={k} type="button" aria-pressed={atajo === k} onClick={() => onZonas(atajo === k ? [] : ATAJOS[k])}
                            className={`rounded-full border px-3.5 py-2 text-sm font-medium transition
                                ${atajo === k ? 'bg-accent border-accent text-on-accent' : 'bg-raised border-line-strong hover:border-accent'}`}>
                            {t(`crear.kit.${k}`)}
                        </button>
                    ))}
                </div>
                <BodyMap seleccion={zonas} onElegir={alternar} />
            </div>

            <div className="space-y-6">
                <div aria-live="polite">
                    <h2 className="text-sm font-semibold mb-2">{t('crear.chosen')}</h2>
                    {zonas.length ? (
                        <ul className="flex flex-wrap gap-2">
                            {zonas.map(id => (
                                <li key={id}>
                                    <button type="button" onClick={() => alternar(id)} aria-label={t('crear.remove', { m: t(REGIONES[id].key) })}
                                        className="flex items-center gap-1.5 rounded-full border border-accent bg-accent-soft pl-3 pr-2 py-1.5 text-sm">
                                        {t(REGIONES[id].key)} <X size={14} className="text-ink-muted" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ) : <p className="text-sm text-ink-muted">{t('crear.noneChosen')}</p>}
                </div>

                <div>
                    <label htmlFor="nombre-rutina" className="block text-sm font-semibold mb-2">{t('form.routineName')}</label>
                    <input id="nombre-rutina" type="text" value={nombre} onChange={(e) => onNombre(e.target.value)}
                        maxLength={80} autoComplete="off" className="campo campo-lg w-full" placeholder={t('crear.namePlaceholder')} />
                </div>
            </div>
        </div>
    )
}
