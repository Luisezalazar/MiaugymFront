import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, ChevronDown, X, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { fechaLocal, sumarDias, diaDeSemana } from '../../services/localDate'
import { MapaMusculos } from './MapaMusculos'
import { Racha, Semana } from './Resumen'
import { Records } from './Records'
import { Entrenamiento } from './Entrenamiento'
import { seriesDe } from './progreso'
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

// La misma forma que lo que va a aparecer: la pantalla no salta al cargar.
const Cargando = ({ texto }) => (
    <div role="status" className="animate-pulse motion-reduce:animate-none">
        <span className="sr-only">{texto}</span>
        <div className="grid lg:grid-cols-5 gap-3 lg:gap-5">
            <div className="lg:col-span-3 h-60 lg:h-72 rounded-3xl bg-raised" />
            <div className="lg:col-span-2 h-60 lg:h-72 rounded-3xl bg-raised" />
        </div>
        <div className="h-96 mt-8 rounded-2xl bg-raised" />
    </div>
)

/* Antes del primer entrenamiento: una invitacion, no una pantalla de ceros. */
const SinEntrenar = () => {
    const { t } = useLang()
    return (
        <section className="relative overflow-hidden rounded-3xl bg-accent text-on-accent p-5 sm:p-8 min-h-[17rem] flex flex-col justify-between gap-6">
            <img src="/home-gato.webp" alt="" width="420" height="420"
                className="absolute -top-4 -right-10 w-48 sm:right-4 sm:w-64 h-auto pointer-events-none" />
            <div className="relative max-w-[58%]">
                <h2 className="font-display text-3xl sm:text-4xl leading-tight">{t('prog.firstTitle')}</h2>
                <p className="mt-2">{t('prog.firstText')}</p>
            </div>
            <Link to="/myRoutine" className="relative flex items-center justify-center w-full sm:max-w-64 rounded-xl px-4 py-3.5
                font-semibold bg-on-accent text-accent transition hover:opacity-90 focus-visible:outline-on-accent">
                {t('prog.firstButton')}
            </Link>
        </section>
    )
}

