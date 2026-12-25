import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Flag, Focus, History, LayoutList, Plus, X } from 'lucide-react'
import { useLang } from '../../../context/language'
import { FinishWorkout } from '../../../component/FinishWorkout'
import { ExercisePicker } from '../../../component/ExercisePicker'
import { LogExercise } from '../../../component/workout/LogExercise'
import { seriesHechas } from '../../../component/workout/setsModel'
import { useAbrirFicha } from '../../../component/ficha/useAbrirFicha'
import { usePantallaActiva } from '../../../services/pantallaActiva'
import { borrarBorrador } from '../../../services/workoutDraft'
import { partirNombre } from '../../home/inicio'
import { Avance } from './Avance'
import { BarraDescanso } from './BarraDescanso'
import { DeAUno } from './DeAUno'
import { TarjetaEjercicio } from './TarjetaEjercicio'
import { useDescanso } from './useDescanso'
import { useEntrenamiento } from './useEntrenamiento'

const VISTAS = [
    { id: 'list', icono: LayoutList, key: 'train.viewList' },
    { id: 'focus', icono: Focus, key: 'train.viewFocus' },
]

/* Entrenamiento a medio hacer que se retoma. Empezar de cero pide un segundo
   toque: borra series ya hechas. */
const Retomado = ({ series, onDescartar, onCerrar }) => {
    const { t } = useLang()
    const [seguro, setSeguro] = useState(false)
    return (
        <div className="flex items-center gap-3 mb-4 pl-4 pr-2 py-2 rounded-2xl bg-accent-soft text-sm">
            <History size={18} className="shrink-0 text-accent" />
            <div className="flex-1 min-w-0">
                <p className="text-ink">{t('track.resumed', { n: series })}</p>
                <button type="button" onClick={() => (seguro ? onDescartar() : setSeguro(true))}
                    className={`py-1 font-semibold hover:underline ${seguro ? 'text-danger' : 'text-accent'}`}>
                    {t(seguro ? 'train.discardSure' : 'track.startOver')}
                </button>
            </div>
            <button type="button" onClick={onCerrar} aria-label={t('catalog.close')}
                className="size-10 shrink-0 grid place-items-center rounded-xl text-ink-muted hover:text-ink transition"><X size={18} /></button>
        </div>
    )
}

