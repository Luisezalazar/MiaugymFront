import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarClock, Check, ChevronRight, Flame, Minus, Play, RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { fechaLocal, sumarDias } from '../../services/localDate'
import { pesoNumero, pesoTexto } from '../../services/peso'
import { avancePeso, mayuscula, partirNombre, rutinaEmpezada, rutinaQueSigue, semanaDe, sesionDeHoy } from './inicio'
import { diaFaltado, esDescanso, proximoEntreno } from './diasEntreno'
import { CambiarDia } from './CambiarDia'

const NUTRICION = [
    { href: '/calculator', key: 'home.calories', img: '/nutricion-calorias.webp' },
    { href: '/food', key: 'home.meals', img: '/nutricion-comidas.webp' },
    { href: '/calculatorFoods', key: 'home.foods', img: '/nutricion-alimentos.webp' },
]

// Mediodia: a medianoche, el cambio de horario puede correr la fecha un dia.
const comoFecha = (iso) => new Date(`${iso}T12:00:00`)

const TARJETA = 'bg-raised border border-line rounded-2xl'
const BOTON_HERO = `flex items-center justify-center gap-2 w-full rounded-xl px-4 py-3.5 font-semibold
    bg-on-accent text-accent transition hover:opacity-90 focus-visible:outline-on-accent`

/* ---------- Tarjeta principal: que toca hoy ---------- */

/* El gato negro es el del entrenamiento; los gatitos, el descanso y la comida. */
const HeroEntreno = ({ etiqueta, nombre, detalle, children }) => {
    const [titulo, musculos] = partirNombre(nombre)
    return (
        <section className="relative overflow-hidden rounded-3xl bg-accent text-on-accent p-5 sm:p-7
            min-h-[14rem] lg:h-full flex flex-col justify-between">
            <img src="/home-gato.webp" alt="" width="420" height="420"
                className="absolute -top-4 -right-10 w-48 sm:right-2 sm:w-60 lg:w-72 h-auto pointer-events-none" />
            <div className="relative max-w-[58%]">
                <p className="text-sm font-semibold">{etiqueta}</p>
                <h2 className="font-display text-3xl sm:text-4xl leading-tight break-words">{titulo}</h2>
                {musculos && <p className="font-medium leading-snug mt-1">{musculos}</p>}
                {detalle && <p className="text-sm mt-1.5">{detalle}</p>}
            </div>
            <div className="relative mt-5 sm:max-w-64">{children}</div>
        </section>
    )
}

const HeroDescanso = ({ detalle, children }) => (
    <section className={`${TARJETA} rounded-3xl overflow-hidden lg:h-full flex flex-col`}>
        {/* En computadora la foto toma el alto que dejan las tarjetas de al lado */}
        <div className="relative h-56 sm:h-72 lg:h-auto lg:min-h-52 lg:flex-1">
            <img src="/home-descanso.webp" alt="" width="960" height="795"
                className="absolute inset-0 w-full h-full object-cover object-[50%_75%]" />
        </div>
        <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div className="min-w-0">
                <h2 className="font-display text-2xl">{detalle.titulo}</h2>
                {detalle.texto && <p className="text-sm text-ink-muted mt-0.5">{detalle.texto}</p>}
            </div>
            {children}
        </div>
    </section>
)

const Aviso = ({ titulo, texto, children }) => (
    <section className={`${TARJETA} rounded-3xl p-5 sm:p-7 min-h-[14rem] lg:h-full flex flex-col justify-between gap-5`}>
        <div>
            <h2 className="font-display text-2xl">{titulo}</h2>
            <p className="text-ink-muted mt-1.5 max-w-md">{texto}</p>
        </div>
        <div className="flex flex-wrap gap-2">{children}</div>
    </section>
)

const irA = (rutina) => ({ to: `/seeRoutine/${rutina.id}`, state: { routine: rutina } })