export const Progress = () => {
    const { getToken, perfil } = useAuth()
    const { t, lang } = useLang()

    const [stats, setStats] = useState(null)
    const [sessions, setSessions] = useState([])
    const [cargando, setCargando] = useState(true)
    const [error, setError] = useState(false)
    // Sube con cada carga: los records vuelven a pedir su progresion.
    const [version, setVersion] = useState(0)
    const [records, setRecords] = useState({ records: [], volumeByMuscle: [], totalVolume: 0 })
    // Entrenamiento que se esta editando (null = ninguno).
    const [editando, setEditando] = useState(null)
    // Dia tocado en el calendario: el historial muestra solo ese dia.
    const [diaElegido, setDiaElegido] = useState(null)
    const [mostrar, setMostrar] = useState(5)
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
        setError(false)
        const leer = async (r) => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            return r.json()
        }

        return Promise.all([
            // today va como parametro: el servidor esta en UTC y no puede
            // saber si la racha del usuario sigue viva.
            fetch(`${BASE_URL}/session/getStats?today=${hoy}`, { headers }).then(leer),
            fetch(`${BASE_URL}/session/getSessions?from=${sumarDias(hoy, -SEMANAS * 7)}`, { headers }).then(leer),
            fetch(`${BASE_URL}/session/getRecords`, { headers }).then(leer),
        ])
            .then(([s, ses, rec]) => {
                setStats(s)
                setSessions(Array.isArray(ses) ? ses : [])
                setRecords(rec)
                setVersion(v => v + 1)
            })
            // Si ya habia datos se quedan: solo se avisa cuando no hay nada para mostrar.
            .catch(err => { console.error('Error cargando el progreso:', err); setError(true) })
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
            mapa[s.localDate] = (mapa[s.localDate] || 0) + seriesDe(s)
        }
        return mapa
    }, [sessions])

    // Dias que pasaste a otro o dejaste libres: se marcan en el calendario.
    const cambiados = useMemo(
        () => new Map((stats?.cambios || []).filter(c => c.date <= hoy && c.date >= semanas[0][0]).map(c => [c.date, c])),
        [stats, hoy, semanas])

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

    const n = (v) => v.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')
    const totales = stats && [
        { valor: n(stats.diasEntrenados), etiqueta: t('track.daysTrained') },
        { valor: n(stats.seriesTotales), etiqueta: t('track.totalSets') },
        { valor: `${n(records.totalVolume)} kg`, etiqueta: t('track.totalVolume') },
        // Los puntos son decorativos: miden constancia, no desbloquean nada
        { valor: n(stats.puntos), etiqueta: t('prog.points') },
    ]

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight mb-4 sm:mb-6">{t('track.title')}</h1>

            {cargando ? <Cargando texto={t('auth.loading')} /> : !stats ? (
                error && (
                    <div className="rounded-3xl bg-raised border border-line p-5 sm:p-7">
                        <h2 className="font-display text-2xl">{t('prog.error')}</h2>
                        <p className="text-ink-muted mt-1.5 mb-5">{t('home.errorText')}</p>
                        <button type="button" onClick={() => cargar()} className="btn btn-primary">
                            <RotateCcw size={18} /> {t('home.retry')}
                        </button>
                    </div>
                )
            ) : stats.sesiones === 0 ? <SinEntrenar /> : (
            <>
            <div className="grid lg:grid-cols-5 gap-3 lg:gap-5">
                <div className="lg:col-span-3 grid"><Racha stats={stats} /></div>
                <div className="lg:col-span-2 grid">
                    <Semana sesiones={sessions} hoy={hoy}
                        porSemana={perfil?.trainingWeekdays?.length || perfil?.trainingDays} />
                </div>
            </div>

            <MapaMusculos sesiones={sessions} hoy={hoy} />

            {records.records.length > 0 && <Records key={version} records={records.records} sesiones={sessions} />}

            {/* Calendario */}
            <section className="mt-8">
                <h2 className="font-display text-lg text-ink mb-3">{t('track.calendar')}</h2>
                <div className="grid lg:grid-cols-[auto_minmax(0,1fr)] gap-3 lg:gap-5">
                <div className="bg-raised border border-line rounded-2xl p-4 min-w-0">
                    {/* Solo la grilla se desplaza: la leyenda queda fija y legible. */}
                    <div ref={calendarioRef} className="overflow-x-auto p-0.5 pb-3 -m-0.5">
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
                    <p className="mt-2 text-xs text-ink-muted">{t('track.calendarHint')}</p>
                </div>
                <dl className="grid grid-cols-2 gap-px bg-line border border-line rounded-2xl overflow-hidden">
                    {totales.map(({ valor, etiqueta }) => (
                        <div key={etiqueta} className="bg-raised p-4 flex flex-col-reverse justify-center">
                            <dt className="text-sm text-ink-muted">{etiqueta}</dt>
                            <dd className="font-display text-2xl tabular-nums break-words">{valor}</dd>
                        </div>
                    ))}
                </dl>
                </div>
            </section>

            {/* De siempre, no de la semana: queda a mano pero cerrado. */}
            {records.volumeByMuscle.length > 0 && (
                <details className="group mt-3 bg-raised border border-line rounded-2xl">
                    <summary className="flex items-center justify-between gap-3 p-4 cursor-pointer list-none font-semibold rounded-2xl [&::-webkit-details-marker]:hidden">
                        {t('prog.volumeAllTime')}
                        <ChevronDown size={18} className="shrink-0 text-ink-faint transition group-open:rotate-180" />
                    </summary>
                    <ul className="px-4 pb-4 grid sm:grid-cols-2 gap-x-8 gap-y-2.5">
                        {records.volumeByMuscle.map((m) => (
                            <li key={m.muscle || 'sin'}>
                                <div className="flex justify-between gap-3 text-sm mb-1">
                                    <span>{m.muscle ? (lang === 'es' ? m.muscleEs : m.muscle) : t('track.unclassified')}</span>
                                    <span className="text-ink-muted shrink-0 tabular-nums">{n(m.volume)} kg</span>
                                </div>
                                {/* La barra se escala contra el músculo más trabajado:
                                    lo que importa es el desbalance relativo. */}
                                <div className="h-2 w-full bg-sunken rounded-full overflow-hidden">
                                    <div className="h-full bg-accent rounded-full"
                                        style={{ width: `${Math.max(3, (m.volume / records.volumeByMuscle[0].volume) * 100)}%` }} />
                                </div>
                            </li>
                        ))}
                    </ul>
                </details>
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

                    {diaElegido && visibles.length === 0 && (
                        <p className="text-sm text-ink-muted">{t('track.dayEmpty')}</p>
                    )}
                    <ul className="space-y-2">
                        {visibles.map((s) => (
                            // La clave cambia con el dia elegido: ahi se muestran abiertos.
                            <Entrenamiento key={`${s.id}-${diaElegido || ''}`} sesion={s} fecha={fechaLarga(s.localDate)}
                                abiertoAlInicio={!!diaElegido} onEditar={setEditando} onBorrar={borrarSesion} />
                        ))}
                    </ul>
                    {!diaElegido && sessions.length > mostrar && (
                        <button
                            type="button"
                            onClick={() => setMostrar(v => v + 10)}
                            className="btn btn-secondary mt-3 w-full"
                        >
                            {t('track.showMore')}
                        </button>
                    )}
            </section>
            </>
            )}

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
