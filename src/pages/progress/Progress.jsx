import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Flame, Trophy, CalendarDays, Dumbbell, Medal, BarChart3, Trash2, StickyNote, ChevronDown, Pencil } from 'lucide-react'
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

    const cerrarEdicion = useCallback(({ guardado }) => {
        setEditando(null)
        if (guardado) cargar({ silencioso: true })
    }, [cargar])

    // Dia -> cantidad de series, para graduar la intensidad del color.
    const porDia = useMemo(() => {
        const mapa = {}
        for (const s of sessions) {
            const series = (s.logs || []).reduce((n, l) => n + (l.completedSets || 0), 0)
            mapa[s.localDate] = (mapa[s.localDate] || 0) + series
        }
        return mapa
    }, [sessions])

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

    const borrarSesion = async (id) => {
        if (!window.confirm(t('track.confirmDelete'))) return
        const token = getToken()
        if (!token) return
        try {
            const r = await fetch(`${BASE_URL}/session/deleteSession/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            })
            if (!r.ok) return
            // Se saca ya de la lista y se recarga el resto: borrar una sesion
            // mueve racha, puntos y volumen.
            setSessions(prev => prev.filter(x => x.id !== id))
            await cargar({ silencioso: true })
        } catch (err) {
            console.error('Error borrando la sesion:', err)
        }
    }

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
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('track.title')}</h1>
                    <p className="text-sm text-ink-muted mt-1">{t('track.subtitle')}</p>
                </div>

                {/* Los puntos son decorativos: miden constancia, no desbloquean nada */}
                <div className="text-right">
                    <div className="text-3xl font-bold tabular-nums text-accent">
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
                            ${destacada && valor > 0 ? 'bg-accent-soft border-accent' : 'bg-raised border-line'}`}>
                        <Icono size={18} className={destacada && valor > 0 ? 'text-accent' : 'text-ink-faint'} />
                        <div className="text-2xl font-bold tabular-nums mt-2 text-ink">{valor}</div>
                        <div className="text-xs text-ink-muted mt-0.5">{etiqueta}</div>
                    </div>
                    )
                })}
            </div>

            {stats && !stats.entrenoHoy && stats.rachaActual > 0 && (
                <p className="mt-4 text-sm text-warning flex items-center gap-2">
                    <Flame size={16} className="shrink-0" />
                    {t('track.keepStreak', { n: stats.rachaActual })}
                </p>
            )}

            {/* Calendario */}
            <section className="mt-8">
                <h2 className="font-semibold text-ink mb-3">{t('track.calendar')}</h2>
                <div className="bg-raised border border-line rounded-xl p-4 overflow-x-auto">
                    <div className="flex gap-1 min-w-min">
                        {semanas.map((semana, i) => (
                            <div key={i} className="flex flex-col gap-1">
                                {semana.map((dia) => {
                                    const series = porDia[dia] || 0
                                    const futuro = dia > hoy
                                    return (
                                        <div
                                            key={dia}
                                            title={`${dia}${series ? ` · ${series} ${t('track.sets')}` : ''}`}
                                            className={`h-3.5 w-3.5 rounded-sm transition
                                                ${futuro ? 'opacity-0' : intensidad(series)}
                                                ${dia === hoy ? 'ring-1 ring-ink-faint' : ''}`}
                                        />
                                    )
                                })}
                            </div>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 mt-3 text-xs text-ink-faint">
                        <span>{t('track.less')}</span>
                        <span className="h-3 w-3 rounded-sm bg-sunken border border-line" />
                        <span className="h-3 w-3 rounded-sm bg-accent/30" />
                        <span className="h-3 w-3 rounded-sm bg-accent/60" />
                        <span className="h-3 w-3 rounded-sm bg-accent" />
                        <span>{t('track.more')}</span>
                    </div>
                </div>
            </section>

            {/* Récords y volumen por músculo */}
            {records.records.length > 0 && (
                <section className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-4">

                    <div>
                        <h2 className="font-semibold text-ink mb-3 flex items-center gap-2">
                            <Medal size={18} className="text-accent" /> {t('track.records')}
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
                                            <span className="text-lg font-bold tabular-nums text-accent">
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
                        <h2 className="font-semibold text-ink mb-3 flex items-center gap-2">
                            <BarChart3 size={18} className="text-accent" /> {t('track.volumeByMuscle')}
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
            <section className="mt-8">
                <h2 className="font-semibold text-ink mb-3">{t('track.recent')}</h2>

                {cargando ? (
                    <div className="space-y-2">
                        {[0, 1, 2].map(i => (
                            <div key={i} className="h-16 rounded-xl bg-raised border border-line animate-pulse" />
                        ))}
                    </div>
                ) : sessions.length === 0 ? (
                    <div className="flex flex-col items-center text-center py-14 px-6 border border-dashed border-line rounded-xl">
                        <div className="p-3 rounded-full bg-accent-soft text-accent mb-4">
                            <Dumbbell size={28} />
                        </div>
                        <h3 className="text-lg font-semibold text-ink">{t('track.emptyTitle')}</h3>
                        <p className="text-sm text-ink-muted mt-1.5 max-w-sm">{t('track.emptyText')}</p>
                        <Link to="/myRoutine"
                            className="mt-6 px-4 py-2.5 rounded-lg font-semibold bg-accent text-on-accent hover:bg-accent-hover transition">
                            {t('nav.myRoutine')}
                        </Link>
                    </div>
                ) : (
                    <ul className="space-y-2">
                        {sessions.slice(0, 15).map((s) => {
                            const series = (s.logs || []).reduce((n, l) => n + (l.completedSets || 0), 0)
                            return (
                                <li key={s.id} className="bg-raised border border-line rounded-xl p-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="min-w-0">
                                            <div className="font-medium text-ink truncate">{s.routineName}</div>
                                            <div className="text-xs text-ink-faint mt-0.5">
                                                {new Date(`${s.localDate}T12:00:00`).toLocaleDateString(
                                                    lang === 'es' ? 'es-AR' : 'en-US',
                                                    { weekday: 'long', day: 'numeric', month: 'long' })}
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
                                                onClick={() => borrarSesion(s.id)}
                                                aria-label={t('track.deleteSession')}
                                                title={t('track.deleteSession')}
                                                className="p-2 rounded-lg border border-line text-ink-faint
                                                    hover:text-danger hover:border-danger hover:bg-danger-soft transition"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>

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
                                                        {l.setWeights?.length
                                                            ? `${formatSets(l.setWeights, l.unit)} · ${l.completedSets}/${l.plannedSets}`
                                                            : `${l.weight ? `${formatWeight(l.weight, l.unit)} · ` : ''}${l.completedSets}/${l.plannedSets}`}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </li>
                            )
                        })}
                    </ul>
                )}
            </section>

            <EditWorkout sesion={editando} onClose={cerrarEdicion} />
        </div>
    )
}
