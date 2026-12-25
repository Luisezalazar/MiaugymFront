import React, { useEffect, useRef } from 'react'
import { Minus, Plus } from 'lucide-react'
import { useLang } from '../../context/language'
import { SelectorUnidad } from './SetsEditor'
import { cambiarSerie, cambiarUnidad, esNumerico, sinPeso, unidad } from './setsModel'
import { pasoPeso, pasoReps, saltoDePeso } from './pasos'

const Boton = ({ children, etiqueta, onClick }) => (
    <button type="button" onClick={onClick} aria-label={etiqueta}
        className="size-14 shrink-0 grid place-items-center rounded-2xl bg-sunken border border-line text-ink
            hover:border-accent hover:text-accent active:scale-95 transition">
        {children}
    </button>
)

/*
  Una sola serie, en grande: peso y repeticiones con botones de sumar y
  restar. Lo normal es que ya venga bien y solo haya que guardar.
*/
export const SerieActual = ({ fila: f, serie: i, onChange, onEnviar }) => {
    const { t } = useLang()
    const pesoRef = useRef(null)
    const repsRef = useRef(null)
    const serie = f.series[i]
    const corporal = sinPeso(f)
    const u = unidad(f.unidad)
    const conBotones = esNumerico(serie.peso)
    const conUnidad = conBotones && String(serie.peso ?? '').trim() !== ''
    const salto = String(saltoDePeso(u)).replace('.', ',')

    /*
      Con teclado de verdad el cursor va al campo. En el celular abriria el
      teclado encima de los botones: solo cuando falta el peso y no hay nada
      para proponer.
    */
    useEffect(() => {
        const conTeclado = window.matchMedia('(pointer: fine)').matches
        const campo = corporal ? repsRef.current : pesoRef.current
        if (conTeclado || (!corporal && !conUnidad && conBotones)) { campo?.focus(); campo?.select() }
        // Solo al abrir: despues manda lo que tocas.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const alEnter = (accion) => (e) => {
        if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
        e.preventDefault()
        accion(e)
    }
    const cambiar = (campo, valor) => onChange(cambiarSerie(f, i, campo, valor))
    const pasarPeso = (sentido) => cambiar('peso', pasoPeso(serie.peso, u, sentido))
    const pasarReps = (sentido) => cambiar('reps', pasoReps(serie.reps, f.repetitions, sentido))
    const campo = `w-full h-14 rounded-2xl bg-field border border-line-strong text-center font-display text-2xl text-ink tabular-nums
        placeholder:text-ink-faint focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/40 transition`

    return (
        <div className="space-y-4">
            <div>
                <div className="flex items-center justify-between gap-3 mb-1.5 min-h-8">
                    <label htmlFor="serie-peso" className="text-sm font-medium text-ink-muted">
                        {corporal ? t('track.extraWeight') : t('form.weight')}
                    </label>
                    {conBotones && !corporal && (
                        <SelectorUnidad valor={u} etiqueta={t('track.unit')} onCambiar={(nueva) => onChange(cambiarUnidad(f, nueva))} />
                    )}
                </div>
                <div className="flex items-center gap-2">
                    {conBotones && <Boton onClick={() => pasarPeso(-1)} etiqueta={t('track.stepDown', { n: `${salto} ${u}` })}><Minus size={22} /></Boton>}
                    <div className="relative flex-1 min-w-0">
                        <input id="serie-peso" ref={pesoRef} type="text" inputMode={conBotones ? 'decimal' : 'text'} enterKeyHint="next"
                            value={serie.peso} onChange={(e) => cambiar('peso', e.target.value)}
                            onKeyDown={alEnter(() => { repsRef.current?.focus(); repsRef.current?.select() })}
                            placeholder={corporal ? t('track.bodyweight') : '0'}
                            className={`${campo} ${conUnidad ? 'px-9' : 'px-2'}`} />
                        {conUnidad && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-muted pointer-events-none">{u}</span>
                        )}
                    </div>
                    {conBotones && <Boton onClick={() => pasarPeso(1)} etiqueta={t('track.stepUp', { n: `${salto} ${u}` })}><Plus size={22} /></Boton>}
                </div>
            </div>

            <div>
                <label htmlFor="serie-reps" className="block text-sm font-medium text-ink-muted mb-1.5">{t('track.repsLong')}</label>
                <div className="flex items-center gap-2">
                    <Boton onClick={() => pasarReps(-1)} etiqueta={t('track.stepDown', { n: 1 })}><Minus size={22} /></Boton>
                    <input id="serie-reps" ref={repsRef} type="text" inputMode="numeric" enterKeyHint="done"
                        value={serie.reps ?? ''} onChange={(e) => cambiar('reps', e.target.value.slice(0, 20))}
                        onKeyDown={alEnter((e) => { e.currentTarget.blur(); onEnviar() })}
                        // Vacio = las planeadas, que se ven de fondo como guia.
                        placeholder={f.repetitions || '—'}
                        className={`${campo} flex-1 min-w-0 px-2`} />
                    <Boton onClick={() => pasarReps(1)} etiqueta={t('track.stepUp', { n: 1 })}><Plus size={22} /></Boton>
                </div>
            </div>
        </div>
    )
}
