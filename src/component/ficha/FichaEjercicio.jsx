import React, { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Medal, RotateCcw, X } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { formatRegistro, formatWeight } from '../../services/format'
import { regionesDe } from '../../services/musculos'
import { CuerpoMini } from '../BodyMap'
import { REGIONES } from '../bodyRegions'
import { SinIlustracion } from '../ExerciseArt'
import { MovingFrames } from '../MovingFrames'
import { ProgressChart } from '../ProgressChart'
import { SumarARutina } from './SumarARutina'
import { TOPE, fechaCorta, medir } from './ficha'

const A_LA_VISTA = 5

/*
  Ficha de un ejercicio: como se hace, que trabaja, tu record, como venis y
  las ultimas veces. Se abre con useAbrirFicha.

  Se busca por nombre, igual que los records: conviven ejercicios del catalogo
  y escritos a mano, y el nombre esta siempre.
*/
const Ficha = ({ name, slug, onClose, puedeSumar }) => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const [datos, setDatos] = useState(null)
    const [error, setError] = useState(false)
    const [todas, setTodas] = useState(false)
    const cerrarRef = useRef(null)

    const cargar = useCallback(async () => {
        setError(false)
        const leer = async (ruta) => {
            const r = await authFetch(`${BASE_URL}${ruta}`)
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            return r.json()
        }
        // Sin el slug se busca el que se llame exactamente igual. Si falla,
        // la ficha sale igual, sin dibujo.
        const delCatalogo = async () => {
            if (slug) return leer(`/exercise/getExercise/${encodeURIComponent(slug)}`)
            const lista = await leer(`/exercise/getExercises?${new URLSearchParams({ search: name, limit: '20' })}`)
            const igual = (n) => n?.toLowerCase() === name.trim().toLowerCase()
            return lista.find(e => igual(e.name) || igual(e.nameEs)) ?? null
        }
        try {
            const [historial, { records }, ejercicio] = await Promise.all([
                leer(`/session/getExerciseHistory?${new URLSearchParams({ name, limit: String(TOPE) })}`),
                leer('/session/getRecords'),
                delCatalogo().catch(() => null),
            ])
            setDatos({ historial, ejercicio, record: records.find(r => r.name === name) ?? null })
        } catch (e) {
            console.error('Error cargando la ficha:', e)
            setError(true)
        }
    }, [authFetch, name, slug])
    useEffect(() => { cargar() }, [cargar])

    useEffect(() => {
        const antes = document.activeElement
        cerrarRef.current?.focus()
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => { window.removeEventListener('keydown', onKey); antes?.focus?.({ preventScroll: true }) }
    }, [onClose])

    const ejercicio = datos?.ejercicio
    const dibujo = slug || ejercicio?.slug
    const { principal, otras } = regionesDe(ejercicio)
    const historial = datos?.historial || []
    const { medida, puntos, mejor } = medir(historial, ejercicio?.exerciseType)

    const record = medida === 'reps'
        ? { texto: `${mejor.weight} reps`, dia: mejor.localDate }
        : datos?.record && {
            texto: formatWeight(String(datos.record.weight).replace('.', lang === 'es' ? ',' : '.'), datos.record.unit),
            dia: datos.record.localDate,
        }
    const numeros = historial.length > 0 && [
        record && { etiqueta: t(medida === 'reps' ? 'ficha.recordReps' : 'ficha.record'), valor: record.texto, detalle: record.dia && fechaCorta(record.dia, lang), destacado: true },
        { etiqueta: t('ficha.times'), valor: historial.length >= TOPE ? `${TOPE}+` : historial.length },
        { etiqueta: t('ficha.last'), valor: fechaCorta(historial[0].localDate, lang) },
    ].filter(Boolean)
    const visibles = todas ? historial : historial.slice(0, A_LA_VISTA)
    const primeraConRecord = record ? historial.findIndex(r => r.localDate === record.dia) : -1

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 sm:p-4" onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-label={name} onClick={(e) => e.stopPropagation()}
                className="w-full sm:max-w-xl max-h-[92dvh] sm:max-h-[88vh] flex flex-col bg-raised border border-line rounded-t-3xl sm:rounded-3xl shadow-xl">
                <div className="flex items-start justify-between gap-3 px-5 pt-5 pb-3">
                    <div className="min-w-0 pt-1">
                        <h2 className="font-display text-2xl leading-tight break-words">{name}</h2>
                        {ejercicio && (
                            <p className="text-sm text-ink-muted mt-0.5">
                                {(lang === 'es' && ejercicio.primaryMuscleEs) || ejercicio.primaryMuscle}
                                {' · '}
                                {(lang === 'es' && ejercicio.equipmentEs) || ejercicio.equipment}
                            </p>
                        )}
                    </div>
                    <button ref={cerrarRef} type="button" onClick={onClose} aria-label={t('catalog.close')} className="btn btn-secondary btn-icon btn-sm shrink-0">
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-6">
                    <div>
                    <div className="flex items-center justify-center gap-4 sm:gap-10 rounded-2xl bg-sunken p-4 min-h-[13rem]">
                        {dibujo
                            ? <MovingFrames slug={dibujo} frameCount={ejercicio?.frameCount || 3} size={176} />
                            : (datos || error) && <SinIlustracion nombre={name} size={160} />}
                        {principal && (
                            <CuerpoMini niveles={{ ...Object.fromEntries(otras.map(id => [id, 1])), [principal]: 3 }} />
                        )}
                    </div>
                    {otras.length > 0 && (
                        <p className="text-sm text-ink-muted mt-3">
                            {t('ficha.alsoWorks', { m: otras.map(id => t(REGIONES[id].key).toLowerCase()).join(', ') })}
                        </p>
                    )}
                    </div>

                    {error ? (
                        <div role="alert" className="text-center py-4">
                            <p className="font-semibold">{t('ficha.error')}</p>
                            <p className="text-sm text-ink-muted mt-1">{t('home.errorText')}</p>
                            <button type="button" onClick={cargar} className="btn btn-secondary mt-4"><RotateCcw size={18} /> {t('home.retry')}</button>
                        </div>
                    ) : !datos ? (
                        <div role="status" className="animate-pulse motion-reduce:animate-none space-y-6">
                            <span className="sr-only">{t('auth.loading')}</span>
                            <div className="h-20 rounded-2xl bg-sunken" />
                            <div className="h-36 rounded-2xl bg-sunken" />
                        </div>
                    ) : historial.length === 0 ? (
                        <div className="text-center py-4">
                            <p className="font-semibold">{t('ficha.emptyTitle')}</p>
                            <p className="text-sm text-ink-muted mt-1">{t('ficha.emptyText')}</p>
                        </div>
                    ) : (
                        <>
                            <dl className="grid gap-px bg-line border border-line rounded-2xl overflow-hidden"
                                style={{ gridTemplateColumns: `repeat(${numeros.length}, minmax(0, 1fr))` }}>
                                {numeros.map(n => (
                                    <div key={n.etiqueta} className={`px-3 py-3 ${n.destacado ? 'bg-accent-soft' : 'bg-raised'}`}>
                                        <dt className="text-xs text-ink-muted">{n.etiqueta}</dt>
                                        <dd>
                                            <span className="block font-display text-xl leading-tight">{n.valor}</span>
                                            {n.detalle && <span className="block text-xs text-ink-muted">{n.detalle}</span>}
                                        </dd>
                                    </div>
                                ))}
                            </dl>

                            {medida && (
                                <section>
                                    <h3 className="font-display text-lg mb-2">{t(medida === 'reps' ? 'ficha.chartReps' : 'ficha.chartWeight')}</h3>
                                    <ProgressChart datos={puntos} sufijo={medida === 'reps' ? 'reps' : null} vacio={t('ficha.chartEmpty')} />
                                </section>
                            )}

                            <section>
                                <h3 className="font-display text-lg mb-1">{t('ficha.history')}</h3>
                                <ul className="divide-y divide-line">
                                    {visibles.map((r, i) => (
                                        <li key={i} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                                            <span className="shrink-0 flex items-center gap-1.5 text-ink-muted">
                                                {fechaCorta(r.localDate, lang)}
                                                {i === primeraConRecord && <Medal size={15} className="text-accent" role="img" aria-label={t('ficha.record')} />}
                                            </span>
                                            <span className="min-w-0 text-right font-medium tabular-nums break-words">{formatRegistro(r)}</span>
                                        </li>
                                    ))}
                                </ul>
                                {historial.length > A_LA_VISTA && (
                                    <button type="button" aria-expanded={todas} onClick={() => setTodas(v => !v)}
                                        className="mt-1 py-2 text-sm font-semibold text-accent hover:underline underline-offset-4">
                                        {todas ? t('prog.showLess') : t('crear.more', { n: historial.length - A_LA_VISTA })}
                                    </button>
                                )}
                            </section>
                        </>
                    )}
                </div>

                {puedeSumar && datos && <SumarARutina name={name} ejercicio={ejercicio} />}
            </div>
        </div>
    )
}

export const FichaEjercicio = () => {
    const { state, pathname } = useLocation()
    const { isAuthenticated } = useAuth()
    const navigate = useNavigate()
    const ficha = state?.ficha
    // Dos toques seguidos en cerrar volverian dos pantallas.
    const cerrando = useRef(false)
    useEffect(() => { cerrando.current = false }, [ficha])
    const cerrar = useCallback(() => {
        if (cerrando.current) return
        cerrando.current = true
        navigate(-1)
    }, [navigate])

    if (!ficha?.name || !isAuthenticated) return null
    // Entrenando no se cambia la rutina: para eso esta "Sumar un ejercicio" de hoy.
    return <Ficha key={ficha.name} name={ficha.name} slug={ficha.slug} onClose={cerrar}
        puedeSumar={!pathname.toLowerCase().startsWith('/seeroutine')} />
}
