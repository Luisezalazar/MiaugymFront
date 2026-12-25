import React, { useEffect, useState } from 'react'
import { Check, ChevronUp, Pause, Play, Timer, X } from 'lucide-react'
import { useLang } from '../../../context/language'
import { OPCIONES_DESCANSO, mmss } from './useDescanso'

/*
  Descanso, en una barra finita sobre las pestañas. Antes era una tarjeta
  pegada arriba que ocupaba un cuarto de la pantalla y tapaba los ejercicios.

  Tocar el tiempo abre las opciones; el resto del tiempo no estan a la vista.
*/
export const BarraDescanso = ({ descanso }) => {
    const { t } = useLang()
    const [abierta, setAbierta] = useState(false)
    const { elegido, estado, auto, reloj, avance } = descanso
    const enCurso = estado === 'corriendo' || estado === 'pausado'
    const listo = estado === 'listo'

    // Lo que esta fijo abajo (el aviso de "sin subir") y el final de la
    // pagina se corren para no quedar tapados.
    useEffect(() => {
        const raiz = document.documentElement
        raiz.style.setProperty('--barra-descanso', '4.25rem')
        return () => raiz.style.removeProperty('--barra-descanso')
    }, [])

    const elegir = (seg) => { descanso.elegir(seg); setAbierta(false) }

    return (
        // El fondo que se desvanece tapa lo que asomaba entre la barra y las pestañas.
        <div className="fixed inset-x-0 z-30 pt-3 pb-2 lg:pb-4 pointer-events-none
            bottom-[calc(4rem+env(safe-area-inset-bottom))] lg:bottom-0 bg-linear-to-t from-surface from-60% to-transparent">
            <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <section aria-label={t('train.rest')}
                className={`relative pointer-events-auto rounded-2xl border shadow-lg overflow-hidden transition-colors
                    ${listo ? 'bg-success border-success' : 'bg-raised border-line-strong'}`}>

                {abierta && (
                    <div id="descanso-opciones" className="p-4 border-b border-line">
                        <div className="text-sm font-semibold mb-2.5">{t('train.restPick')}</div>
                        <div role="radiogroup" aria-label={t('train.restPick')} className="flex flex-wrap gap-2">
                            {OPCIONES_DESCANSO.map(seg => (
                                <button key={seg} type="button" role="radio" aria-checked={elegido === seg}
                                    onClick={() => elegir(seg)}
                                    className={`px-3.5 py-2 rounded-full text-sm font-semibold tabular-nums border transition
                                        ${elegido === seg
                                            ? 'bg-accent border-accent text-on-accent'
                                            : 'border-line text-ink-muted hover:text-ink hover:border-line-strong'}`}>
                                    {seg === 0 ? t('train.restNone') : mmss(seg)}
                                </button>
                            ))}
                        </div>
                        {elegido > 0 ? (
                            <label className="flex items-center gap-2.5 mt-3.5 text-sm text-ink-muted cursor-pointer">
                                <input type="checkbox" checked={auto} onChange={descanso.cambiarAuto} className="size-4 accent-current text-accent" />
                                {t('train.autoRest')}
                            </label>
                        ) : (
                            <p className="text-xs text-ink-muted mt-3">{t('train.restHint')}</p>
                        )}
                    </div>
                )}

                <div className="h-14 pl-4 pr-2 flex items-center gap-2">
                    {listo ? (
                        <button type="button" role="status" onClick={descanso.parar}
                            className="flex-1 h-full flex items-center gap-2.5 text-left font-semibold text-raised">
                            <Check size={20} strokeWidth={3} className="shrink-0" />
                            <span className="min-w-0 truncate">{t('train.restDoneTitle')} {t('train.restDoneText')}</span>
                        </button>
                    ) : (
                        <>
                            <button type="button" onClick={() => setAbierta(v => !v)}
                                aria-expanded={abierta} aria-controls="descanso-opciones"
                                aria-label={`${t('train.rest')}: ${elegido > 0 ? reloj : t('train.restNone')}`} title={t('train.restPick')}
                                className="flex-1 min-w-0 h-full flex items-center gap-2.5 text-left">
                                <Timer size={20} className={`shrink-0 ${enCurso ? 'text-accent' : 'text-ink-muted'}`} />
                                {elegido > 0 ? (
                                    <>
                                        <span translate="no" className={`font-mono font-bold tabular-nums leading-none
                                            ${enCurso ? 'text-2xl text-accent' : 'text-xl text-ink'}`}>{reloj}</span>
                                        {!enCurso && <span className="text-sm text-ink-muted truncate">{t('train.rest')}</span>}
                                    </>
                                ) : (
                                    <span className="text-sm font-medium text-ink-muted truncate">{t('train.restNone')}</span>
                                )}
                                {!enCurso && <ChevronUp size={16} className={`shrink-0 text-ink-faint transition-transform ${abierta ? 'rotate-180' : ''}`} />}
                            </button>

                            {enCurso && (
                                <button type="button" onClick={() => descanso.sumar(15)} aria-label={t('train.addRest')}
                                    className="h-10 px-3 rounded-xl text-sm font-semibold tabular-nums text-ink-muted hover:text-ink hover:bg-sunken transition">
                                    +15 s
                                </button>
                            )}
                            {elegido > 0 && (
                                <button type="button" onClick={descanso.alternar}
                                    aria-label={t(estado === 'corriendo' ? 'train.pauseTimer' : estado === 'pausado' ? 'train.resumeTimer' : 'train.startTimer')}
                                    className="size-10 shrink-0 grid place-items-center rounded-xl text-ink bg-sunken hover:text-accent transition">
                                    {estado === 'corriendo' ? <Pause size={18} /> : <Play size={18} />}
                                </button>
                            )}
                            {enCurso && (
                                <button type="button" onClick={descanso.parar} aria-label={t('train.skipRest')} title={t('train.skipRest')}
                                    className="size-10 shrink-0 grid place-items-center rounded-xl text-ink-muted hover:text-ink hover:bg-sunken transition">
                                    <X size={18} />
                                </button>
                            )}
                        </>
                    )}
                </div>

                {/* Se vacia: el descanso que queda se lee sin mirar numeros */}
                {enCurso && (
                    <div className="absolute bottom-0 inset-x-0 h-[3px] bg-sunken" aria-hidden="true">
                        <div className="h-full bg-accent transition-all duration-300 ease-linear" style={{ width: `${avance}%` }} />
                    </div>
                )}
            </section>
            </div>
        </div>
    )
}
