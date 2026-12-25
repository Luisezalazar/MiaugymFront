import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeftRight, Check, CheckCheck, ChevronLeft, ChevronRight, Flag, Info, Undo2 } from 'lucide-react'
import { useLang } from '../../../context/language'
import { MovingFrames } from '../../../component/MovingFrames'
import { SinIlustracion } from '../../../component/ExerciseArt'
import { LastTime } from '../../../component/LastTime'
import { CambioDeHoy } from '../../../component/workout/CambioDeHoy'
import { proximaSerie } from '../../../component/workout/setsModel'
import { SeriesHoy } from './SeriesHoy'
import { Sugerencia } from './Sugerencia'
import { contarSeries, textoPlan } from './ejercicio'

const Enlace = ({ onClick, children }) => (
    <button type="button" onClick={onClick}
        className="min-h-10 px-3 inline-flex items-center gap-1.5 rounded-xl text-sm font-medium text-ink-muted hover:text-ink hover:bg-sunken transition">
        {children}
    </button>
)

/*
  Un ejercicio por pantalla.

  El desplazamiento es scroll-snap nativo: en el celular se arrastra con el
  dedo y en escritorio estan las flechas. Los botones van fuera del carrusel,
  pegados abajo, para que "+ Serie" no quede nunca fuera de la pantalla.
*/
export const DeAUno = ({ entreno, activo, onActivo, sigue, onAnotar, onFicha, onCambiar, onVincular, onTerminar }) => {
    const { t } = useLang()
    const { ejercicios, filas, registros, ultimos } = entreno
    const scroller = useRef(null)
    // Moviendose solo hacia el elegido: los del medio no cuentan como activos.
    const yendo = useRef(false)

    const posicion = () => {
        const cont = scroller.current
        return cont?.clientWidth ? Math.round(cont.scrollLeft / cont.clientWidth) : activo
    }

    const irA = (i, behavior = 'smooth') => {
        const cont = scroller.current
        if (!cont || posicion() === i) return
        yendo.current = behavior === 'smooth'
        cont.scrollTo({ left: cont.clientWidth * i, behavior })
    }

    // Arrastrando con el dedo, el activo sale de la posicion real.
    const alDesplazar = () => {
        const i = posicion()
        if (!yendo.current && i !== activo) onActivo(i)
    }
    const alFrenar = () => { yendo.current = false; alDesplazar() }

    // Al entrar arranca en el que toca, sin animar.
    useEffect(() => {
        irA(activo, 'instant')
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    // Desde el avance de arriba, o al sumar un ejercicio: se va hasta el.
    useEffect(() => {
        irA(activo)
        // Solo cuando cambia el elegido o la cantidad, no en cada render.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activo, ejercicios.length])

    // Al terminar un ejercicio pasa al que sigue. Solo cuando recien se
    // termina: volver a mirar uno hecho no te saca de ahi.
    const terminado = Boolean(registros[activo])
    const [antes, setAntes] = useState({ activo, terminado })
    const recien = antes.activo === activo && !antes.terminado && terminado
    useEffect(() => {
        if (!recien) { setAntes({ activo, terminado }); return }
        const espera = setTimeout(() => {
            setAntes({ activo, terminado })
            if (sigue !== null) onActivo(sigue)
        }, 900)
        return () => clearTimeout(espera)
    }, [recien, activo, terminado, sigue, onActivo])

    // En pantallas bajas el dibujo cede lugar al nombre y las series.
    const dibujo = window.innerHeight < 720 ? 100 : 150

    const e = ejercicios[activo]
    const { hechas, total } = contarSeries(e, filas[activo])
    const completo = !terminado && hechas >= total
    const principal = terminado
        ? (sigue === null
            ? { clase: 'btn-success', icono: <Flag size={18} />, texto: t('track.finish'), accion: onTerminar }
            : { clase: 'btn-primary', texto: t('train.nextExercise'), accion: () => onActivo(sigue) })
        : completo
            ? { clase: 'btn-success', icono: <Check size={18} />, texto: t('track.finishExercise'), accion: () => entreno.abrirRegistro(activo) }
            : { clase: 'btn-primary', texto: `+ ${t('track.setN', { n: filas[activo] ? proximaSerie(filas[activo]) + 1 : 1 })}`, accion: () => onAnotar(activo) }

    return (
        <div>
            <div ref={scroller} onScroll={alDesplazar} onScrollEnd={alFrenar} onPointerDown={() => { yendo.current = false }}
                className="flex items-start overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {ejercicios.map((ej, i) => {
                    const cuenta = contarSeries(ej, filas[i])
                    const listo = Boolean(registros[i])
                    return (
                        <section key={i} aria-label={`${t('form.exerciseN', { n: i + 1 })}: ${ej.name}`}
                            // Los de al lado estan fuera de la vista: el tabulador no los recorre.
                            inert={i !== activo}
                            className="snap-center shrink-0 w-full px-0.5">
                            <div className={`p-4 sm:p-6 flex flex-col items-center text-center rounded-3xl bg-raised border transition
                                ${listo ? 'border-success' : 'border-line'}`}>
                                {ej.exercise?.slug ? (
                                    <MovingFrames slug={ej.exercise.slug} frameCount={ej.exercise.frameCount || 3} size={dibujo} tone={listo ? 'ink' : 'accent'} />
                                ) : (
                                    <SinIlustracion nombre={ej.name} size={dibujo} apagado={listo}
                                        onVincular={ej.id ? () => onVincular(i) : undefined} textoVincular={t('train.findIllustration')} />
                                )}

                                <h2 className="font-display text-xl sm:text-2xl leading-tight mt-3">
                                    <button type="button" onClick={() => onFicha(ej)} title={t('ficha.open')} className="hover:text-accent transition">
                                        {ej.name} <Info size={17} aria-label={t('ficha.open')} className="inline align-[-0.1em] text-ink-muted" />
                                    </button>
                                </h2>
                                <p className="text-ink-muted mt-1 tabular-nums">{textoPlan(ej)}</p>
                                <div className="mt-1.5"><LastTime registro={ultimos[ej.name]} pesoPlaneado={ej.weight} unidadPlan={ej.unit} size="lg" /></div>
                                <div className="mt-1"><CambioDeHoy ejercicio={ej} onDeshacer={cuenta.hechas === 0 ? () => entreno.deshacerCambio(i) : null} /></div>

                                {cuenta.hechas === 0 && (
                                    <Sugerencia ejercicio={ej} ultimo={ultimos[ej.name]} onSubir={(peso) => entreno.subirPeso(i, peso)} className="mt-3 w-full max-w-sm" />
                                )}

                                <SeriesHoy ejercicio={ej} fila={filas[i]} terminado={listo} className="justify-center mt-4"
                                    onAnotar={() => onAnotar(i)} onCorregir={() => entreno.corregir(i)} />

                                {!listo && (
                                    <div className="flex flex-wrap justify-center gap-1 mt-2 -mb-2">
                                        {cuenta.hechas === 0 ? (
                                            <>
                                                <Enlace onClick={() => onCambiar(i)}><ArrowLeftRight size={16} /> {t('swap.change')}</Enlace>
                                                <Enlace onClick={() => entreno.abrirRegistro(i)}><CheckCheck size={16} /> {t('train.logAllShort')}</Enlace>
                                            </>
                                        ) : (
                                            <Enlace onClick={() => entreno.restarSerie(i)}><Undo2 size={16} /> {t('train.undoSet')}</Enlace>
                                        )}
                                    </div>
                                )}
                            </div>
                        </section>
                    )
                })}
            </div>

            <div className="sticky z-20 -mx-4 px-4 sm:mx-0 sm:px-0 pt-3 pb-2 bg-surface
                bottom-[calc(8.25rem+env(safe-area-inset-bottom))] lg:bottom-20">
                <div className="flex items-center gap-2">
                    <button type="button" onClick={() => onActivo(activo - 1)} disabled={activo === 0} aria-label={t('train.prevExercise')}
                        className="btn btn-secondary btn-icon shrink-0"><ChevronLeft size={22} /></button>
                    <button type="button" onClick={principal.accion} className={`btn btn-lg flex-1 ${principal.clase}`}>
                        {principal.icono} {principal.texto}
                    </button>
                    <button type="button" onClick={() => onActivo(activo + 1)} disabled={activo === ejercicios.length - 1} aria-label={t('train.nextExercise')}
                        className="btn btn-secondary btn-icon shrink-0"><ChevronRight size={22} /></button>
                </div>
            </div>
        </div>
    )
}