export const Entrenar = ({ rutina }) => {
    const { t } = useLang()
    const navigate = useNavigate()
    const abrirFicha = useAbrirFicha()
    const entreno = useEntrenamiento(rutina)
    const descanso = useDescanso(rutina)
    usePantallaActiva()

    const { ejercicios, filas, registros, ultimos, panel } = entreno

    // El que toca: uno empezado y sin terminar, o el primero sin hacer.
    const pendientes = ejercicios.map((_, i) => i).filter(i => !registros[i])
    const sigue = pendientes.find(i => filas[i]) ?? pendientes[0] ?? null

    const [vista, setVista] = useState(() => localStorage.getItem('routineView') || 'list')
    const [activo, setActivo] = useState(sigue ?? 0)
    // Quitar el ultimo ejercicio puede dejar la posicion pasada del final.
    const elActivo = Math.min(activo, ejercicios.length - 1)
    const cambiarVista = (v) => {
        localStorage.setItem('routineView', v)
        if (v === 'focus') setActivo(sigue ?? 0)
        setVista(v)
    }

    const [terminando, setTerminando] = useState(false)
    const terminar = () => setTerminando(true)
    // Selectores abiertos: indice del que se cambia o 'sumar', y el que se vincula.
    const [eligiendo, setEligiendo] = useState(null)
    const [vinculando, setVinculando] = useState(null)
    const aCambiar = typeof eligiendo === 'number' ? ejercicios[eligiendo] : null

    const anotar = (i) => {
        entreno.anotarSerie(i)
        if (descanso.auto) descanso.arrancar()
    }
    const irA = (i) => {
        if (vista === 'focus') setActivo(i)
        else document.getElementById(`ejercicio-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    const elegir = (ex) => {
        entreno.elegirDeHoy(eligiendo, ex)
        if (eligiendo === 'sumar') setActivo(ejercicios.length)
    }

    // "Empuje (pecho, hombro)" en dos renglones: en uno solo se cortaba.
    const [titulo, musculos] = partirNombre(rutina.name)
    const hay = ejercicios.length > 0

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-6">
            <div className="flex items-center gap-3">
                <Link to="/myRoutine" aria-label={t('train.back')}
                    className="size-10 -ml-2 shrink-0 grid place-items-center rounded-xl text-ink-muted hover:text-ink hover:bg-sunken transition">
                    <ArrowLeft size={22} />
                </Link>
                <div className="min-w-0 flex-1">
                    <h1 className="font-display text-2xl sm:text-3xl leading-tight break-words">{titulo}</h1>
                    {musculos && <p className="text-sm text-ink-muted truncate">{musculos}</p>}
                </div>
                <div className="flex shrink-0 p-1 rounded-xl bg-sunken border border-line" role="group" aria-label={t('train.view')}>
                    {VISTAS.map(v => {
                        const Icono = v.icono
                        return (
                            <button key={v.id} type="button" onClick={() => cambiarVista(v.id)}
                                aria-pressed={vista === v.id} aria-label={t(v.key)} title={t(v.key)}
                                className={`size-9 grid place-items-center rounded-lg transition
                                    ${vista === v.id ? 'bg-accent text-on-accent' : 'text-ink-muted hover:text-ink'}`}>
                                <Icono size={18} />
                            </button>
                        )
                    })}
                </div>
            </div>

            {hay && (
                <div className="mt-3 mb-5">
                    <Avance ejercicios={ejercicios} filas={filas} registros={registros} onIr={irA}
                        activo={vista === 'focus' ? elActivo : null} />
                </div>
            )}

            {entreno.retomado && (
                <Retomado series={Object.values(filas).reduce((n, f) => n + seriesHechas(f), 0)}
                    onDescartar={entreno.descartar} onCerrar={entreno.cerrarRetomado} />
            )}

            {!hay && <p className="text-center text-ink-muted py-12">{t('train.noData')}</p>}

            {hay && vista === 'focus' && (
                <DeAUno entreno={entreno} activo={elActivo} onActivo={setActivo} sigue={sigue}
                    onAnotar={anotar} onFicha={(e) => abrirFicha(e.name, e.exercise?.slug)}
                    onCambiar={setEligiendo} onVincular={setVinculando} onTerminar={terminar} />
            )}

            {hay && vista !== 'focus' && (
                <ul className="space-y-3">
                    {ejercicios.map((e, i) => (
                        <li key={i} id={`ejercicio-${i}`} className="scroll-mt-20">
                            <TarjetaEjercicio ejercicio={e} fila={filas[i]} terminado={Boolean(registros[i])} activo={i === sigue}
                                ultimo={ultimos[e.name]}
                                onFicha={() => abrirFicha(e.name, e.exercise?.slug)}
                                onAnotar={() => anotar(i)}
                                onRegistrar={() => entreno.abrirRegistro(i)}
                                onCorregir={() => entreno.corregir(i)}
                                onRestar={() => entreno.restarSerie(i)}
                                onCambiar={() => setEligiendo(i)}
                                onDeshacerCambio={() => entreno.deshacerCambio(i)}
                                onVincular={() => setVinculando(i)}
                                onSubir={(peso) => entreno.subirPeso(i, peso)} />
                        </li>
                    ))}
                </ul>
            )}

            {hay && (
                <div className="mt-3 space-y-3">
                    <button type="button" onClick={() => setEligiendo('sumar')} className="btn btn-dashed btn-lg w-full">
                        <Plus size={16} /> {t('swap.add')}
                    </button>
                    {/* Siempre disponible: se puede terminar sin haber hecho todo. */}
                    <button type="button" onClick={terminar} className={`btn btn-lg w-full ${sigue === null ? 'btn-success' : 'btn-secondary'}`}>
                        <Flag size={18} /> {t('track.finish')}
                    </button>
                </div>
            )}

            <BarraDescanso descanso={descanso} />

            <FinishWorkout
                open={terminando}
                onClose={({ guardado, cierre }) => {
                    setTerminando(false)
                    if (!guardado) return
                    borrarBorrador(rutina.id)
                    // replace: "atras" no tiene que volver a una rutina ya
                    // guardada, que arrancaria de cero.
                    navigate('/workoutDone', { replace: true, state: { cierre } })
                }}
                routine={rutina}
                exercises={ejercicios}
                filas={filas}
                onRegistrar={entreno.abrirRegistro}
                startedAt={entreno.empezo}
                notasIniciales={entreno.notas}
                onNotas={entreno.setNotas}
            />

            <LogExercise
                fila={panel?.fila}
                modo={panel?.modo}
                serie={panel?.serie}
                registrado={Boolean(panel && registros[panel.index])}
                ultimo={panel ? ultimos[ejercicios[panel.index]?.name] : null}
                descanso={descanso.estado === 'corriendo' ? descanso.reloj : null}
                onChange={entreno.cambiarFila}
                onGuardar={entreno.terminarEjercicio}
                onGuardarSerie={entreno.guardarSerie}
                onQuitar={entreno.quitarRegistro}
                onDeshacerSerie={() => { entreno.deshacerSerie(); descanso.parar() }}
                onCerrar={entreno.cerrarPanel}
            />

            <ExercisePicker
                open={vinculando !== null}
                initialSearch={vinculando !== null ? ejercicios[vinculando]?.name : ''}
                onClose={() => setVinculando(null)}
                onSelect={(ex) => entreno.vincular(vinculando, ex)}
            />

            <ExercisePicker
                open={eligiendo !== null}
                titulo={aCambiar ? t('swap.title', { nombre: aCambiar.name }) : t('swap.add')}
                ayuda={t('swap.onlyToday')}
                // Sin musculo conocido (escrito a mano) se busca por el nombre.
                initialSearch={aCambiar && !aCambiar.exercise?.primaryMuscle ? aCambiar.name : ''}
                initialMuscle={aCambiar?.exercise?.primaryMuscle || ''}
                parecidoA={aCambiar?.name || ''}
                excluir={ejercicios.map(x => x.exerciseId).filter(Boolean)}
                permitirTexto
                onClose={() => setEligiendo(null)}
                onSelect={elegir}
            />
        </div>
    )
}
