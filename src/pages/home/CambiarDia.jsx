import React, { useEffect, useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { destinosDe, diasCambiables } from './diasEntreno'

/*
  Pasar un dia de entreno a otro, o dejarlo libre. Vale solo para esa fecha:
  ni las rutinas ni los dias fijos cambian.
*/

const LIBRE = 'libre'

const Opcion = ({ elegida, onElegir, children }) => (
    <button type="button" role="radio" aria-checked={elegida} onClick={onElegir}
        className={`px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition
            ${elegida ? 'bg-accent border-accent text-on-accent' : 'border-line-strong text-ink hover:bg-sunken'}`}>
        {children}
    </button>
)

export const CambiarDia = ({ diaInicial, hoy, fijos, cambios, entrenados, onCerrar, onGuardado }) => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const actualDe = (d) => cambios.find(c => c.date === d)
    const eleccionDe = (d) => {
        const c = actualDe(d)
        return c ? c.movedTo ?? LIBRE : null
    }

    const [dia, setDia] = useState(diaInicial)
    const [destino, setDestino] = useState(() => eleccionDe(diaInicial))
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        const alTeclear = (e) => { if (e.key === 'Escape') onCerrar() }
        document.addEventListener('keydown', alTeclear)
        return () => document.removeEventListener('keydown', alTeclear)
    }, [onCerrar])

    const plan = { hoy, fijos, cambios, entrenados }
    const dias = diasCambiables(plan)
    // Uno viejo que se abre para corregirlo puede haber quedado fuera del rango.
    if (dia && !dias.includes(dia)) dias.unshift(dia)
    const destinos = dia ? destinosDe({ ...plan, dia }) : []
    if (destino && destino !== LIBRE && !destinos.includes(destino)) destinos.unshift(destino)

    const escribir = (iso, opciones) => new Date(`${iso}T12:00:00`)
        .toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', opciones)
    // Con el mes solo si es otro: "sáb 2" a fin de diciembre no se entiende.
    const corto = (iso) => (iso === hoy ? t('day.today') : escribir(iso, {
        weekday: 'short', day: 'numeric', ...(iso.slice(0, 7) !== hoy.slice(0, 7) && { month: 'short' }),
    }))
    // En ingles, sin el mes queda "23 Wednesday".
    const largo = (iso) => escribir(iso, { weekday: 'long', day: 'numeric', ...(lang !== 'es' && { month: 'short' }) })

    const explicacion = !destino ? ''
        : destino === LIBRE ? t('day.explainFree', { d: largo(dia) })
            : entrenados.has(destino) ? t('day.explainDone', { d: largo(dia), a: largo(destino) })
                : t('day.explainMove', { d: largo(dia), a: largo(destino) })

    const mandar = async (pedir) => {
        setGuardando(true)
        setError('')
        try {
            const r = await pedir()
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            await onGuardado()
        } catch (e) {
            console.error('Error cambiando el dia:', e)
            setError(t('day.error'))
            setGuardando(false)
        }
    }
    const guardar = () => mandar(() => authFetch(`${BASE_URL}/session/dayChange`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: dia, movedTo: destino === LIBRE ? null : destino }),
    }))
    const quitar = () => mandar(() => authFetch(`${BASE_URL}/session/dayChange/${dia}`, { method: 'DELETE' }))

    const sinCambios = !destino || destino === eleccionDe(dia)

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 sm:p-4" onClick={onCerrar}>
            <div role="dialog" aria-modal="true" aria-labelledby="cambiar-dia-titulo"
                className="w-full sm:max-w-md max-h-[90vh] flex flex-col bg-raised border border-line rounded-t-2xl sm:rounded-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}>
                <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-1">
                    <div>
                        <h2 id="cambiar-dia-titulo" className="font-display text-xl text-ink">{t('day.title')}</h2>
                        <p className="text-sm text-ink-muted mt-0.5">{t('day.onlyThis')}</p>
                    </div>
                    <button type="button" onClick={onCerrar} aria-label={t('catalog.close')}
                        className="p-2 -mr-2 rounded-md text-ink-muted hover:text-ink hover:bg-sunken transition">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-5 py-3 space-y-5">
                    <div>
                        <h3 id="cambiar-dia-cual" className="font-semibold text-ink mb-2">{t('day.which')}</h3>
                        {dias.length > 0 ? (
                            <div role="radiogroup" aria-labelledby="cambiar-dia-cual" className="flex flex-wrap gap-2">
                                {dias.map(d => (
                                    <Opcion key={d} elegida={d === dia} onElegir={() => { setDia(d); setDestino(eleccionDe(d)) }}>
                                        {corto(d)}
                                    </Opcion>
                                ))}
                            </div>
                        ) : <p className="text-sm text-ink-muted">{t('day.none')}</p>}
                    </div>

                    {dia && (
                        <div>
                            <h3 id="cambiar-dia-destino" className="font-semibold text-ink mb-2">{t('day.when')}</h3>
                            <div role="radiogroup" aria-labelledby="cambiar-dia-destino" className="flex flex-wrap gap-2">
                                {destinos.map(d => (
                                    <Opcion key={d} elegida={d === destino} onElegir={() => setDestino(d)}>{corto(d)}</Opcion>
                                ))}
                                <Opcion elegida={destino === LIBRE} onElegir={() => setDestino(LIBRE)}>{t('day.skip')}</Opcion>
                            </div>
                        </div>
                    )}

                    <p aria-live="polite" className="text-sm text-ink-muted">{explicacion}</p>
                    {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                </div>

                <div className="flex gap-2 px-5 py-4 border-t border-line">
                    {dia && actualDe(dia) && (
                        <button type="button" onClick={quitar} disabled={guardando}
                            className="px-4 py-3 rounded-xl border border-line font-semibold text-ink-muted hover:text-ink hover:bg-sunken transition disabled:opacity-50">
                            {t('day.undo')}
                        </button>
                    )}
                    <button type="button" onClick={guardar} disabled={guardando || sinCambios}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-semibold
                            bg-accent text-on-accent hover:bg-accent-hover transition disabled:opacity-50">
                        {guardando && <Loader2 size={18} className="animate-spin" />} {t('day.save')}
                    </button>
                </div>
            </div>
        </div>
    )
}