const Hoy = ({ datos, hoy, diasFijos }) => {
    const { t, lang } = useLang()
    const { rutinas, sesiones, stats } = datos

    const empezada = useMemo(() => rutinaEmpezada(rutinas), [rutinas])
    const sigue = useMemo(() => rutinaQueSigue(rutinas, sesiones), [rutinas, sesiones])
    const hecha = useMemo(() => sesionDeHoy(sesiones, hoy), [sesiones, hoy])

    const detalleDe = (r) => {
        const series = r.routineExercise.reduce((n, e) => n + (Number(e.series) || 0), 0)
        const ejercicios = t('home.exercises', { n: r.routineExercise.length })
        return series ? `${ejercicios} · ${t('home.sets', { n: series })}` : ejercicios
    }

    // "Mañana: Tiron" o "El jueves: Tiron", segun el plan.
    const proxima = () => {
        if (!sigue) return ''
        const dia = proximoEntreno(hoy, diasFijos, stats?.cambios)
        if (!dia) return t('home.nextUp', { r: partirNombre(sigue.name)[0] })
        if (dia === sumarDias(hoy, 1)) return t('home.tomorrow', { r: partirNombre(sigue.name)[0] })
        const nombre = comoFecha(dia).toLocaleDateString(lang === 'es' ? 'es-AR' : 'en-US', { weekday: 'long' })
        return t('home.onDay', { d: nombre, r: partirNombre(sigue.name)[0] })
    }

    if (empezada) {
        return (
            <HeroEntreno etiqueta={t('home.inProgress')} nombre={empezada.name} detalle={detalleDe(empezada)}>
                <Link {...irA(empezada)} className={BOTON_HERO}><Play size={18} /> {t('home.resume')}</Link>
            </HeroEntreno>
        )
    }

    if (!sigue) {
        return (
            <Aviso titulo={t('home.noRoutine')} texto={t('home.noRoutineText')}>
                <Link to="/createRoutine" className="btn btn-primary">
                    {t('home.createRoutine')}
                </Link>
                <Link to="/guide" className="btn btn-secondary">
                    {t('nav.guide')}
                </Link>
            </Aviso>
        )
    }

    if (hecha) {
        const series = (hecha.logs || []).reduce((n, l) => n + (l.completedSets || 0), 0)
        return (
            <HeroEntreno etiqueta={t('home.doneToday')} nombre={hecha.routineName}
                detalle={<>{t('home.sets', { n: series })}<br />{proxima()}</>}>
                <Link to="/progress" className={BOTON_HERO}><Check size={18} /> {t('home.seeProgress')}</Link>
            </HeroEntreno>
        )
    }

    if (stats?.hoyDescanso) {
        return (
            <HeroDescanso detalle={{ titulo: t('home.restToday'), texto: proxima() }}>
                <Link {...irA(sigue)} className="text-sm font-semibold text-accent hover:underline underline-offset-4 py-2">
                    {t('home.trainAnyway')}
                </Link>
            </HeroDescanso>
        )
    }

    return (
        <HeroEntreno etiqueta={t('home.today')} nombre={sigue.name} detalle={detalleDe(sigue)}>
            <Link {...irA(sigue)} className={BOTON_HERO}><Play size={18} /> {t('home.start')}</Link>
            {rutinas.length > 1 && (
                <Link to="/myRoutine" className="block text-center text-sm font-semibold mt-1 -mb-2 py-2
                    hover:underline underline-offset-4 focus-visible:outline-on-accent">
                    {t('home.chooseOther')}
                </Link>
            )}
        </HeroEntreno>
    )
}

/* ---------- Semana ---------- */

