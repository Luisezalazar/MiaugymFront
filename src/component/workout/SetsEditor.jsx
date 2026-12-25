import React, { useEffect, useRef } from 'react'
import { Check, Plus } from 'lucide-react'
import { useLang } from '../../context/language'
import { ExerciseFrame } from '../ExerciseFrame'
import { esNumerico, cambiarSerie, agregarSerie, cambiarUnidad, unidad, sinPeso, UNIDADES } from './setsModel'

/*
  Editor de series de un ejercicio, compartido por "Terminar entrenamiento"
  y "Editar entrenamiento". Son el mismo formulario con distinto punto de
  partida: al terminar se arranca del plan; al editar, de lo que se guardo.

  Cada serie es { peso, hecha, editada, original }:
    - hecha: si cuenta. Las no hechas no se guardan.
    - editada: la tocaste a mano. Una serie editada nunca se pisa al cambiar
      una anterior.
    - original: con que valor arranco, para resaltar lo que cambiaste.
*/

/*
  Selector kg / lb. Va por ejercicio y no por serie: es la maquina la que
  esta en libras, y todas las series se hacen en la misma.
*/
export const SelectorUnidad = ({ valor, onCambiar, etiqueta }) => (
    <div role="radiogroup" aria-label={etiqueta} className="inline-flex p-0.5 rounded-lg bg-raised border border-line">
        {UNIDADES.map(u => (
            <button
                key={u}
                type="button"
                role="radio"
                aria-checked={valor === u}
                onClick={() => valor !== u && onCambiar(u)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition
                    ${valor === u ? 'bg-accent text-on-accent' : 'text-ink-muted hover:text-ink'}`}
            >
                {u}
            </button>
        ))}
    </div>
)

export const EjercicioSeries = ({ fila: f, onChange, resaltado = false, sinEncabezado = false, accion = null, serieActual = null, onEnviar = null }) => {
    const { t } = useLang()
    const hechas = f.series.filter(s => s.hecha).length
    const numerico = esNumerico(f.pesoPlan)
    // Fondos, flexiones: sin kg ni unidad de maquina, solo repeticiones.
    const corporal = sinPeso(f)
    const u = unidad(f.unidad)
    const etiqueta = (n) => t('track.setN').replace('{n}', n)

    /*
      Abierto con "+ Serie": el cursor va directo al peso de esa serie (a las
      reps si es con el propio cuerpo), con el valor seleccionado para
      escribir encima. Solo al abrir: despues manda lo que tocas.
    */
    const pesoRef = useRef(null)
    const repsRef = useRef(null)
    useEffect(() => {
        if (serieActual === null) return
        const campo = sinPeso(f) ? repsRef.current : pesoRef.current
        campo?.focus()
        campo?.select()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [serieActual])

    /*
      Teclado del celular. Con onEnviar (panel de registro), el boton del
      teclado sigue el orden peso -> reps -> guardar: en las reps de la
      ultima serie dice "Listo" y guarda, sin tener que cerrar el teclado
      para llegar al boton. Registrando el ejercicio entero, las reps de una
      serie llevan al peso de la proxima.
    */
    const listaRef = useRef(null)
    const enfocar = (s, campo) => {
        const el = listaRef.current?.querySelector(`[data-serie="${s}"][data-campo="${campo}"]`)
        el?.focus()
        el?.select()
    }
    const proximaHecha = (s) => (serieActual !== null ? -1 : f.series.findIndex((x, k) => k > s && x.hecha))
    const esEnter = (e) => e.key === 'Enter' && !e.nativeEvent.isComposing
    const alEnterPeso = (e, s) => {
        if (!esEnter(e)) return
        e.preventDefault()
        enfocar(s, 'reps')
    }
    const alEnterReps = (e, s) => {
        if (!esEnter(e)) return
        e.preventDefault()
        const sig = proximaHecha(s)
        if (sig >= 0) {
            enfocar(sig, corporal ? 'reps' : 'peso')
            return
        }
        e.currentTarget.blur()
        onEnviar()
    }

    return (
        <div className={`p-3 rounded-xl border bg-sunken ${resaltado ? 'border-success' : 'border-line'}`}>
            {!sinEncabezado && (
            <div className="flex items-center gap-3">
                <ExerciseFrame slug={f.slug} size={40} />
                <div className="min-w-0 flex-1">
                    <div className="font-medium text-ink truncate">{f.name}</div>
                    <div className="text-xs text-ink-muted mt-0.5 tabular-nums">
                        {t('track.planned')}: {f.plannedSets} × {f.repetitions}
                    </div>
                </div>
                <span className={`text-xs font-semibold tabular-nums shrink-0
                    ${hechas >= f.plannedSets && f.plannedSets > 0 ? 'text-success' : 'text-ink-muted'}`}>
                    {hechas}/{f.plannedSets}
                </span>
                {accion}
            </div>
            )}

            {numerico && !corporal && (
                <div className={`flex items-center justify-between gap-3 ${sinEncabezado ? '' : 'mt-3'}`}>
                    <span className="text-xs text-ink-muted">{t('track.unitHint')}</span>
                    <SelectorUnidad
                        valor={u}
                        etiqueta={t('track.unit')}
                        onCambiar={(nueva) => onChange(cambiarUnidad(f, nueva))}
                    />
                </div>
            )}

            {/* Una fila por serie: tocar el numero la marca o desmarca, y al lado
                el peso y las repeticiones que hiciste. */}
            <div className="mt-3 flex items-center gap-2 pl-11 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
                <span className="flex-1 max-w-[8.5rem]">{corporal ? t('track.extraWeight') : t('form.weight')}</span>
                <span className="w-20">{t('track.reps')}</span>
            </div>
            <ol ref={listaRef} className="mt-1 space-y-1.5">
                {f.series.map((serie, s) => {
                    const referencia = serie.original ?? f.pesoPlan
                    const cambiada = serie.editada && serie.peso !== referencia
                    const conUnidad = numerico && String(serie.peso ?? '').trim() !== ''
                    return (
                        <li key={s} className={`flex items-center gap-2 ${s === serieActual ? 'rounded-lg ring-1 ring-accent/60 bg-accent-soft/40 -mx-1.5 px-1.5 py-1' : ''}`}>
                            <button
                                type="button"
                                onClick={() => onChange(cambiarSerie(f, s, 'hecha', !serie.hecha))}
                                aria-pressed={serie.hecha}
                                aria-label={etiqueta(s + 1)}
                                title={etiqueta(s + 1)}
                                className={`w-9 h-9 shrink-0 rounded-full text-sm font-semibold tabular-nums
                                    flex items-center justify-center border-2 transition
                                    ${serie.hecha
                                        ? 'bg-accent border-accent text-on-accent'
                                        : 'bg-transparent border-line text-ink-faint hover:border-ink-muted'}`}
                            >
                                {serie.hecha ? <Check size={16} strokeWidth={3} /> : s + 1}
                            </button>

                            <div className="relative flex-1 max-w-[8.5rem]">
                                {/* text + inputMode: la coma del teclado argentino y
                                    tambien "corporal" si el ejercicio no lleva peso. */}
                                <input
                                    ref={s === serieActual ? pesoRef : undefined}
                                    data-serie={s}
                                    data-campo="peso"
                                    enterKeyHint={onEnviar ? 'next' : undefined}
                                    onKeyDown={onEnviar ? (e) => alEnterPeso(e, s) : undefined}
                                    type="text"
                                    inputMode={numerico ? 'decimal' : 'text'}
                                    value={serie.peso}
                                    onChange={(e) => onChange(cambiarSerie(f, s, 'peso', e.target.value))}
                                    disabled={!serie.hecha}
                                    placeholder={corporal ? t('track.bodyweight') : ''}
                                    aria-label={`${etiqueta(s + 1)} · ${t('form.weight')}`}
                                    className={`w-full pl-3 ${conUnidad ? 'pr-9' : 'pr-3'} py-1.5 rounded-lg
                                        bg-raised border text-ink tabular-nums transition placeholder:text-ink-faint
                                        focus:outline-none focus:ring-2 focus:ring-accent
                                        disabled:opacity-40
                                        ${cambiada ? 'border-accent' : 'border-line'}`}
                                />
                                {conUnidad && (
                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-ink-faint pointer-events-none">
                                        {u}
                                    </span>
                                )}
                            </div>

                            {/* Repeticiones de esta serie. Vacio = las planeadas,
                                que se ven de fondo como guia. */}
                            <input
                                ref={s === serieActual ? repsRef : undefined}
                                data-serie={s}
                                data-campo="reps"
                                enterKeyHint={onEnviar ? (proximaHecha(s) >= 0 ? 'next' : 'done') : undefined}
                                onKeyDown={onEnviar ? (e) => alEnterReps(e, s) : undefined}
                                type="text"
                                inputMode="numeric"
                                value={serie.reps ?? ''}
                                onChange={(e) => onChange(cambiarSerie(f, s, 'reps', e.target.value.slice(0, 20)))}
                                disabled={!serie.hecha}
                                placeholder={f.repetitions || '—'}
                                aria-label={`${etiqueta(s + 1)} · ${t('track.reps')}`}
                                className={`w-20 shrink-0 px-3 py-1.5 rounded-lg bg-raised border text-ink tabular-nums transition
                                    placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent disabled:opacity-40
                                    ${serie.repsEditada && serie.reps ? 'border-accent' : 'border-line'}`}
                            />
                        </li>
                    )
                })}
            </ol>

            <button
                type="button"
                onClick={() => onChange(agregarSerie(f))}
                className="mt-2 flex items-center gap-1.5 px-2 py-1.5 -ml-1 rounded-md text-xs font-medium
                    text-ink-muted hover:text-accent hover:bg-raised transition"
            >
                <Plus size={14} /> {t('track.addSet')}
            </button>
        </div>
    )
}
