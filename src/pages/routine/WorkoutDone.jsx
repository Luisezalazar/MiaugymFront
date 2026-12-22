import React, { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { CloudOff, Flame, Medal } from 'lucide-react'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { formatWeight } from '../../services/format'
import { fechaLocal } from '../../services/localDate'
import { formatoDuracion } from '../../component/workout/cierre'
import { partirNombre } from '../home/inicio'

/*
  Pantalla de cierre: lo que lograste, apenas se guarda el entrenamiento.
  Los datos llegan por la navegacion (ver SeeRoutine); solo la racha se pide.
*/

const TARJETA = 'bg-raised border border-line rounded-2xl'

const Dato = ({ valor, unidad, etiqueta }) => (
    <div className={`${TARJETA} px-2 py-3 text-center min-w-0`}>
        <dt className="text-xs text-ink-muted">{etiqueta}</dt>
        <dd className="font-display text-xl sm:text-2xl text-ink leading-tight mt-0.5 whitespace-nowrap">
            {valor}{unidad && <span className="text-sm text-ink-muted"> {unidad}</span>}
        </dd>
    </div>
)

const Racha = ({ stats }) => {
    const { t } = useLang()
    const { rachaActual: actual, rachaMaxima: maxima } = stats
    if (!actual) return null
    const nota = actual === 1 ? t('done.streakFirst')
        : actual >= maxima ? t('done.streakBest') : t('done.streakKeep', { n: maxima })
    return (
        <div className="rounded-2xl bg-streak-soft text-streak p-4 flex items-center gap-3">
            <Flame size={28} className="shrink-0" />
            <div className="min-w-0">
                <p className="font-display text-xl leading-tight">{t('done.streak', { n: actual })}</p>
                <p className="text-sm">{nota}</p>
            </div>
        </div>
    )
}

export const WorkoutDone = () => {
    const cierre = useLocation().state?.cierre
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const quieto = useReducedMotion()

    // undefined: cargando. null: no se pudo, y la tarjeta no aparece.
    const [stats, setStats] = useState(undefined)
    const pedirRacha = Boolean(cierre && !cierre.offline)

    useEffect(() => {
        window.scrollTo(0, 0)
        if (!pedirRacha) return
        let vigente = true
        authFetch(`${BASE_URL}/session/getStats?today=${fechaLocal()}`)
            .then(r => (r.ok ? r.json() : null))
            .catch(() => null)
            .then(s => { if (vigente) setStats(s) })
        return () => { vigente = false }
    }, [pedirRacha, authFetch])

    if (!cierre) return <Navigate to="/progress" replace />

    const [titulo, musculos] = partirNombre(cierre.nombre || '')
    const region = lang === 'es' ? 'es-AR' : 'en-US'
    const peso = (r) => formatWeight(r.weight.toLocaleString(region, { useGrouping: false }), r.unit)

    const datos = [
        cierre.minutos && { etiqueta: t('done.duration'), valor: formatoDuracion(cierre.minutos) },
        // Sin kilos (peso corporal, o sin conexion) va la cantidad de ejercicios.
        cierre.kilos
            ? { etiqueta: t('done.lifted'), valor: cierre.kilos.toLocaleString(region), unidad: 'kg' }
            : { etiqueta: t('done.exercises'), valor: cierre.ejercicios },
        { etiqueta: t('done.sets'), valor: cierre.series },
    ].filter(Boolean)

    return (
        <div className="max-w-lg mx-auto px-4 pt-5 sm:pt-8 pb-10 space-y-3">
            <section className="relative overflow-hidden rounded-3xl bg-accent text-on-accent text-center pt-6">
                <h1 className="font-display text-3xl leading-tight px-4">{t('done.title')}</h1>
                <p className="font-medium mt-1 px-4 break-words">{titulo}</p>
                {musculos && <p className="text-sm px-4">{musculos}</p>}
                {/* El gato se asoma desde abajo de la tarjeta */}
                <div className="h-32 sm:h-48 mt-2 overflow-hidden">
                    <Motion.img src="/home-gato.webp" alt="" width="420" height="420"
                        className="w-44 sm:w-60 h-auto mx-auto"
                        initial={quieto ? false : { y: '35%' }}
                        animate={{ y: 0 }}
                        transition={{ type: 'spring', stiffness: 140, damping: 16, delay: 0.15 }} />
                </div>
            </section>

            <dl className={`grid gap-2 ${datos.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {datos.map(d => <Dato key={d.etiqueta} {...d} />)}
            </dl>

            {cierre.offline && (
                <div role="status" className={`${TARJETA} p-4 flex items-start gap-3`}>
                    <CloudOff size={22} className="shrink-0 mt-0.5 text-ink-muted" />
                    <div>
                        <p className="font-semibold text-ink">{t('done.offline')}</p>
                        <p className="text-sm text-ink-muted mt-0.5">{t('done.offlineText')}</p>
                    </div>
                </div>
            )}

            {cierre.records.length > 0 && (
                <section className={`${TARJETA} p-4`}>
                    <h2 className="font-display text-lg text-ink flex items-center gap-2">
                        <Medal size={20} className="text-ink-muted" /> {t('done.records', { n: cierre.records.length })}
                    </h2>
                    <ul className="mt-2 divide-y divide-line">
                        {cierre.records.map(r => (
                            <li key={r.name} className="flex items-center justify-between gap-3 py-2 last:pb-0">
                                <span className="text-ink min-w-0 break-words">{r.name}</span>
                                <span className="text-right shrink-0">
                                    <span className="block font-display text-lg text-ink leading-tight">{peso(r)}</span>
                                    <span className="block text-xs text-ink-muted">{t('done.before', { w: peso(r.previous) })}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {pedirRacha && stats === undefined && (
                <div className="h-[5.25rem] rounded-2xl bg-raised animate-pulse motion-reduce:animate-none" />
            )}
            {stats && <Racha stats={stats} />}

            <div className="pt-1 space-y-1">
                <Link to="/progress" className="block w-full text-center rounded-xl px-4 py-3.5 font-semibold
                    bg-accent text-on-accent hover:bg-accent-hover transition">
                    {t('home.seeProgress')}
                </Link>
                <Link to="/home" className="block text-center py-3 font-semibold text-ink-muted hover:text-ink transition">
                    {t('done.home')}
                </Link>
            </div>
        </div>
    )
}
