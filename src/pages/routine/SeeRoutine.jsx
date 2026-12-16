import { Minus, Check, ArrowLeft, Plus, RotateCcw, Pause, Play, LayoutList, Focus, Flag, Pencil, History, ImagePlus } from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExerciseFrame } from '../../component/ExerciseFrame'
import { formatWeight, formatSets } from '../../services/format'
import { ExerciseFocus } from '../../component/ExerciseFocus'
import { useLang } from '../../context/language'
import { FinishWorkout } from '../../component/FinishWorkout'
import { LastTime } from '../../component/LastTime'
import { useAuth } from '../../context/auth'
import { BASE_URL } from '../../services/apiConfig'
import { useNavigate } from 'react-router-dom'
import { LogExercise } from '../../component/workout/LogExercise'
import { filaDesdePlan } from '../../component/workout/setsModel'
import { SinIlustracion } from '../../component/ExerciseArt'
import { ExercisePicker } from '../../component/ExercisePicker'
import { leerBorrador, guardarBorrador, borrarBorrador, firmaDe } from '../../services/workoutDraft'

const pesosHechos = (fila) => fila.series.filter(s => s.hecha).map(s => s.peso)

export const SeeRoutine = () => {

    const location = useLocation()
    const { routine } = location.state || {}
    const { t } = useLang()

    /*
      Copia local de los ejercicios: vincular uno al catalogo desde aca le
      cambia la ilustracion sin volver a cargar la rutina.
    */
    const [exercises, setExercises] = useState(() => routine?.routineExercise || [])
    const firma = useMemo(() => firmaDe(routine?.routineExercise || []), [routine])

    /*
      Borrador: si cerraste la app a mitad del entrenamiento, se retoma con lo
      que ya habias registrado. Se lee una sola vez, al entrar.
    */
    const [borrador] = useState(() => (routine ? leerBorrador(routine.id, firma) : null))
    const [retomado, setRetomado] = useState(() => Boolean(borrador && Object.keys(borrador.registros || {}).length))

    const [count, setCount] = useState(() => borrador?.count
        ?? exercises.reduce((acc, _, index) => { acc[index] = 0; return acc }, {}))

    // Ejercicios registrados: indice -> fila con el peso de cada serie.
    const [registros, setRegistros] = useState(() => borrador?.registros || {})
    const [notas, setNotas] = useState(() => borrador?.notas || '')

    // Un ejercicio esta hecho cuando lo registraste, no antes.
    const completed = useMemo(
        () => Object.fromEntries(exercises.map((_, i) => [i, Boolean(registros[i])])),
        [exercises, registros])

    // Panel de registro abierto: indice del ejercicio y la fila en edicion.
    const [registrando, setRegistrando] = useState(null)
    const [filaEnEdicion, setFilaEnEdicion] = useState(null)

    const [timeLeft, setTimeLeft] = useState(routine?.duration || 0)
    const [isRunning, setIsRunning] = useState(false)
    const timeRef = useRef(null)

    // 'list' = todos los ejercicios; 'focus' = uno por pantalla.
    /*
      Descanso automatico: arranca el cronometro solo al sumar una serie, en
      vez de tener que tocarlo con las manos ocupadas. Recordado entre sesiones.
    */
    const [autoRest, setAutoRest] = useState(() => localStorage.getItem('autoRest') !== 'off')
    const toggleAutoRest = () => {
        setAutoRest(v => { localStorage.setItem('autoRest', v ? 'off' : 'on'); return !v })
    }

    const [view, setView] = useState(() => localStorage.getItem('routineView') || 'list')
    const changeView = (v) => { setView(v); localStorage.setItem('routineView', v) }

    const { getToken } = useAuth()
    // Ultimo registro de cada ejercicio, para saber con cuanto venias.
    const [ultimos, setUltimos] = useState({})
    const [finishOpen, setFinishOpen] = useState(false)
    // Se fija una sola vez al montar: es cuando empezaste el entrenamiento
    // (o el del borrador, si se retoma).
    const [startedAt, setStartedAt] = useState(() => borrador?.startedAt || new Date().toISOString())
    const navigate = useNavigate()

    const [countSeries, setCountSeries] = useState(0)
    const timeOut = useRef(null)

    const handleIncrease = () => setCountSeries(prev => prev + 1)
    const handleDecrease = () => setCountSeries(prev => (prev > 0 ? prev - 1 : 0))
    const handleReset = () => {
        timeOut.current = setTimeout(() => setCountSeries(0), 500)
    }
    const stopTimeOut = () => clearTimeout(timeOut.current)

    /* Abre el panel para registrar (o corregir) un ejercicio. */
    const abrirRegistro = (index, contador = count[index] || 0) => {
        const e = exercises[index]
        const fila = registros[index] || filaDesdePlan(e, contador, ultimos[e.name])
        setRegistrando(index)
        setFilaEnEdicion(fila)
    }

    const cerrarRegistro = useCallback(() => {
        setRegistrando(null)
        setFilaEnEdicion(null)
    }, [])

    const guardarRegistro = () => {
        setRegistros(prev => ({ ...prev, [registrando]: filaEnEdicion }))
        cerrarRegistro()
    }

    const quitarRegistro = () => {
        setRegistros(prev => {
            const { [registrando]: _quitado, ...resto } = prev
            return resto
        })
        cerrarRegistro()
    }

    const increment = (index) => {
        const maxSeries = parseInt(exercises[index].series);
        const newValue = (count[index] || 0) + 1;

        let updatedValue = newValue;
        if (newValue > maxSeries) updatedValue = 0;

        setCount(prev => ({ ...prev, [index]: updatedValue }));

        // Ultima serie hecha: es el momento de anotar con cuanto la hiciste.
        if (updatedValue === maxSeries && !registros[index]) {
            abrirRegistro(index, updatedValue)
        }
    };

    const handleComplete = (index) => abrirRegistro(index)

    /* Empezar de cero: descarta el borrador retomado. */
    const descartarBorrador = () => {
        borrarBorrador(routine.id)
        setRegistros({})
        setNotas('')
        setCount(exercises.reduce((acc, _, i) => { acc[i] = 0; return acc }, {}))
        setStartedAt(new Date().toISOString())
        setRetomado(false)
    }

    // Cada cambio se guarda en el borrador.
    useEffect(() => {
        if (!routine) return
        const hayAlgo = Object.keys(registros).length > 0 || notas || Object.values(count).some(Boolean)
        if (!hayAlgo) return
        guardarBorrador(routine.id, { firma, startedAt, registros, count, notas })
    }, [routine, firma, startedAt, registros, count, notas])

    /* ---------- Vincular con el catalogo ---------- */
    const [vinculando, setVinculando] = useState(null)

    const vincular = async (ex) => {
        const index = vinculando
        const e = exercises[index]
        const token = getToken()
        if (!token || !e?.id) return
        try {
            const r = await fetch(`${BASE_URL}/routineExercise/linkExercise/${e.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ exerciseId: ex.id }),
            })
            if (!r.ok) return
            const actualizado = await r.json()
            setExercises(prev => prev.map((x, i) => (i === index
                ? { ...x, exerciseId: actualizado.exerciseId, exercise: actualizado.exercise }
                : x)))
            // Si ya estaba registrado, que el resumen tambien tenga la imagen.
            setRegistros(prev => (prev[index]
                ? { ...prev, [index]: { ...prev[index], exerciseId: actualizado.exerciseId, slug: actualizado.exercise?.slug } }
                : prev))
        } catch (err) {
            console.error('Error vinculando el ejercicio:', err)
        }
    }

    //Reset 0 chronometer
    const startTimer = () => {
        if (timeLeft === 0) {
            setTimeLeft(routine.duration)
        }
        setIsRunning(true)
    }

    useEffect(() => {
        if (!isRunning) return
        if ("vibrate" in navigator) {
            navigator.vibrate(50)
        }

        timeRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timeRef.current)
                    timeRef.current = null
                    setIsRunning(false)

                    if ("vibrate" in navigator) {
                        navigator.vibrate([300, 100, 300])
                    }
                    return 0
                }
                return prev - 1
            })
        }, 1000)

        return () => {
            if (timeRef.current) {
                clearInterval(timeRef.current)
                timeRef.current = null
            }
        }
    }, [isRunning])

    /*
      La rutina llega por el estado de la navegacion, que es una foto del
      momento en que la abriste: al recargar, el navegador devuelve esa misma
      foto. Se pide la version actual para no perder cambios hechos desde
      aca (por ejemplo, haberle vinculado una ilustracion). Solo se aplica si
      los ejercicios son los mismos: si no, los indices del borrador no
      corresponderian.
    */
    useEffect(() => {
        const token = getToken()
        if (!token || !routine?.id) return
        fetch(`${BASE_URL}/Routine/getRoutine/${routine.id}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(r => (r.ok ? r.json() : null))
            .then(actual => {
                if (actual && firmaDe(actual.routineExercise || []) === firma) {
                    setExercises(actual.routineExercise)
                }
            })
            .catch(err => console.error('Error actualizando la rutina:', err))
    }, [getToken, routine?.id, firma])

    useEffect(() => {
        const token = getToken()
        if (!token) return
        fetch(`${BASE_URL}/session/getLastLogs`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(r => r.ok ? r.json() : {})
            .then(d => setUltimos(d || {}))
            .catch(err => console.error('Error cargando los ultimos registros:', err))
    }, [getToken])

    // Si se entra por URL directa no hay state: antes esto reventaba en routine.name
    if (!routine) {
        return (
            <div className="max-w-md mx-auto px-4 py-16 text-center">
                <h1 className="text-lg font-semibold text-ink">{t('train.notFound')}</h1>
                <p className="text-sm text-ink-muted mt-1.5">
                    {t('train.notFoundText')}
                </p>
                <Link to="/myRoutine"
                    className="inline-flex items-center gap-2 mt-6 bg-accent text-on-accent
                      hover:bg-accent-hover px-4 py-2.5 rounded-lg font-semibold transition">
                    <ArrowLeft size={18} /> {t('train.back')}
                </Link>
            </div>
        )
    }

    const doneCount = Object.values(completed).filter(Boolean).length
    const progress = exercises.length ? (doneCount / exercises.length) * 100 : 0
    const restTotal = routine.duration || 0
    const restProgress = restTotal ? (timeLeft / restTotal) * 100 : 0
    const reloj = `${String(Math.floor(timeLeft / 60)).padStart(2, '0')}:${String(timeLeft % 60).padStart(2, '0')}`

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">

            {/* Encabezado */}
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="min-w-0">
                    <Link to="/myRoutine"
                        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition mb-2">
                        <ArrowLeft size={16} /> {t('nav.myRoutine')}
                    </Link>
                    <h1 className='text-2xl sm:text-3xl font-bold tracking-tight truncate'>
                        {routine.name}
                    </h1>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                    {/* Conmutador de vista */}
                    <div className="flex p-0.5 rounded-lg bg-sunken border border-line" role="group" aria-label={t('train.view')}>
                        <button type="button" onClick={() => changeView('list')}
                            aria-pressed={view === 'list'} aria-label={t('train.viewList')}
                            title={t('train.viewList')}
                            className={`p-1.5 rounded-md transition
                                ${view === 'list' ? 'bg-accent text-on-accent' : 'text-ink-muted hover:text-ink'}`}>
                            <LayoutList size={18} />
                        </button>
                        <button type="button" onClick={() => changeView('focus')}
                            aria-pressed={view === 'focus'} aria-label={t('train.viewFocus')}
                            title={t('train.viewFocus')}
                            className={`p-1.5 rounded-md transition
                                ${view === 'focus' ? 'bg-accent text-on-accent' : 'text-ink-muted hover:text-ink'}`}>
                            <Focus size={18} />
                        </button>
                    </div>

                    <div className="text-right">
                        <div className="text-2xl font-bold tabular-nums text-ink">
                            {doneCount}<span className="text-ink-faint">/{exercises.length}</span>
                        </div>
                        <div className="text-xs text-ink-muted">{t('train.done')}</div>
                    </div>
                </div>
            </div>

            {/* Progreso general de la sesion */}
            {exercises.length > 0 && (
                <div className="h-1.5 w-full bg-sunken rounded-full overflow-hidden mb-6">
                    <div className="h-full bg-success transition-all duration-300"
                        style={{ width: `${progress}%` }} />
                </div>
            )}

            {retomado && (
                <div className="flex items-center gap-3 mb-5 p-3 rounded-xl bg-accent-soft border border-accent text-sm">
                    <History size={18} className="shrink-0 text-accent" />
                    <span className="flex-1 text-ink">
                        {t('track.resumed', { n: Object.keys(registros).length })}
                    </span>
                    <button type="button" onClick={descartarBorrador}
                        className="shrink-0 font-semibold text-accent hover:underline">
                        {t('track.startOver')}
                    </button>
                    <button type="button" onClick={() => setRetomado(false)} aria-label={t('catalog.close')}
                        className="shrink-0 text-ink-muted hover:text-ink">
                        ✕
                    </button>
                </div>
            )}

            {/* Cronometro de descanso: pegado arriba, legible a un brazo de distancia */}
            {restTotal > 0 && (
                <div className="sticky top-16 z-30 mb-6 bg-raised border border-line rounded-xl p-4">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{t('train.rest')}</div>
                            <div
                                className={`text-4xl sm:text-5xl font-mono font-bold tabular-nums leading-none mt-1
                                    ${isRunning ? 'text-accent' : 'text-ink'}`}
                                translate="no"
                            >
                                {String(Math.floor(timeLeft / 60)).padStart(2, "0")}:
                                {String(timeLeft % 60).padStart(2, "0")}
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => { setTimeLeft(routine.duration); setIsRunning(false) }}
                                aria-label={t('train.resetTimer')}
                                className='p-2.5 rounded-lg border border-line text-ink-muted
                                  hover:text-ink hover:bg-sunken transition'>
                                <RotateCcw size={20} />
                            </button>
                            <button
                                onClick={() => setIsRunning(prev => !prev)}
                                aria-label={isRunning ? t('train.pauseTimer') : t('train.resumeTimer')}
                                className='p-2.5 rounded-lg bg-accent text-on-accent hover:bg-accent-hover transition'>
                                {isRunning ? <Pause size={20} /> : <Play size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* Interruptor del descanso automatico */}
                    <label className="flex items-center gap-2 mt-3 text-xs text-ink-muted cursor-pointer">
                        <input
                            type="checkbox"
                            checked={autoRest}
                            onChange={toggleAutoRest}
                            className="accent-current text-accent"
                        />
                        {t('train.autoRest')}
                    </label>

                    {/* Barra que vacia: se lee el descanso restante sin leer numeros */}
                    <div className="h-1 w-full bg-sunken rounded-full overflow-hidden mt-3">
                        <div className="h-full bg-accent transition-all duration-1000 ease-linear"
                            style={{ width: `${restProgress}%` }} />
                    </div>
                </div>
            )}

            {/* Contador global de series */}
            <div className='flex items-center justify-between gap-3 mb-5
              bg-raised border border-line rounded-xl px-4 py-3'>
                <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{t('train.totalSets')}</div>
                    <div className="text-2xl font-bold tabular-nums text-ink" translate='no'>{countSeries}</div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type='button'
                        onClick={handleDecrease}
                        onMouseDown={handleReset}
                        onTouchStart={handleReset}
                        onMouseUp={stopTimeOut}
                        onTouchEnd={stopTimeOut}
                        onMouseLeave={stopTimeOut}
                        aria-label={t('train.decreaseSet')}
                        className='p-2.5 rounded-lg border border-line text-ink-muted
                          hover:text-ink hover:bg-sunken transition'>
                        <Minus size={20} />
                    </button>
                    <button
                        translate='no'
                        type='button'
                        onClick={() => { handleIncrease(); if (autoRest) startTimer() }}
                        aria-label={t('train.addSet')}
                        className='flex items-center gap-1.5 px-4 py-2.5 rounded-lg font-semibold
                          bg-accent text-on-accent hover:bg-accent-hover transition'>
                        <Plus size={18} /> {t('train.addSet')}
                    </button>
                </div>
            </div>

            {/* Vista de enfoque: un ejercicio por pantalla */}
            {view === 'focus' && exercises.length > 0 && (
                <ExerciseFocus
                    exercises={exercises}
                    count={count}
                    completed={completed}
                    onIncrement={(i) => { increment(i); if (autoRest) startTimer() }}
                    onToggleComplete={handleComplete}
                    ultimos={ultimos}
                    registros={registros}
                    onVincular={setVinculando}
                />
            )}

            {/* Ejercicios: tarjetas en vez de tabla, sin scroll horizontal en el gimnasio */}
            {view === 'list' && exercises.length > 0 ? (
                <ul className='space-y-3'>
                    {exercises.map((e, index) => {
                        const total = parseInt(e.series) || 0
                        const done = count[index] || 0
                        const isDone = completed[index]

                        return (
                            <li key={index}
                                className={`bg-raised border rounded-xl p-4 transition
                                    ${isDone ? 'border-success' : 'border-line'}`}>

                                <div className='flex items-start justify-between gap-3'>
                                    <div className='min-w-0'>
                                        <h2 className={`font-semibold truncate
                                            ${isDone ? 'text-ink-muted line-through' : 'text-ink'}`}>
                                            {e.name}
                                        </h2>

                                        {/* Las 3 poses del movimiento, si el ejercicio
                                            viene del catalogo; si no, una mancuerna y
                                            el atajo para buscarle ilustracion. */}
                                        {e.exercise?.slug ? (
                                            <div className='flex items-center gap-1 mt-2'>
                                                {Array.from({ length: e.exercise.frameCount || 3 }).map((_, f) => (
                                                    <ExerciseFrame
                                                        key={f}
                                                        slug={e.exercise.slug}
                                                        index={f + 1}
                                                        frameCount={e.exercise.frameCount || 3}
                                                        size={56}
                                                        tone={isDone ? 'ink' : 'accent'}
                                                    />
                                                ))}
                                            </div>
                                        ) : (
                                            <div className='flex items-center gap-3 mt-2'>
                                                <SinIlustracion nombre={e.name} size={56} apagado={isDone} />
                                                {e.id && (
                                                    <button type='button' onClick={() => setVinculando(index)}
                                                        className='flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-accent transition'>
                                                        <ImagePlus size={14} /> {t('train.findIllustration')}
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                        <div className='flex flex-wrap items-center gap-x-3 gap-y-1 mt-1 text-sm text-ink-muted'>
                                            <span className='tabular-nums'>{formatWeight(e.weight, e.unit)}</span>
                                            <span className='text-ink-faint'>·</span>
                                            <span className='tabular-nums'>{e.series} × {e.repetitions}</span>
                                        </div>
                                        {/* Registrado: lo que hiciste. Si no, con cuanto venias. */}
                                        {registros[index] ? (
                                            <button type='button' onClick={() => abrirRegistro(index)}
                                                className='mt-1.5 flex items-center gap-1.5 text-sm font-medium text-success hover:underline tabular-nums text-left'>
                                                <Check size={15} className='shrink-0' />
                                                {formatSets(pesosHechos(registros[index]), registros[index].unidad)}
                                                <Pencil size={13} className='shrink-0 text-ink-faint' />
                                            </button>
                                        ) : (
                                            <div className='mt-1'>
                                                <LastTime registro={ultimos[e.name]} pesoPlaneado={e.weight} unidadPlan={e.unit} />
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => handleComplete(index)}
                                        aria-label={isDone ? t('train.markUndone') : t('train.markDone')}
                                        className={`shrink-0 p-2 rounded-lg border transition
                                            ${isDone
                                                ? 'bg-success-soft border-success text-success'
                                                : 'border-line text-ink-faint hover:text-ink hover:bg-sunken'}`}>
                                        <Check size={20} />
                                    </button>
                                </div>

                                {/* Progreso de series: puntos + boton grande para el pulgar */}
                                <div className='flex items-center justify-between gap-3 mt-4'>
                                    <div className='flex items-center gap-1.5 flex-wrap'>
                                        {Array.from({ length: total }).map((_, i) => (
                                            <span key={i}
                                                className={`h-2.5 w-2.5 rounded-full transition
                                                    ${i < done ? 'bg-accent' : 'bg-sunken border border-line'}`} />
                                        ))}
                                        <span className='ml-1.5 text-sm tabular-nums text-ink-muted'>
                                            {done}/{total}
                                        </span>
                                    </div>

                                    {/* Series completas pero sin registrar: el boton
                                        pasa a ser "Registrar" para no olvidarlo. */}
                                    {done >= total && total > 0 && !isDone ? (
                                        <button
                                            type='button'
                                            onClick={() => abrirRegistro(index)}
                                            className='px-4 py-2 rounded-lg text-sm font-semibold shrink-0
                                              bg-success text-on-accent hover:opacity-90 transition'
                                        >
                                            {t('track.logNow')}
                                        </button>
                                    ) : (
                                        <button
                                            type='button'
                                            onClick={() => { increment(index); if (autoRest) startTimer() }}
                                            className='px-4 py-2 rounded-lg text-sm font-semibold shrink-0
                                              bg-accent text-on-accent hover:bg-accent-hover transition'
                                        >
                                            + {t('train.set')}
                                        </button>
                                    )}
                                </div>
                            </li>
                        )
                    })}
                </ul>
            ) : exercises.length === 0 ? (
                <p className="text-center text-ink-muted py-12">{t('train.noData')}</p>
            ) : null}

            {/* Cerrar el entrenamiento. Siempre disponible: podes terminar
                aunque no hayas completado todo, y se destaca cuando si lo
                hiciste. */}
            {exercises.length > 0 && (
                <button
                    type="button"
                    onClick={() => setFinishOpen(true)}
                    className={`w-full flex items-center justify-center gap-2 mt-6 px-4 py-3.5
                        rounded-xl font-semibold transition
                        ${doneCount === exercises.length
                            ? 'bg-success text-on-accent hover:opacity-90'
                            : 'border border-line text-ink-muted hover:text-accent hover:border-accent'}`}
                >
                    <Flag size={18} />
                    {t('track.finish')}
                </button>
            )}

            <FinishWorkout
                open={finishOpen}
                onClose={({ guardado }) => {
                    setFinishOpen(false)
                    if (guardado) {
                        borrarBorrador(routine.id)
                        // Al guardar se va al progreso: ahi se ve el efecto en
                        // la racha, que es la recompensa de haber registrado.
                        navigate('/progress')
                    }
                }}
                routine={routine}
                exercises={exercises}
                registros={registros}
                onRegistrar={abrirRegistro}
                startedAt={startedAt}
                notasIniciales={notas}
                onNotas={setNotas}
            />

            <LogExercise
                fila={filaEnEdicion}
                registrado={registrando !== null && Boolean(registros[registrando])}
                ultimo={registrando !== null ? ultimos[exercises[registrando]?.name] : null}
                descanso={isRunning ? reloj : null}
                onChange={setFilaEnEdicion}
                onGuardar={guardarRegistro}
                onQuitar={quitarRegistro}
                onCerrar={cerrarRegistro}
            />

            <ExercisePicker
                open={vinculando !== null}
                initialSearch={vinculando !== null ? exercises[vinculando]?.name : ''}
                onClose={() => setVinculando(null)}
                onSelect={vincular}
            />
        </div>
    )
}
