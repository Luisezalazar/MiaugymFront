import { Check, ArrowLeft, Minus, RotateCcw, Pause, Play, LayoutList, Focus, Flag, Pencil, History, ImagePlus, TrendingUp, X, ArrowLeftRight, Plus } from 'lucide-react'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ExerciseFrame } from '../../component/ExerciseFrame'
import { formatWeight } from '../../services/format'
import { ExerciseFocus } from '../../component/ExerciseFocus'
import { useLang } from '../../context/language'
import { FinishWorkout } from '../../component/FinishWorkout'
import { LastTime } from '../../component/LastTime'
import { useAuth } from '../../context/auth'
import { BASE_URL } from '../../services/apiConfig'
import { useNavigate } from 'react-router-dom'
import { LogExercise } from '../../component/workout/LogExercise'
import { filaDesdePlan, seriesHechas, resumenSeries, marcarSerie, desmarcarUltima } from '../../component/workout/setsModel'
import { sugerirPeso } from '../../component/workout/progresion'
import { avisarFinDeDescanso, pedirPermisoNotificaciones } from '../../services/avisoDescanso'
import { SinIlustracion } from '../../component/ExerciseArt'
import { ExercisePicker } from '../../component/ExercisePicker'
import { CambioDeHoy } from '../../component/workout/CambioDeHoy'
import { aplicarCambios, reemplazoDe, ejercicioSumado, sinIndice } from '../../component/workout/cambios'
import { usePantallaActiva } from '../../services/pantallaActiva'
import { leerBorrador, guardarBorrador, borrarBorrador, firmaDe } from '../../services/workoutDraft'

/*
  Descanso elegido para cada rutina, en segundos (0 = sin cronometro). Se
  elige en el momento de entrenar: antes habia que marcarlo al crear la
  rutina y despues no se podia cambiar sin editarla.
*/
const OPCIONES_DESCANSO = [0, 60, 90, 120, 180]
const claveDescanso = (id) => `miaugym.descanso.${id}`
const leerDescanso = (routine) => {
    const guardado = localStorage.getItem(claveDescanso(routine?.id))
    if (guardado !== null && Number.isFinite(Number(guardado))) return Number(guardado)
    return Number(routine?.duration) || 0
}
const mmss = (seg) => `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`

