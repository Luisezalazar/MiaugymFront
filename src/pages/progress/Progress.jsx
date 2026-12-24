import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Trophy, CalendarDays, Dumbbell, Medal, BarChart3, Trash2, StickyNote, ChevronDown, Pencil, X, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { fechaLocal, sumarDias, diaDeSemana } from '../../services/localDate'
import { ProgressChart } from '../../component/ProgressChart'
import { formatSets, formatWeight } from '../../services/format'
import { EditWorkout } from '../../component/workout/EditWorkout'

const SEMANAS = 20   // ~5 meses: entra en una pantalla sin scroll horizontal en desktop

/*
  Calendario de constancia.

  Una columna por semana, una celda por dia, como un mapa de calor. Se arma
  hacia atras desde hoy para que la ultima columna sea siempre la semana en
  curso: asi el ojo cae primero en lo reciente, que es lo que importa.
*/
const construirCalendario = (hoy) => {
    // Retroceder hasta el domingo de la semana actual para alinear las filas.
    const finSemana = sumarDias(hoy, 6 - diaDeSemana(hoy))
    const dias = []
    for (let i = SEMANAS * 7 - 1; i >= 0; i--) {
        dias.push(sumarDias(finSemana, -i))
    }
    const semanas = []
    for (let i = 0; i < dias.length; i += 7) semanas.push(dias.slice(i, i + 7))
    return semanas
}

