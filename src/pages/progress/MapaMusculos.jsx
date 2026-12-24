import React, { useMemo, useState } from 'react'
import { BodyMap } from '../../component/BodyMap'
import { REGIONES } from '../../component/bodyRegions'
import { useAbrirFicha } from '../../component/ficha/useAbrirFicha'
import { useLang } from '../../context/language'
import { sumarDias } from '../../services/localDate'
import { musculosDe, nivelSemanal, PRINCIPALES } from '../../services/musculos'
import { semanaDe } from '../home/inicio'

/* El cuerpo pintado segun las series de la semana. Tocar una zona la detalla. */
export const MapaMusculos = ({ sesiones, hoy }) => {
    const { t } = useLang()
    const abrirFicha = useAbrirFicha()
    const [pasada, setPasada] = useState(false)
    const [elegida, setElegida] = useState(null)

    const { zonas, sinMusculo } = useMemo(
        () => musculosDe(sesiones, semanaDe(pasada ? sumarDias(hoy, -7) : hoy)), [sesiones, hoy, pasada])

    const niveles = Object.fromEntries(zonas.map(z => [z.id, nivelSemanal(z.series)]))
    const faltan = PRINCIPALES.filter(id => !niveles[id])
    const detalle = zonas.find(z => z.id === elegida)
    const series = (n) => t('musc.sets', { n })

    const ficha = (id, n) => (
        <li key={id}>
            <button type="button" onClick={() => setElegida(elegida === id ? null : id)} aria-pressed={elegida === id}
                className={`rounded-full border px-3 py-1.5 text-sm transition
                    ${elegida === id ? 'border-accent bg-accent-soft text-ink' : 'border-line hover:border-accent'}
                    ${n ? 'text-ink' : 'text-ink-muted'}`}>
                {t(REGIONES[id].key)}
                {n > 0 && <span className="ml-1.5 font-semibold tabular-nums">{n}</span>}
            </button>
        </li>
    )

    return (
        <section className="mt-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <h2 className="font-display text-lg text-ink">{t('musc.title')}</h2>
                <div role="group" aria-label={t('musc.which')} className="flex p-0.5 rounded-lg bg-sunken border border-line text-sm">
                    {[false, true].map(v => (
                        <button key={String(v)} type="button" aria-pressed={pasada === v} onClick={() => setPasada(v)}
                            className={`px-3 py-1.5 rounded-md font-medium transition
                                ${pasada === v ? 'bg-accent text-on-accent' : 'text-ink-muted hover:text-ink'}`}>
                            {t(v ? 'musc.lastWeek' : 'musc.thisWeek')}
                        </button>
                    ))}
                </div>
            </div>

            <div className="bg-raised border border-line rounded-xl p-4 sm:p-5 grid sm:grid-cols-2 gap-5 sm:gap-8">
                <div>
                    <BodyMap seleccion={elegida} onElegir={setElegida} niveles={niveles}
                        describir={(id) => series(zonas.find(z => z.id === id)?.series || 0)} />
                    <div aria-hidden="true" className="flex items-center justify-center gap-2 mt-3 text-xs text-ink-muted">
                        <span>{t('track.less')}</span>
                        <span className="h-3 w-3 rounded-sm bg-accent/35" />
                        <span className="h-3 w-3 rounded-sm bg-accent/65" />
                        <span className="h-3 w-3 rounded-sm bg-accent" />
                        <span>{t('track.more')}</span>
                    </div>
                </div>

                <div className="flex flex-col gap-5 min-w-0">
                    <div aria-live="polite">
                        {elegida ? (
                            <>
                                <h3 className="font-display text-xl">{t(REGIONES[elegida].key)}</h3>
                                {detalle ? (
                                    <>
                                        <p className="text-sm text-ink-muted">{series(detalle.series)}</p>
                                        <ul className="mt-2 space-y-1">
                                            {detalle.ejercicios.map(e => (
                                                <li key={e.name} className="flex justify-between gap-3 text-sm">
                                                    <button type="button" onClick={() => abrirFicha(e.name)} title={t('ficha.open')}
                                                        className="min-w-0 break-words text-left underline decoration-line-strong underline-offset-4 hover:text-accent transition">{e.name}</button>
                                                    <span className="shrink-0 text-ink-muted tabular-nums">{series(e.series)}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </>
                                ) : <p className="text-sm text-ink-muted">{t(pasada ? 'musc.noneLast' : 'musc.none')}</p>}
                            </>
                        ) : (
                            <p className="text-sm text-ink-muted">
                                {zonas.length ? t('musc.hint') : t(pasada ? 'musc.emptyLast' : 'musc.empty')}
                            </p>
                        )}
                    </div>

                    {zonas.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold mb-2">{t('musc.worked')}</h3>
                            <ul className="flex flex-wrap gap-2">{zonas.map(z => ficha(z.id, z.series))}</ul>
                        </div>
                    )}
                    {zonas.length > 0 && faltan.length > 0 && (
                        <div>
                            <h3 className="text-sm font-semibold mb-2">{t('musc.missing')}</h3>
                            <ul className="flex flex-wrap gap-2">{faltan.map(id => ficha(id, 0))}</ul>
                        </div>
                    )}
                    {sinMusculo > 0 && (
                        <p className="text-xs text-ink-muted">{t(sinMusculo === 1 ? 'musc.unknownOne' : 'musc.unknown', { n: sinMusculo })}</p>
                    )}
                </div>
            </div>
        </section>
    )
}