const Semana = ({ datos, hoy, diasFijos, diasPorSemana, onCambio }) => {
    const { t, lang } = useLang()
    const { sesiones, stats } = datos
    const region = lang === 'es' ? 'es-AR' : 'en-US'
    const semana = semanaDe(hoy)
    const entrenados = useMemo(() => new Set(sesiones.map(s => s.localDate)), [sesiones])
    const cambios = stats?.cambios || []
    const hechos = semana.filter(d => entrenados.has(d)).length
    const racha = stats?.rachaActual || 0
    // Panel para cambiar un dia: null cerrado; si no, { dia } (null = elegirlo ahi).
    const [panel, setPanel] = useState(null)
    const cerrarPanel = useCallback(() => setPanel(null), [])

    const deEstaSemana = cambios.filter(c => semana.includes(c.date) || semana.includes(c.movedTo))
    const faltado = diaFaltado({ hoy, fijos: diasFijos, cambios, entrenados })
    const nombreDia = (dia) => comoFecha(dia).toLocaleDateString(region, { weekday: 'long' })
    const diaYNumero = (dia) => comoFecha(dia).toLocaleDateString(region, {
        weekday: 'long', day: 'numeric', ...(lang !== 'es' && { month: 'short' }),
    })

    const nota = () => {
        if (stats?.hoyDescanso && racha > 0) return t('home.restKeepsStreak')
        if (diasPorSemana) return t('home.weekCount', { a: hechos, b: diasPorSemana })
        return t('home.workoutsWeek', { n: hechos })
    }

    return (
        <section className={TARJETA}>
        <Link to="/progress" className="block p-4 sm:p-5 rounded-2xl">
            <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg">{t('home.thisWeek')}</h2>
                {racha > 0 && (
                    <span className="flex items-center gap-1 rounded-full bg-streak-soft text-streak text-sm font-semibold px-2.5 py-1">
                        <Flame size={15} /> {t('home.streak', { n: racha })}
                    </span>
                )}
            </div>

            <ol className="grid grid-cols-7 gap-1 my-3">
                {semana.map(dia => {
                    const hecho = entrenados.has(dia)
                    const esHoy = dia === hoy
                    const fecha = comoFecha(dia)
                    const cambio = !hecho && cambios.find(c => c.date === dia)
                    const recibido = !hecho && cambios.some(c => c.movedTo === dia)
                    const descanso = esDescanso(dia, diasFijos, cambios)
                    const estado = hecho ? t('home.dayDone')
                        : cambio ? (cambio.movedTo ? t('day.movedTo', { a: diaYNumero(cambio.movedTo) }) : t('day.free'))
                            : recibido ? t('day.makeup') : descanso ? t('home.dayRest') : ''
                    return (
                        <li key={dia} className="text-center" aria-current={esHoy ? 'date' : undefined}>
                            <span className="sr-only">
                                {fecha.toLocaleDateString(region, { weekday: 'long', day: 'numeric' })}{estado && `, ${estado}`}
                            </span>
                            <span aria-hidden="true" className={`text-xs uppercase ${esHoy ? 'font-bold text-ink' : 'text-ink-muted'}`}>
                                {fecha.toLocaleDateString(region, { weekday: 'narrow' })}
                            </span>
                            <span aria-hidden="true" className={`mx-auto mt-1 w-9 h-9 rounded-full grid place-items-center text-sm font-semibold
                                ${hecho ? 'bg-accent text-on-accent' : descanso ? 'bg-sunken text-ink-muted' : `border text-ink ${recibido ? 'border-dashed border-ink-muted' : 'border-line-strong'}`}
                                ${esHoy ? 'ring-2 ring-accent ring-offset-2 ring-offset-raised' : ''}`}>
                                {hecho ? <Check size={17} strokeWidth={3} />
                                    : cambio ? (cambio.movedTo ? <ArrowRight size={16} /> : <Minus size={16} />)
                                        : fecha.getDate()}
                            </span>
                        </li>
                    )
                })}
            </ol>
            <p className="text-sm text-ink-muted">{nota()}</p>
        </Link>

        <div className="border-t border-line p-1.5 text-sm">
            {deEstaSemana.map(c => (
                <button key={c.date} type="button" onClick={() => setPanel({ dia: c.date })}
                    className="w-full flex items-center justify-between gap-3 px-2.5 sm:px-3.5 py-2.5 rounded-xl text-left text-ink hover:bg-sunken transition">
                    <span className="min-w-0">
                        {mayuscula(diaYNumero(c.date))}
                        {c.movedTo ? <> <span aria-hidden="true">→</span><span className="sr-only">{t('day.goesTo')}</span> {diaYNumero(c.movedTo)}</> : `: ${t('day.free')}`}
                    </span>
                    <span className="shrink-0 font-semibold text-ink-muted">{t('day.edit')}</span>
                </button>
            ))}
            <button type="button" onClick={() => setPanel({ dia: faltado })}
                className="w-full flex items-center gap-2 px-2.5 sm:px-3.5 py-2.5 rounded-xl text-left font-semibold text-ink-muted hover:text-ink hover:bg-sunken transition">
                <CalendarClock size={17} className="shrink-0" />
                {faltado ? t('day.missed', { d: nombreDia(faltado) }) : t('day.open')}
            </button>
        </div>

        {panel && (
            <CambiarDia diaInicial={panel.dia} hoy={hoy} fijos={diasFijos} cambios={cambios} entrenados={entrenados}
                onCerrar={cerrarPanel}
                onGuardado={async () => { await onCambio(); setPanel(null) }} />
        )}
        </section>
    )
}

/* ---------- Peso ---------- */

const Peso = ({ datos }) => {
    const { t, lang } = useLang()
    const { registros, meta } = datos
    const numero = (n) => pesoTexto(n, lang)

    const pesos = [...registros]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .map(g => g.weightKg ?? pesoNumero(g.weight))
        .filter(Boolean)
    const actual = pesos.at(-1)
    const avance = avancePeso({ inicial: pesos[0], actual, meta })

    return (
        <Link to={actual ? '/goal' : '/createGoal'}
            className={`${TARJETA} flex items-center gap-5 p-4 sm:p-5 transition hover:border-line-strong`}>
            <div className="shrink-0">
                <h2 className="font-display text-lg">{t('home.yourWeight')}</h2>
                {actual && (
                    <p className="font-display text-3xl leading-tight">
                        {numero(actual)} <span className="text-base text-ink-muted">kg</span>
                    </p>
                )}
            </div>
            <div className="flex-1 min-w-0">
                {avance && (
                    <div className="h-2 rounded-full bg-line overflow-hidden mb-2">
                        <div className="h-full rounded-full bg-accent" style={{ width: `${avance.porcentaje}%` }} />
                    </div>
                )}
                <p className="text-sm text-ink-muted">
                    {!actual ? t('home.logWeight')
                        : !avance ? t('home.setTarget')
                            : avance.llego ? t('home.targetReached', { m: numero(meta) })
                                : t('home.toTarget', { f: numero(avance.falta), m: numero(meta) })}
                </p>
            </div>
            <ChevronRight size={18} className="text-ink-faint shrink-0" />
        </Link>
    )
}

