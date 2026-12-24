import React from 'react'
import { ArrowDown, ArrowUp, Flame } from 'lucide-react'
import { useLang } from '../../context/language'
import { compararSemanas } from './progreso'

/* Lo primero que se ve: la racha. Es lo unico naranja de la app. */
export const Racha = ({ stats }) => {
    const { t } = useLang()
    const { rachaActual: actual, rachaMaxima: maxima } = stats
    const viva = actual > 0

    return (
        <section className={`relative overflow-hidden rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-6
            ${viva ? 'bg-streak-soft' : 'bg-raised border border-line'}`}>
            <Flame aria-hidden="true" strokeWidth={1.2} fill="currentColor"
                className={`absolute -right-6 -bottom-8 w-48 h-48 sm:w-60 sm:h-60 opacity-15 ${viva ? 'text-streak' : 'text-ink-faint'}`} />

            <div className="relative">
                {viva ? (
                    <>
                        <h2 className="flex items-end gap-3">
                            <span className="font-display text-7xl sm:text-8xl leading-[0.85] text-streak tabular-nums">{actual}</span>
                            <span className="font-display text-xl sm:text-2xl leading-tight">{t('prog.streakDays', { n: actual })}</span>
                        </h2>
                        <p className="mt-4">
                            {stats.entrenoHoy ? t('prog.trainedToday')
                                : stats.hoyDescanso ? t('prog.restToday')
                                    : t('prog.trainToday', { n: actual + 1 })}
                        </p>
                    </>
                ) : (
                    <>
                        <h2 className="font-display text-3xl leading-tight">{t('prog.noStreak')}</h2>
                        <p className="mt-2 text-ink-muted">{t('prog.noStreakText')}</p>
                    </>
                )}
            </div>

            <div className="relative max-w-xs">
                {viva && (
                    <div className="h-2 rounded-full bg-streak/20 overflow-hidden mb-2" aria-hidden="true">
                        <div className="h-full rounded-full bg-streak" style={{ width: `${Math.min(100, (actual / maxima) * 100)}%` }} />
                    </div>
                )}
                <p className="text-sm font-medium">
                    {viva && actual >= maxima ? t('prog.isBest') : t('prog.best', { n: maxima })}
                </p>
            </div>
        </section>
    )
}

export const Semana = ({ sesiones, hoy, porSemana }) => {
    const { t, lang } = useLang()
    const { esta, pasada } = compararSemanas(sesiones, hoy)
    const n = (v) => v.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')

    const filas = [
        { clave: 'dias', texto: t('prog.workouts'), valor: porSemana ? t('prog.of', { a: esta.dias, b: porSemana }) : n(esta.dias) },
        { clave: 'series', texto: t('prog.sets'), valor: n(esta.series) },
        { clave: 'volumen', texto: t('track.volume'), valor: `${n(esta.volumen)} kg` },
    ]

    return (
        <section className="rounded-3xl bg-raised border border-line p-5 sm:p-6">
            <h2 className="font-display text-lg">{t('home.thisWeek')}</h2>
            <dl className="mt-1 divide-y divide-line">
                {filas.map(({ clave, texto, valor }) => {
                    const cambio = esta[clave] - pasada[clave]
                    return (
                        <div key={clave} className="flex items-center justify-between gap-3 py-3">
                            <dt className="text-sm text-ink-muted">{texto}</dt>
                            <dd className="text-right">
                                <span className="font-display text-2xl tabular-nums">{valor}</span>
                                {/* Bajar no se pinta de rojo: puede ser una semana de descarga. */}
                                <span className={`flex items-center justify-end gap-1 text-xs font-medium tabular-nums
                                    ${cambio > 0 ? 'text-success' : 'text-ink-muted'}`}>
                                    {cambio === 0 ? t('prog.same') : (
                                        <>
                                            {cambio > 0 ? <ArrowUp size={13} aria-hidden="true" /> : <ArrowDown size={13} aria-hidden="true" />}
                                            {t(cambio > 0 ? 'prog.moreThan' : 'prog.lessThan', { n: n(Math.abs(cambio)) })}
                                        </>
                                    )}
                                </span>
                            </dd>
                        </div>
                    )
                })}
            </dl>
            <p className="text-xs text-ink-muted">{t('prog.compareHint')}</p>
        </section>
    )
}