export const Progress = () => {
    const { getToken } = useAuth()
    const { t, lang } = useLang()

    const [stats, setStats] = useState(null)
    const [sessions, setSessions] = useState([])
    const [cargando, setCargando] = useState(true)
    const [records, setRecords] = useState({ records: [], volumeByMuscle: [], totalVolume: 0 })
    // Ejercicio cuyo grafico esta abierto, con su historial ya cargado.
    const [abierto, setAbierto] = useState(null)
    const [historial, setHistorial] = useState([])
    // Entrenamiento que se esta editando (null = ninguno).
    const [editando, setEditando] = useState(null)
    // Dia tocado en el calendario: el historial muestra solo ese dia.
    const [diaElegido, setDiaElegido] = useState(null)
    const [mostrar, setMostrar] = useState(15)
    // Borrar es en dos pasos dentro de la tarjeta, sin el confirm() del navegador.
    const [confirmando, setConfirmando] = useState(null)
    // Lo ultimo que se borro, para poder deshacerlo un rato.
    const [borrada, setBorrada] = useState(null)
    const [restaurando, setRestaurando] = useState(false)
    const historialRef = useRef(null)
    const calendarioRef = useRef(null)

    const hoy = useMemo(() => fechaLocal(), [])
    const semanas = useMemo(() => construirCalendario(hoy), [hoy])

    /*
      Carga todo junto. Se reusa despues de editar o borrar un entrenamiento,
      porque eso mueve la racha, los puntos, los records y el volumen.
    */
    const cargar = useCallback(({ silencioso = false } = {}) => {
        const token = getToken()
        if (!token) return Promise.resolve()

        const headers = { Authorization: `Bearer ${token}` }
        if (!silencioso) setCargando(true)

        return Promise.all([
            // today va como parametro: el servidor esta en UTC y no puede
            // saber si la racha del usuario sigue viva.
            fetch(`${BASE_URL}/session/getStats?today=${hoy}`, { headers }).then(r => r.ok ? r.json() : null),
            fetch(`${BASE_URL}/session/getSessions?from=${sumarDias(hoy, -SEMANAS * 7)}`, { headers }).then(r => r.ok ? r.json() : []),
            fetch(`${BASE_URL}/session/getRecords`, { headers }).then(r => r.ok ? r.json() : null),
        ])
            .then(([s, ses, rec]) => {
                setStats(s)
                setSessions(Array.isArray(ses) ? ses : [])
                if (rec) setRecords(rec)
            })
            .catch(err => console.error('Error cargando el progreso:', err))
            .finally(() => setCargando(false))
    }, [getToken, hoy])

    useEffect(() => { cargar() }, [cargar])

    const cerrarEdicion = useCallback(({ guardado, borrada: sesionBorrada }) => {
        setEditando(null)
        if (sesionBorrada) {
            setSessions(prev => prev.filter(x => x.id !== sesionBorrada.id))
            setBorrada(sesionBorrada)
        }
        if (guardado || sesionBorrada) cargar({ silencioso: true })
    }, [cargar])

    /*
      En el celular el calendario no entra entero y se desplaza de costado.
      Arranca mostrando la semana actual (a la derecha), que es la que
      importa; antes arrancaba en la de hace cinco meses.
    */
    useEffect(() => {
        const el = calendarioRef.current
        if (el && !cargando) el.scrollLeft = el.scrollWidth
    }, [cargando])

    // El aviso de "Deshacer" se va solo a los 10 segundos.
    useEffect(() => {
        if (!borrada) return
        const id = setTimeout(() => setBorrada(null), 10000)
        return () => clearTimeout(id)
    }, [borrada])

    // Dia -> cantidad de series, para graduar la intensidad del color.
    const porDia = useMemo(() => {
        const mapa = {}
        for (const s of sessions) {
            const series = (s.logs || []).reduce((n, l) => n + (l.completedSets || 0), 0)
            mapa[s.localDate] = (mapa[s.localDate] || 0) + series
        }
        return mapa
    }, [sessions])

    // Dias que pasaste a otro o dejaste libres: se marcan en el calendario.
    const cambiados = useMemo(
        () => new Map((stats?.cambios || []).filter(c => c.date <= hoy && c.date >= semanas[0][0]).map(c => [c.date, c])),
        [stats, hoy, semanas])

    /* Abre el grafico de un ejercicio, pidiendo su historial una sola vez. */
    const verProgresion = async (nombre) => {
        if (abierto === nombre) { setAbierto(null); return }
        setAbierto(nombre)
        setHistorial([])
        const token = getToken()
        if (!token) return
        try {
            const r = await fetch(
                `${BASE_URL}/session/getExerciseHistory?name=${encodeURIComponent(nombre)}`,
                { headers: { Authorization: `Bearer ${token}` } })
            setHistorial(r.ok ? await r.json() : [])
        } catch (err) {
            console.error('Error cargando la progresion:', err)
        }
    }

    const borrarSesion = async (sesion) => {
        const token = getToken()
        if (!token) return
        try {
            const r = await fetch(`${BASE_URL}/session/deleteSession/${sesion.id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            })
            if (!r.ok) return
            // Se saca ya de la lista y se recarga el resto: borrar una sesion
            // mueve racha, puntos y volumen.
            setConfirmando(null)
            setSessions(prev => prev.filter(x => x.id !== sesion.id))
            setBorrada(sesion)
            await cargar({ silencioso: true })
        } catch (err) {
            console.error('Error borrando la sesion:', err)
        }
    }

    /*
      Deshacer: se vuelve a guardar con los mismos datos (dia, rutina, nota y
      ejercicios). Queda con otro id, pero para la racha y el historial es el
      mismo entrenamiento.
    */
    const deshacerBorrado = async () => {
        const token = getToken()
        if (!token || !borrada) return
        setRestaurando(true)
        try {
            const r = await fetch(`${BASE_URL}/session/finishSession`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({
                    routineId: borrada.routineId,
                    routineName: borrada.routineName,
                    localDate: borrada.localDate,
                    startedAt: borrada.startedAt,
                    notes: borrada.notes,
                    logs: borrada.logs,
                }),
            })
            if (r.ok) {
                setBorrada(null)
                await cargar({ silencioso: true })
            }
        } catch (err) {
            console.error('Error deshaciendo el borrado:', err)
        } finally {
            setRestaurando(false)
        }
    }

    const elegirDia = (dia) => {
        setDiaElegido(actual => (actual === dia ? null : dia))
        setConfirmando(null)
        // En el celular el historial queda abajo: se lleva la vista hasta ahi.
        requestAnimationFrame(() => historialRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }

    const fechaLarga = (dia) => new Date(`${dia}T12:00:00`).toLocaleDateString(
        lang === 'es' ? 'es-AR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })

    const visibles = diaElegido
        ? sessions.filter(s => s.localDate === diaElegido)
        : sessions.slice(0, mostrar)

    const intensidad = (series) => {
        if (!series) return 'bg-sunken border border-line'
        if (series < 6) return 'bg-accent/30'
        if (series < 12) return 'bg-accent/60'
        return 'bg-accent'
    }

    const tarjetas = [
        { icon: Flame, valor: stats?.rachaActual ?? 0, etiqueta: t('track.currentStreak'), destacada: true },
        { icon: Trophy, valor: stats?.rachaMaxima ?? 0, etiqueta: t('track.bestStreak') },
        { icon: CalendarDays, valor: stats?.diasEntrenados ?? 0, etiqueta: t('track.daysTrained') },
        { icon: Dumbbell, valor: stats?.seriesTotales ?? 0, etiqueta: t('track.totalSets') },
    ]

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-display">{t('track.title')}</h1>
                    <p className="text-sm text-ink-muted mt-1">{t('track.subtitle')}</p>
                </div>

                {/* Los puntos son decorativos: miden constancia, no desbloquean nada */}
                <div className="text-right">
                    <div className="text-3xl font-display text-ink">
                        {stats?.puntos ?? 0}
                    </div>
                    <div className="text-xs text-ink-muted">{t('track.points')}</div>
                </div>
            </div>

            {/* Resumen */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {tarjetas.map((tarjeta) => {
                    const { valor, etiqueta, destacada } = tarjeta
                    // Como variable (no parametro destructurado) queda cubierta
                    // por el varsIgnorePattern '^[A-Z_]', porque ESLint no ve
                    // el uso dentro de JSX.
                    const Icono = tarjeta.icon
                    return (
                    <div key={etiqueta}
                        className={`rounded-xl p-4 border
                            ${destacada && valor > 0 ? 'bg-streak-soft border-transparent' : 'bg-raised border-line'}`}>
                        <Icono size={18} className={destacada && valor > 0 ? 'text-streak' : 'text-ink-faint'} />
                        <div className="text-2xl font-display mt-2 text-ink">{valor}</div>
                        <div className="text-xs text-ink-muted mt-0.5">{etiqueta}</div>
                    </div>
                    )
                })}
            </div>

            {stats && !stats.entrenoHoy && stats.rachaActual > 0 && (
                stats.hoyDescanso ? (
                    <p className="mt-4 text-sm text-ink-muted flex items-center gap-2">
                        <Flame size={16} className="shrink-0 text-streak" />
                        {t('track.restDay', { n: stats.rachaActual })}
                    </p>
                ) : (
                    <p className="mt-4 text-sm text-streak flex items-center gap-2">
                        <Flame size={16} className="shrink-0" />
                        {t('track.keepStreak', { n: stats.rachaActual })}
                    </p>
                )
            )}

            {/* Calendario */}
            <section className="mt-8">
                <h2 className="font-display text-lg text-ink mb-3">{t('track.calendar')}</h2>
                <div className="bg-raised border border-line rounded-xl p-4">
                    {/* Solo la grilla se desplaza: la leyenda queda fija y legible. */}
                    <div ref={calendarioRef} className="overflow-x-auto p-0.5 -m-0.5">
                    <div className="flex gap-1 min-w-min">
                        {semanas.map((semana, i) => (
                            <div key={i} className="flex flex-col gap-1">
                                {semana.map((dia) => {
                                    const series = porDia[dia] || 0
                                    const futuro = dia > hoy
                                    const cambio = cambiados.get(dia)
                                    const clases = `h-3.5 w-3.5 rounded-sm transition
                                        ${futuro ? 'opacity-0' : cambio ? 'border border-dashed border-ink-muted' : intensidad(series)}
                                        ${dia === diaElegido ? 'ring-2 ring-ink' : dia === hoy ? 'ring-1 ring-ink-faint' : ''}`
                                    // Solo los dias entrenados se pueden tocar: abren ese dia en el historial.
                                    if (dia in porDia) {
                                        return (
                                            <button
                                                key={dia}
                                                type="button"
                                                onClick={() => elegirDia(dia)}
                                                aria-pressed={dia === diaElegido}
                                                aria-label={`${fechaLarga(dia)} · ${series} ${t('track.sets')}`}
                                                title={`${dia} · ${series} ${t('track.sets')}`}
                                                className={`${clases} hover:ring-2 hover:ring-accent cursor-pointer`}
                                            />
                                        )
                                    }
                                    return (
                                        <div
                                            key={dia}
                                            title={!cambio ? dia : `${dia} · ${cambio.movedTo ? t('day.movedTo', { a: fechaLarga(cambio.movedTo) }) : t('day.free')}`}
                                            className={clases}
                                        />
                                    )
                                })}
                            </div>
                        ))}
                    </div>
                    </div>

                    <div className="flex items-center gap-2 mt-3 text-xs text-ink-faint">
                        <span>{t('track.less')}</span>
                        <span className="h-3 w-3 rounded-sm bg-sunken border border-line" />
                        <span className="h-3 w-3 rounded-sm bg-accent/30" />
                        <span className="h-3 w-3 rounded-sm bg-accent/60" />
                        <span className="h-3 w-3 rounded-sm bg-accent" />
                        <span>{t('track.more')}</span>
                        {cambiados.size > 0 && (
                            <span className="flex items-center gap-1.5 ml-3">
                                <span className="h-3 w-3 rounded-sm border border-dashed border-ink-muted" /> {t('day.legend')}
                            </span>
                        )}
                    </div>
                    <p className="mt-2 text-xs text-ink-faint">{t('track.calendarHint')}</p>
                </div>
            </section>

            {/* Récords y volumen por músculo */}
            {records.records.length > 0 && (
                <section className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4">

                    <div>
                        <h2 className="font-display text-lg text-ink mb-3 flex items-center gap-2">
                            <Medal size={18} className="text-ink-muted" /> {t('track.records')}
                        </h2>
                        <ul className="space-y-2">
                            {records.records.slice(0, 8).map((r) => (
                                <li key={r.name} className="bg-raised border border-line rounded-xl overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => verProgresion(r.name)}
                                        aria-expanded={abierto === r.name}
                                        className="w-full flex items-center justify-between gap-3 p-3 text-left
                                            hover:bg-sunken transition"
                                    >
                                        <div className="min-w-0">
                                            <div className="font-medium text-ink truncate">{r.name}</div>
                                            <div className="text-xs text-ink-faint mt-0.5">
                                                {new Date(`${r.localDate}T12:00:00`).toLocaleDateString(
                                                    lang === 'es' ? 'es-AR' : 'en-US',
                                                    { day: 'numeric', month: 'short', year: 'numeric' })}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            <span className="text-lg font-display text-ink">
                                                {formatWeight(String(r.weight).replace('.', ','), r.unit)}
                                            </span>
                                            <ChevronDown size={16}
                                                className={`text-ink-faint transition ${abierto === r.name ? 'rotate-180' : ''}`} />
                                        </div>
                                    </button>

                                    {abierto === r.name && (
                                        <div className="px-3 pb-3 pt-1 border-t border-line">
                                            <ProgressChart datos={historial} />
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <h2 className="font-display text-lg text-ink mb-3 flex items-center gap-2">
                            <BarChart3 size={18} className="text-ink-muted" /> {t('track.volumeByMuscle')}
                        </h2>
                        <div className="bg-raised border border-line rounded-xl p-4">
                            <div className="text-xs text-ink-muted mb-3">
                                {t('track.totalVolume')}:{' '}
                                <span className="font-semibold text-ink tabular-nums">
                                    {records.totalVolume.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')} kg
                                </span>
                            </div>
                            <ul className="space-y-2.5">
                                {records.volumeByMuscle.slice(0, 8).map((m) => {
                                    const mayor = records.volumeByMuscle[0]?.volume || 1
                                    const etiqueta = m.muscle
                                        ? (lang === 'es' ? m.muscleEs : m.muscle)
                                        : t('track.unclassified')
                                    return (
                                        <li key={m.muscle || 'sin'}>
                                            <div className="flex justify-between gap-3 text-sm mb-1">
                                                <span className="text-ink-muted truncate">{etiqueta}</span>
                                                <span className="text-ink-faint shrink-0 tabular-nums">
                                                    {m.volume.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')}
                                                </span>
                                            </div>
                                            {/* La barra se escala contra el músculo más trabajado:
                                                lo que importa es el desbalance relativo. */}
                                            <div className="h-2 w-full bg-sunken rounded-full overflow-hidden">
                                                <div className="h-full bg-accent rounded-full transition-all"
                                                    style={{ width: `${Math.max(3, (m.volume / mayor) * 100)}%` }} />
                                            </div>
                                        </li>
                                    )
                                })}
                            </ul>
                        </div>
                    </div>
                </section>
            )}

            {/* Historial */}
            <section className="mt-8 scroll-mt-20" ref={historialRef}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <h2 className="font-display text-lg text-ink">{t('track.recent')}</h2>
                    {diaElegido && (
                        <button
                            type="button"
                            onClick={() => setDiaElegido(null)}
                            className="flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full text-xs font-medium
                                bg-accent-soft text-accent border border-accent hover:bg-accent hover:text-on-accent transition"
                        >
                            <CalendarDays size={13} />
                            <span className="first-letter:uppercase">{fechaLarga(diaElegido)}</span>
                            <X size={13} aria-label={t('track.showAll')} />
                        </button>
                    )}
                </div>

                {cargando ? (
                    <div className="space-y-2">
                        {[0, 1, 2].map(i => (
                            <div key={i} className="h-16 rounded-xl bg-raised border border-line animate-pulse" />
                        ))}
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="flex flex-col items-center text-center py-14 px-6 border border-dashed border-line rounded-xl">
                        <div className="p-3 rounded-full bg-sunken text-ink-muted mb-4">
                            <Dumbbell size={28} />
                        </div>
                        <h3 className="text-lg font-display text-ink">{t('track.emptyTitle')}</h3>
                        <p className="text-sm text-ink-muted mt-1.5 max-w-sm">{t('track.emptyText')}</p>
                        <Link to="/myRoutine"
                            className="mt-6 px-4 py-2.5 rounded-lg font-semibold bg-accent text-on-accent hover:bg-accent-hover transition">
                            {t('nav.myRoutine')}
                        </Link>
                    </div>
                ) : (
                    <>
                    {diaElegido && visibles.length === 0 && (
                        <p className="text-sm text-ink-muted">{t('track.dayEmpty')}</p>
                    )}
                    <ul className="space-y-2">
                        {visibles.map((s) => {
                            const series = (s.logs || []).reduce((n, l) => n + (l.completedSets || 0), 0)
                            return (
                                <li key={s.id} className="bg-raised border border-line rounded-xl p-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="font-medium text-ink truncate">{s.routineName}</div>
                                            <div className="text-xs text-ink-faint mt-0.5">
                                                {fechaLarga(s.localDate)}
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3 shrink-0">
                                            <div className="text-right">
                                                <div className="font-bold tabular-nums text-ink">{series}</div>
                                                <div className="text-xs text-ink-muted">{t('track.sets')}</div>
                                            </div>
                                            {s.volume > 0 && (
                                                <div className="text-right">
                                                    <div className="font-bold tabular-nums text-ink">
                                                        {s.volume.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')}
                                                    </div>
                                                    <div className="text-xs text-ink-muted">{t('track.volume')}</div>
                                                </div>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => setEditando(s)}
                                                aria-label={t('track.editSession')}
                                                title={t('track.editSession')}
                                                className="p-2 rounded-lg border border-line text-ink-faint
                                                    hover:text-accent hover:border-accent hover:bg-accent-soft transition"
                                            >
                                                <Pencil size={16} />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setConfirmando(confirmando === s.id ? null : s.id)}
                                                aria-label={t('track.deleteSession')}
                                                title={t('track.deleteSession')}
                                                aria-expanded={confirmando === s.id}
                                                className={`p-2 rounded-lg border transition
                                                    ${confirmando === s.id
                                                        ? 'text-danger border-danger bg-danger-soft'
                                                        : 'border-line text-ink-faint hover:text-danger hover:border-danger hover:bg-danger-soft'}`}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

                                    {confirmando === s.id && (
                                        <div role="alert" className="mt-3 p-3 rounded-lg bg-danger-soft border border-danger">
                                            <p className="text-sm text-ink">{t('track.confirmDelete')}</p>
                                            <div className="flex gap-2 mt-2.5">
                                                <button
                                                    type="button"
                                                    onClick={() => borrarSesion(s)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold
                                                        bg-danger text-white hover:opacity-90 transition"
                                                >
                                                    <Trash2 size={15} /> {t('track.deleteConfirm')}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setConfirmando(null)}
                                                    className="px-3 py-1.5 rounded-lg text-sm font-medium border border-line
                                                        text-ink-muted hover:text-ink hover:bg-raised transition"
                                                >
                                                    {t('track.cancel')}
                                                </button>
                                            </div>
                                        </div>
                                    )}

                                    {s.notes && (
                                        <p className="flex items-start gap-2 mt-3 text-sm text-ink-muted">
                                            <StickyNote size={15} className="shrink-0 mt-0.5 text-ink-faint" />
                                            <span>{s.notes}</span>
                                        </p>
                                    )}

                                    {s.logs?.length > 0 && (
                                        <ul className="mt-3 pt-3 border-t border-line space-y-1">
                                            {s.logs.map((l) => (
                                                <li key={l.id} className="flex justify-between gap-3 text-sm">
                                                    <span className="text-ink-muted truncate">{l.name}</span>
                                                    <span className="text-ink-faint shrink-0 tabular-nums">
                                                        {(() => {
                                                            // Sin peso ni reps queda solo "3/3", sin un punto suelto.
                                                            const detalle = l.setWeights?.length
                                                                ? formatSets(l.setWeights, l.unit, l.setReps)
                                                                : formatWeight(l.weight, l.unit)
                                                            return `${detalle ? `${detalle} · ` : ''}${l.completedSets}/${l.plannedSets}`
                                                        })()}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                    {!diaElegido && sessions.length > mostrar && (
                        <button
                            type="button"
                            onClick={() => setMostrar(n => n + 15)}
                            className="mt-3 w-full py-2.5 rounded-xl border border-line text-sm font-medium
                                text-ink-muted hover:text-ink hover:bg-raised transition"
                        >
                            {t('track.showMore')}
                        </button>
                    )}
                    </>
                )}
            </section>

            <EditWorkout sesion={editando} onClose={cerrarEdicion} />

            {/* Aviso con "Deshacer" despues de borrar. Queda arriba de la barra
                inferior del celular. */}
            {borrada && (
                <div role="status"
                    className="fixed z-50 left-1/2 -translate-x-1/2 bottom-24 md:bottom-6 w-[calc(100%-2rem)] max-w-sm
                        flex items-center gap-3 px-4 py-3 rounded-xl bg-ink text-raised shadow-xl">
                    <span className="flex-1 text-sm">{t('track.sessionDeleted')}</span>
                    <button
                        type="button"
                        onClick={deshacerBorrado}
                        disabled={restaurando}
                        className="flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline disabled:opacity-60"
                    >
                        <RotateCcw size={15} /> {t('track.undo')}
                    </button>
                    <button type="button" onClick={() => setBorrada(null)} aria-label={t('catalog.close')}
                        className="p-1 rounded opacity-70 hover:opacity-100">
                        <X size={15} />
                    </button>
                </div>
            )}
        </div>
    )
}