export const SeeRoutine = () => {

    const location = useLocation()
    const { routine } = location.state || {}
    const { t } = useLang()

    /*
      Copia local de los ejercicios: vincular uno al catalogo desde aca le
      cambia la ilustracion sin volver a cargar la rutina.
    */
    const [plan, setPlan] = useState(() => routine?.routineExercise || [])
    const firma = useMemo(() => firmaDe(routine?.routineExercise || []), [routine])

    /*
      Borrador: si cerraste la app a mitad del entrenamiento, se retoma con lo
      que ya habias registrado. Se lee una sola vez, al entrar.
    */
    const [borrador] = useState(() => (routine ? leerBorrador(routine.id, firma) : null))
    // Lo distinto de hoy: reemplazos (indice -> ejercicio) y sumados al final.
    const [cambios, setCambios] = useState(() => borrador?.cambios || {})
    const [agregados, setAgregados] = useState(() => borrador?.agregados || [])
    const exercises = useMemo(() => aplicarCambios(plan, cambios, agregados), [plan, cambios, agregados])

    const [retomado, setRetomado] = useState(() => Boolean(borrador && Object.keys(borrador.registros || {}).length))

    const [count, setCount] = useState(() => borrador?.count
        ?? exercises.reduce((acc, _, index) => { acc[index] = 0; return acc }, {}))

    // Ejercicios registrados: indice -> fila con el peso de cada serie.
    const [registros, setRegistros] = useState(() => borrador?.registros || {})
    // Series anotadas con "+ Serie" de un ejercicio que todavia no terminaste.
    const [parciales, setParciales] = useState(() => borrador?.parciales || {})
    const [notas, setNotas] = useState(() => borrador?.notas || '')

    // Un ejercicio esta hecho cuando lo registraste, no antes.
    const completed = useMemo(
        () => Object.fromEntries(exercises.map((_, i) => [i, Boolean(registros[i])])),
        [exercises, registros])

    // Panel de registro abierto: indice del ejercicio y la fila en edicion.
    const [registrando, setRegistrando] = useState(null)
    const [filaEnEdicion, setFilaEnEdicion] = useState(null)
    // Numero de serie (desde 1) cuando el panel se abrio con "+ Serie";
    // null cuando se abrio con el tilde para registrar el ejercicio entero.
    const [serieActual, setSerieActual] = useState(null)

    const [descanso, setDescansoState] = useState(() => leerDescanso(routine))
    const [timeLeft, setTimeLeft] = useState(() => leerDescanso(routine))
    const [isRunning, setIsRunning] = useState(false)
    const timeRef = useRef(null)
    // Momento en que termina el descanso en curso. Se cuenta contra el reloj y
    // no restando de a un segundo: con el celular bloqueado el navegador
    // frena los intervalos y el cronometro se atrasaba.
    const finRef = useRef(null)
    const audioRef = useRef(null)

    // "¡A la próxima serie!" en pantalla cuando termina el descanso.
    const [descansoListo, setDescansoListo] = useState(false)

    const elegirDescanso = (seg) => {
        // El permiso para avisar con la pantalla apagada solo se puede pedir
        // despues de un toque: este es el momento natural.
        if (seg > 0) pedirPermisoNotificaciones()
        localStorage.setItem(claveDescanso(routine.id), String(seg))
        setDescansoState(seg)
        setIsRunning(false)
        setTimeLeft(seg)
    }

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

    const { getToken, authFetch } = useAuth()
    usePantallaActiva(Boolean(routine))
    // Ultimo registro de cada ejercicio, para saber con cuanto venias.
    const [ultimos, setUltimos] = useState({})
    const [finishOpen, setFinishOpen] = useState(false)
    // Se fija una sola vez al montar: es cuando empezaste el entrenamiento
    // (o el del borrador, si se retoma).
    const [startedAt, setStartedAt] = useState(() => borrador?.startedAt || new Date().toISOString())
    const navigate = useNavigate()

    /* ---------- Sugerencia de peso ---------- */
    // Sugerencias descartadas con "Ahora no", por indice.
    const [descartadas, setDescartadas] = useState({})
    const [subiendo, setSubiendo] = useState(null)

    const subirPeso = async (index, peso) => {
        const e = exercises[index]
        const token = getToken()
        if (!token || !e?.id) return
        setSubiendo(index)
        try {
            const r = await authFetch(`${BASE_URL}/routineExercise/updateWeight/${e.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ weight: peso }),
            })
            if (!r.ok) return
            const actualizado = await r.json()
            setPlan(prev => prev.map((x, i) => (i === index ? { ...x, weight: actualizado.weight } : x)))
        } catch (err) {
            console.error('Error actualizando el peso:', err)
        } finally {
            setSubiendo(null)
        }
    }

    /* Abre el panel para registrar (o corregir) un ejercicio. */
    const abrirRegistro = (index, contador = count[index] || 0) => {
        const e = exercises[index]
        const fila = registros[index] || parciales[index] || filaDesdePlan(e, contador, ultimos[e.name])
        setRegistrando(index)
        setSerieActual(null)
        setFilaEnEdicion(fila)
    }

    const cerrarPanel = useCallback(() => {
        setRegistrando(null)
        setFilaEnEdicion(null)
        setSerieActual(null)
    }, [])

    const guardarRegistro = () => {
        setRegistros(prev => ({ ...prev, [registrando]: filaEnEdicion }))
        setParciales(prev => { const { [registrando]: _x, ...resto } = prev; return resto })
        cerrarPanel()
    }

    // Guardar solo la serie recien hecha: el ejercicio sigue abierto.
    const guardarSerie = () => {
        setParciales(prev => ({ ...prev, [registrando]: filaEnEdicion }))
        cerrarPanel()
    }

    /*
      Cerrar el panel de una serie (tocando afuera o la X) la deja anotada
      igual, con lo que se ve: la serie ya la hiciste.
    */
    const cerrarRegistro = useCallback(() => {
        if (serieActual !== null && registrando !== null && filaEnEdicion) {
            setParciales(prev => ({ ...prev, [registrando]: filaEnEdicion }))
        }
        cerrarPanel()
    }, [serieActual, registrando, filaEnEdicion, cerrarPanel])

    const quitarRegistro = () => {
        setRegistros(prev => {
            const { [registrando]: _quitado, ...resto } = prev
            return resto
        })
        cerrarPanel()
    }

    /*
      "+ Serie": cuenta la serie y abre el panel para anotar con que peso y
      cuantas repeticiones la hiciste. Con la ultima planeada, el boton
      principal registra el ejercicio entero.
    */
    const increment = (index) => {
        if (registros[index]) { abrirRegistro(index); return }
        const e = exercises[index]
        const n = (count[index] || 0) + 1
        setCount(prev => ({ ...prev, [index]: n }))

        // Primera serie: del plan con solo esa marcada. Siguientes: sobre lo
        // que ya anotaste, marcando la nueva.
        const fila = parciales[index]
            ? marcarSerie(parciales[index], n)
            : filaDesdePlan(e, n, ultimos[e.name])
        setRegistrando(index)
        setSerieActual(n)
        setFilaEnEdicion(fila)
    };

    /*
      "−": resta la ultima serie, por si tocaste "+ Serie" de mas. Si el
      ejercicio ya estaba registrado, vuelve a quedar en curso con una serie
      menos: asi se corrige tambien haberlo dado por terminado sin querer.
    */
    const decrement = (index) => {
        const reg = registros[index]
        const base = reg || parciales[index]
        const n = reg ? seriesHechas(reg) : (count[index] || 0)
        if (n <= 0) return
        const restante = n - 1
        setCount(prev => ({ ...prev, [index]: restante }))
        if (reg) setRegistros(prev => { const { [index]: _x, ...resto } = prev; return resto })
        setParciales(prev => {
            if (!base || restante === 0) { const { [index]: _x, ...resto } = prev; return resto }
            return { ...prev, [index]: desmarcarUltima(base) }
        })
    }

    /*
      Desde el panel de una serie recien sumada: no la hiciste. No se anota
      y se corta el descanso que arranco con ella.
    */
    const deshacerSerie = () => {
        if (registrando === null) return
        setCount(prev => ({ ...prev, [registrando]: Math.max(0, (prev[registrando] || 0) - 1) }))
        setIsRunning(false)
        setTimeLeft(descanso)
        setDescansoListo(false)
        cerrarPanel()
    }

    const handleComplete = (index) => abrirRegistro(index)

    /* Empezar de cero: descarta el borrador retomado. */
    const descartarBorrador = () => {
        borrarBorrador(routine.id)
        setRegistros({})
        setParciales({})
        setNotas('')
        setCambios({})
        setAgregados([])
        setCount(plan.reduce((acc, _, i) => { acc[i] = 0; return acc }, {}))
        setStartedAt(new Date().toISOString())
        setRetomado(false)
    }

    // Cada cambio se guarda en el borrador. Si deshiciste todo, se borra: si
    // no, al volver aparecia lo que habias deshecho.
    useEffect(() => {
        if (!routine) return
        const hayAlgo = Object.keys(registros).length > 0 || notas || Object.values(count).some(Boolean)
            || Object.keys(cambios).length > 0 || agregados.length > 0
        if (!hayAlgo) { borrarBorrador(routine.id); return }
        guardarBorrador(routine.id, { firma, startedAt, registros, parciales, count, notas, cambios, agregados })
    }, [routine, firma, startedAt, registros, parciales, count, notas, cambios, agregados])

    /* ---------- Cambiar o sumar un ejercicio, solo por hoy ---------- */
    // Selector abierto: indice del que se cambia, 'sumar', o null.
    const [eligiendo, setEligiendo] = useState(null)
    const aCambiar = typeof eligiendo === 'number' ? exercises[eligiendo] : null
    const cerrarSelector = useCallback(() => setEligiendo(null), [])

    const elegirDeHoy = (ex) => {
        const ultimo = ultimos[ex.name]
        if (eligiendo === 'sumar') {
            setAgregados(prev => [...prev, ejercicioSumado(ex, ultimo)])
        } else if (eligiendo < plan.length) {
            // Siempre contra el de la rutina: cambiar dos veces y volver
            // atras deja el original, no el del medio.
            setCambios(prev => ({ ...prev, [eligiendo]: reemplazoDe(plan[eligiendo], ex, ultimo) }))
        } else {
            const i = eligiendo - plan.length
            setAgregados(prev => prev.map((x, k) => (k === i ? ejercicioSumado(ex, ultimo) : x)))
        }
    }

    // Solo se ofrece sin series anotadas: no hay nada hecho que perder.
    const deshacerCambio = (index) => {
        if (index < plan.length) {
            setCambios(prev => { const { [index]: _x, ...resto } = prev; return resto })
            return
        }
        setAgregados(prev => prev.filter((_, k) => k !== index - plan.length))
        setCount(prev => sinIndice(prev, index))
        setRegistros(prev => sinIndice(prev, index))
        setParciales(prev => sinIndice(prev, index))
    }

    /* ---------- Vincular con el catalogo ---------- */
    const [vinculando, setVinculando] = useState(null)

    const vincular = async (ex) => {
        const index = vinculando
        const e = exercises[index]
        const token = getToken()
        if (!token || !e?.id) return
        try {
            const r = await authFetch(`${BASE_URL}/routineExercise/linkExercise/${e.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ exerciseId: ex.id }),
            })
            if (!r.ok) return
            const actualizado = await r.json()
            setPlan(prev => prev.map((x, i) => (i === index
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

    /*
      Arranca (o reinicia) el descanso. Sin cronometro elegido no hace nada:
      si no lo pediste, no vibra.
    */
    const startTimer = () => {
        if (!descanso) return
        // El audio solo se puede preparar con un toque del usuario: este es.
        if (!('vibrate' in navigator) && !audioRef.current && window.AudioContext) {
            audioRef.current = new window.AudioContext()
        }
        setTimeLeft(descanso)
        finRef.current = Date.now() + descanso * 1000
        setDescansoListo(false)
        setIsRunning(true)
    }

    const pausarOReanudar = () => {
        if (isRunning) {
            setIsRunning(false)
            return
        }
        const desde = timeLeft > 0 ? timeLeft : descanso
        if (!desde) return
        setTimeLeft(desde)
        finRef.current = Date.now() + desde * 1000
        setIsRunning(true)
    }

    useEffect(() => {
        if (!isRunning) return
        if ("vibrate" in navigator) {
            navigator.vibrate(50)
        }

        const tick = () => {
            const restante = Math.max(0, Math.ceil((finRef.current - Date.now()) / 1000))
            setTimeLeft(restante)
            if (restante <= 0) {
                clearInterval(timeRef.current)
                timeRef.current = null
                setIsRunning(false)
                setDescansoListo(true)
                avisarFinDeDescanso({ audio: audioRef, titulo: t('train.restDoneTitle'), texto: t('train.restDoneText') })
            }
        }
        tick()
        timeRef.current = setInterval(tick, 250)
        // Ademas un timeout justo al final: con la app de fondo el navegador
        // frena el intervalo, pero un aviso unico llega a horario.
        const alFinal = setTimeout(tick, Math.max(0, finRef.current - Date.now()) + 50)

        return () => {
            clearTimeout(alFinal)
            if (timeRef.current) {
                clearInterval(timeRef.current)
                timeRef.current = null
            }
        }
        // t solo arma el texto del aviso; el efecto depende del cronometro.
        // eslint-disable-next-line react-hooks/exhaustive-deps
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
                    setPlan(actual.routineExercise)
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
                <h1 className="text-lg font-display text-ink">{t('train.notFound')}</h1>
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
    const restProgress = descanso ? (timeLeft / descanso) * 100 : 0
    const reloj = mmss(timeLeft)
    // Lo registrado, en texto corto: "60×10 · 60×9 kg" o "3×12 reps".
    const resumen = (fila) => resumenSeries(fila) || t('track.setsDoneN', { n: seriesHechas(fila) })

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">

            {/* Encabezado */}
            <div className="flex items-start justify-between gap-4 mb-5">
                <div className="min-w-0">
                    <Link to="/myRoutine"
                        className="inline-flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink transition mb-2">
                        <ArrowLeft size={16} /> {t('nav.myRoutine')}
                    </Link>
                    <h1 className='text-2xl sm:text-3xl font-display truncate'>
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
                        <div className="text-2xl font-display text-ink">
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

            {/* Descanso. Con un tiempo elegido queda pegado arriba, legible a un
                brazo de distancia, y arranca solo al sumar una serie. Sin
                tiempo es una fila chica: no vibra ni molesta. */}
            <div className={`${descanso ? 'sticky top-16 z-30 p-4' : 'px-4 py-3'} mb-5 bg-raised border rounded-xl transition
                ${descansoListo ? 'border-success' : 'border-line'}`}>
                {/* Fin del descanso: se ve aunque no mires el reloj. */}
                {descansoListo && !isRunning && (
                    <button type="button" onClick={() => setDescansoListo(false)} role="status"
                        className="w-full mb-3 px-3 py-2 rounded-lg bg-success-soft text-success font-semibold text-sm text-left">
                        {t('train.restDoneTitle')} {t('train.restDoneText')}
                    </button>
                )}
                {descanso > 0 && (
                    <div className="flex items-center justify-between gap-4 mb-3">
                        <div>
                            <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{t('train.rest')}</div>
                            <div
                                className={`text-4xl sm:text-5xl font-mono font-bold tabular-nums leading-none mt-1
                                    ${isRunning ? 'text-accent' : 'text-ink'}`}
                                translate="no"
                            >
                                {reloj}
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => { setIsRunning(false); setTimeLeft(descanso); setDescansoListo(false) }}
                                aria-label={t('train.resetTimer')}
                                className='p-2.5 rounded-lg border border-line text-ink-muted
                                  hover:text-ink hover:bg-sunken transition'>
                                <RotateCcw size={20} />
                            </button>
                            <button
                                onClick={pausarOReanudar}
                                aria-label={isRunning ? t('train.pauseTimer') : t('train.resumeTimer')}
                                className='p-2.5 rounded-lg bg-accent text-on-accent hover:bg-accent-hover transition'>
                                {isRunning ? <Pause size={20} /> : <Play size={20} />}
                            </button>
                        </div>
                    </div>
                )}

                {/* Elegir el descanso: sin cronometro o un tiempo. Mientras corre
                    se esconde, para que la tarjeta pegada ocupe poco. */}
                {!isRunning && (
                <div className="flex items-center gap-2 flex-wrap">
                    {!descanso && (
                        <span className="text-sm font-medium text-ink mr-1">{t('train.rest')}</span>
                    )}
                    <div role="radiogroup" aria-label={t('train.restPick')} className="flex flex-wrap gap-1.5">
                        {OPCIONES_DESCANSO.map(seg => (
                            <button
                                key={seg}
                                type="button"
                                role="radio"
                                aria-checked={descanso === seg}
                                onClick={() => elegirDescanso(seg)}
                                className={`px-2.5 py-1 rounded-full text-xs font-semibold tabular-nums border transition
                                    ${descanso === seg
                                        ? 'bg-accent border-accent text-on-accent'
                                        : 'border-line text-ink-muted hover:text-ink hover:border-ink-muted'}`}
                            >
                                {seg === 0 ? t('train.restNone') : mmss(seg)}
                            </button>
                        ))}
                    </div>
                </div>
                )}
                {!descanso && (
                    <p className="text-xs text-ink-faint mt-2">{t('train.restHint')}</p>
                )}

                {descanso > 0 && (
                    <>
                        {/* Interruptor del descanso automatico */}
                        {!isRunning && <label className="flex items-center gap-2 mt-3 text-xs text-ink-muted cursor-pointer">
                            <input
                                type="checkbox"
                                checked={autoRest}
                                onChange={toggleAutoRest}
                                className="accent-current text-accent"
                            />
                            {t('train.autoRest')}
                        </label>}

                        {/* Barra que vacia: se lee el descanso restante sin leer numeros */}
                        <div className="h-1 w-full bg-sunken rounded-full overflow-hidden mt-3">
                            <div className="h-full bg-accent transition-all duration-300 ease-linear"
                                style={{ width: `${restProgress}%` }} />
                        </div>
                    </>
                )}
            </div>

            {/* Vista de enfoque: un ejercicio por pantalla */}
            {view === 'focus' && exercises.length > 0 && (
                <ExerciseFocus
                    exercises={exercises}
                    count={count}
                    completed={completed}
                    onIncrement={(i) => { increment(i); if (autoRest) startTimer() }}
                    onDecrement={decrement}
                    onToggleComplete={handleComplete}
                    ultimos={ultimos}
                    registros={registros}
                    onVincular={setVinculando}
                    onCambiar={setEligiendo}
                    onDeshacerCambio={deshacerCambio}
                />
            )}

            {/* Ejercicios: tarjetas en vez de tabla, sin scroll horizontal en el gimnasio */}
            {view === 'list' && exercises.length > 0 ? (
                <ul className='space-y-3'>
                    {exercises.map((e, index) => {
                        const isDone = completed[index]
                        // Registrado con el tilde (sin usar "+ Serie"): los puntos
                        // muestran las series que anotaste, no quedan en 0.
                        const done = isDone ? seriesHechas(registros[index]) : (count[index] || 0)
                        const total = Math.max(parseInt(e.series) || 0, done)
                        const sugerencia = e.id && !isDone && !descartadas[index] && sugerirPeso(e, ultimos[e.name])

                        return (
                            <li key={index}
                                className={`bg-raised border rounded-xl p-4 transition
                                    ${isDone ? 'border-success' : 'border-line'}`}>

                                <div className='flex items-start justify-between gap-3'>
                                    <div className='min-w-0'>
                                        <h2 className={`font-display text-lg truncate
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
                                                        className={isDone ? 'opacity-40' : ''}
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
                                            {formatWeight(e.weight, e.unit) && (
                                                <>
                                                    <span className='tabular-nums'>{formatWeight(e.weight, e.unit)}</span>
                                                    <span className='text-ink-faint'>·</span>
                                                </>
                                            )}
                                            <span className='tabular-nums'>{e.series} × {e.repetitions}</span>
                                        </div>
                                        {/* Registrado: lo que hiciste. Si no, con cuanto venias. */}
                                        {registros[index] ? (
                                            <button type='button' onClick={() => abrirRegistro(index)}
                                                className='mt-1.5 flex items-center gap-1.5 text-sm font-medium text-success hover:underline tabular-nums text-left'>
                                                <Check size={15} className='shrink-0' />
                                                {resumen(registros[index])}
                                                <Pencil size={13} className='shrink-0 text-ink-faint' />
                                            </button>
                                        ) : (
                                            <div className='mt-1'>
                                                <LastTime registro={ultimos[e.name]} pesoPlaneado={e.weight} unidadPlan={e.unit} />
                                            </div>
                                        )}
                                        <div className='mt-1'>
                                            <CambioDeHoy ejercicio={e}
                                                onDeshacer={done === 0 && !isDone ? () => deshacerCambio(index) : null} />
                                        </div>
                                        {/* La vez pasada pudiste mas: subir el plan con un toque. */}
                                        {sugerencia && (
                                            <div className='mt-2 flex items-center gap-2 flex-wrap'>
                                                <button
                                                    type='button'
                                                    disabled={subiendo === index}
                                                    onClick={() => subirPeso(index, sugerencia.peso)}
                                                    className='inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold
                                                        bg-success-soft text-success border border-success hover:opacity-90 transition disabled:opacity-50'
                                                >
                                                    <TrendingUp size={14} />
                                                    {t('train.raiseTo', { peso: formatWeight(sugerencia.peso, e.unit) })}
                                                </button>
                                                <span className='text-xs text-ink-faint'>
                                                    {t(sugerencia.motivo === 'reps' ? 'train.raiseWhyReps' : 'train.raiseWhyHeavier')}
                                                </span>
                                                <button
                                                    type='button'
                                                    onClick={() => setDescartadas(prev => ({ ...prev, [index]: true }))}
                                                    aria-label={t('train.raiseDismiss')}
                                                    title={t('train.raiseDismiss')}
                                                    className='p-1 rounded text-ink-faint hover:text-ink transition'
                                                >
                                                    <X size={14} />
                                                </button>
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

                                    <div className='flex items-center gap-2 shrink-0'>
                                    {/* Maquina ocupada: otro ejercicio, solo por hoy. */}
                                    {done === 0 && !isDone && (
                                        <button
                                            type='button'
                                            onClick={() => setEligiendo(index)}
                                            className='flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium
                                              border border-line text-ink-muted hover:text-ink hover:bg-sunken transition'
                                        >
                                            <ArrowLeftRight size={16} /> {t('swap.change')}
                                        </button>
                                    )}
                                    {done > 0 && (
                                        <button
                                            type='button'
                                            onClick={() => decrement(index)}
                                            aria-label={t('train.undoSet')}
                                            title={t('train.undoSet')}
                                            className='p-2 rounded-lg border border-line text-ink-muted
                                              hover:text-ink hover:bg-sunken transition'
                                        >
                                            <Minus size={18} />
                                        </button>
                                    )}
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
                                </div>
                            </li>
                        )
                    })}
                </ul>
            ) : exercises.length === 0 ? (
                <p className="text-center text-ink-muted py-12">{t('train.noData')}</p>
            ) : null}

            {exercises.length > 0 && (
                <button
                    type="button"
                    onClick={() => setEligiendo('sumar')}
                    className="w-full flex items-center justify-center gap-2 mt-3 px-4 py-3 rounded-xl text-sm font-medium
                        border border-dashed border-line text-ink-muted hover:text-ink hover:border-ink-muted transition"
                >
                    <Plus size={16} /> {t('swap.add')}
                </button>
            )}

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
                onClose={({ guardado, cierre }) => {
                    setFinishOpen(false)
                    if (guardado) {
                        borrarBorrador(routine.id)
                        // replace: "atras" no tiene que volver a una rutina ya
                        // guardada, que arrancaria de cero.
                        navigate('/workoutDone', { replace: true, state: { cierre } })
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
                serie={serieActual}
                ultimaPlaneada={serieActual !== null && serieActual >= (parseInt(exercises[registrando]?.series) || 0)}
                onGuardarSerie={guardarSerie}
                ultimo={registrando !== null ? ultimos[exercises[registrando]?.name] : null}
                descanso={isRunning ? reloj : null}
                onChange={setFilaEnEdicion}
                onGuardar={guardarRegistro}
                onQuitar={quitarRegistro}
                onDeshacerSerie={deshacerSerie}
                onCerrar={cerrarRegistro}
            />

            <ExercisePicker
                open={vinculando !== null}
                initialSearch={vinculando !== null ? exercises[vinculando]?.name : ''}
                onClose={() => setVinculando(null)}
                onSelect={vincular}
            />

            <ExercisePicker
                open={eligiendo !== null}
                titulo={aCambiar ? t('swap.title', { nombre: aCambiar.name }) : t('swap.add')}
                ayuda={t('swap.onlyToday')}
                // Sin musculo conocido (escrito a mano) se busca por el nombre.
                initialSearch={aCambiar && !aCambiar.exercise?.primaryMuscle ? aCambiar.name : ''}
                initialMuscle={aCambiar?.exercise?.primaryMuscle || ''}
                parecidoA={aCambiar?.name || ''}
                excluir={exercises.map(x => x.exerciseId).filter(Boolean)}
                permitirTexto
                onClose={cerrarSelector}
                onSelect={elegirDeHoy}
            />
        </div>
    )
}