/* ---------- Pantalla ---------- */

// Mismo alto que lo que va a aparecer: la pantalla no salta al terminar de cargar.
const Cargando = ({ texto }) => (
    <div role="status" className="grid lg:grid-cols-5 gap-3 lg:gap-5 animate-pulse motion-reduce:animate-none">
        <span className="sr-only">{texto}</span>
        <div className="lg:col-span-3 h-64 lg:h-80 rounded-3xl bg-raised" />
        <div className="lg:col-span-2 flex flex-col gap-3 lg:gap-5">
            <div className="h-40 rounded-2xl bg-raised" />
            <div className="h-24 rounded-2xl bg-raised" />
        </div>
    </div>
)

export const Home = () => {
    const { user, perfil, authFetch } = useAuth()
    const { t, lang } = useLang()

    const [hoy, setHoy] = useState(() => fechaLocal())
    const [datos, setDatos] = useState(null)
    const [error, setError] = useState(false)

    const cargar = useCallback(async () => {
        setError(false)
        const pedir = async (ruta) => {
            const r = await authFetch(`${BASE_URL}${ruta}`)
            if (!r.ok) throw new Error(`${ruta}: HTTP ${r.status}`)
            return r.json()
        }
        try {
            const [rutinas, sesiones, stats, registros, meta] = await Promise.all([
                pedir('/person/getPersonRoutine'),
                pedir(`/session/getSessions?from=${sumarDias(hoy, -60)}`),
                pedir(`/session/getStats?today=${hoy}`),
                pedir('/goals/getPersonGoals'),
                pedir('/goals/getTarget'),
            ])
            setDatos({
                rutinas: rutinas.routines || [],
                sesiones,
                stats,
                registros,
                meta: meta.targetWeight,
            })
        } catch (e) {
            console.error('Error cargando el inicio:', e)
            setError(true)
        }
    }, [authFetch, hoy])

    useEffect(() => { cargar() }, [cargar])

    // La app instalada queda abierta de un dia para el otro: al volver, "hoy" se actualiza.
    useEffect(() => {
        const alVolver = () => { if (document.visibilityState === 'visible') setHoy(fechaLocal()) }
        document.addEventListener('visibilitychange', alVolver)
        return () => document.removeEventListener('visibilitychange', alVolver)
    }, [])

    const diasFijos = perfil?.trainingWeekdays || []
    const fechaTexto = mayuscula(comoFecha(hoy).toLocaleDateString(
        lang === 'es' ? 'es-AR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' }))

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight break-words">
                {t('home.hello', { u: user?.user || '' })}
            </h1>
            <p className="text-ink-muted mt-0.5 mb-4 sm:mb-6">{fechaTexto}</p>

            {error ? (
                <Aviso titulo={t('home.error')} texto={t('home.errorText')}>
                    <button type="button" onClick={cargar}
                        className="btn btn-primary">
                        <RotateCcw size={18} /> {t('home.retry')}
                    </button>
                </Aviso>
            ) : !datos ? <Cargando texto={t('auth.loading')} /> : (
                <div className="grid lg:grid-cols-5 gap-3 lg:gap-5">
                    <div className="lg:col-span-3 min-w-0">
                        <Hoy datos={datos} hoy={hoy} diasFijos={diasFijos} />
                    </div>
                    <div className="lg:col-span-2 min-w-0 flex flex-col gap-3 lg:gap-5">
                        <Semana datos={datos} hoy={hoy} diasFijos={diasFijos} diasPorSemana={perfil?.trainingDays} onCambio={cargar} />
                        <Peso datos={datos} />
                    </div>
                </div>
            )}

            <div className="flex items-baseline justify-between gap-3 mt-7 mb-3">
                <h2 className="font-display text-lg">{t('nav.nutrition')}</h2>
                <Link to="/nutrition" className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline underline-offset-4">
                    {t('nav.myNutrition')} <ChevronRight size={16} />
                </Link>
            </div>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-5">
                {NUTRICION.map(({ href, key, img }) => (
                    <Link key={href} to={href} className="group rounded-2xl">
                        <span className="block overflow-hidden rounded-2xl">
                            <img src={img} alt="" width="960" height="720"
                                className="w-full aspect-square sm:aspect-[16/10] object-cover transition duration-300
                                    group-hover:scale-105 motion-reduce:transition-none" />
                        </span>
                        <span className="block text-center text-sm sm:text-base font-medium mt-2 group-hover:text-accent transition">
                            {t(key)}
                        </span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
