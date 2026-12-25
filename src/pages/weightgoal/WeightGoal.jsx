import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { fechaLocal } from '../../services/localDate'
import { AnotarHoy } from './AnotarHoy'
import { Evolucion } from './Evolucion'
import { Fotos } from './Fotos'
import { PesoActual } from './PesoActual'
import { Registro } from './Registro'
import { cambiosDe, fechaCorta, fotosDe, ordenar, puntosDe } from './registros'

// La misma forma que lo que va a aparecer: la pantalla no salta al cargar.
const Cargando = ({ texto }) => (
    <div role="status" className="animate-pulse motion-reduce:animate-none">
        <span className="sr-only">{texto}</span>
        <div className="grid lg:grid-cols-5 gap-3 lg:gap-5">
            <div className="lg:col-span-3 h-64 rounded-3xl bg-raised" />
            <div className="lg:col-span-2 h-56 lg:h-64 rounded-3xl bg-raised" />
        </div>
        <div className="h-64 mt-8 rounded-2xl bg-raised" />
    </div>
)

export const WeightGoal = () => {
    const { authFetch, setPerfil } = useAuth()
    const { t, lang } = useLang()
    const [goals, setGoals] = useState(null)
    const [meta, setMeta] = useState(null)
    const [error, setError] = useState(false)
    const [mostrar, setMostrar] = useState(8)

    const cargar = useCallback(async () => {
        setError(false)
        const leer = async (ruta) => {
            const r = await authFetch(`${BASE_URL}${ruta}`)
            if (!r.ok) throw new Error(`${ruta}: HTTP ${r.status}`)
            return r.json()
        }
        try {
            const [lista, objetivo] = await Promise.all([leer('/goals/getPersonGoals'), leer('/goals/getTarget')])
            setGoals(lista)
            setMeta(objetivo.targetWeight ?? null)
        } catch (err) {
            console.error('Error cargando el peso:', err)
            setError(true)
        }
    }, [authFetch])
    useEffect(() => { cargar() }, [cargar])

    const registros = useMemo(() => ordenar(goals || []), [goals])
    const cambios = useMemo(() => cambiosDe(registros), [registros])
    const puntos = useMemo(() => puntosDe(registros), [registros])
    const fotos = useMemo(() => fotosDe(registros), [registros])

    const conPeso = registros.filter(r => r.kg)
    const ultimo = conPeso[0]
    const hoy = fechaLocal()

    // Nutricion calcula con el peso del perfil: si cambio aca, que se entere.
    const kgActual = ultimo?.kg ?? null
    useEffect(() => {
        if (goals) setPerfil(p => (p && p.currentWeight !== kgActual ? { ...p, currentWeight: kgActual } : p))
    }, [goals, kgActual, setPerfil])

    const guardado = (g) => setGoals(prev => [g, ...prev.filter(x => x.id !== g.id)])

    /* Devuelve el mensaje de error, o nada si se borro. */
    const borrar = async (id) => {
        try {
            const r = await authFetch(`${BASE_URL}/goals/deleteGoal/${id}`, { method: 'DELETE' })
            if (!r.ok) return t('goal.errDelete')
            setGoals(prev => prev.filter(g => g.id !== id))
        } catch {
            return t('goal.errNetwork')
        }
    }

    // El cambio es bueno si te acerca a la meta, sea bajar o subir.
    const acerca = (r) => {
        const antes = r.kg - cambios.get(r.id)
        return Boolean(meta) && Math.abs(r.kg - meta) < Math.abs(antes - meta)
    }

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight mb-4 sm:mb-6">{t('nav.weight')}</h1>

            {error ? (
                <div className="rounded-3xl bg-raised border border-line p-5 sm:p-7">
                    <h2 className="font-display text-2xl">{t('goal.loadError')}</h2>
                    <p className="text-ink-muted mt-1.5 mb-5">{t('home.errorText')}</p>
                    <button type="button" onClick={cargar} className="btn btn-primary"><RotateCcw size={18} /> {t('home.retry')}</button>
                </div>
            ) : !goals ? <Cargando texto={t('auth.loading')} /> : (
                <>
                    <div className="grid lg:grid-cols-5 gap-3 lg:gap-5">
                        <div className="lg:col-span-3 grid">
                            <PesoActual inicial={conPeso.at(-1)?.kg} ultimo={ultimo} cambio={cambios.get(ultimo?.id)} meta={meta} onMeta={setMeta}
                                fecha={ultimo && (ultimo.dia === hoy ? t('goal.today') : fechaCorta(ultimo.dia, lang))} />
                        </div>
                        <div className="lg:col-span-2 grid">
                            {/* La clave cambia con el ultimo registro: el campo arranca siempre en tu peso actual. */}
                            <AnotarHoy key={`${ultimo?.id}-${ultimo?.kg}`} ultimo={ultimo}
                                deHoy={ultimo?.dia === hoy ? ultimo : null} onGuardado={guardado} />
                        </div>
                    </div>

                    {puntos.length > 0 && <Evolucion puntos={puntos} meta={meta} />}
                    {fotos.length > 0 && <Fotos fotos={fotos} />}

                    {registros.length > 0 && (
                        <section className="mt-8">
                            <h2 className="font-display text-lg mb-3">{t('goal.history')}</h2>
                            <ul className="space-y-2">
                                {registros.slice(0, mostrar).map(r => (
                                    <Registro key={r.id} registro={r} cambio={cambios.get(r.id)} acerca={acerca(r)} onBorrar={borrar} />
                                ))}
                            </ul>
                            {registros.length > mostrar && (
                                <button type="button" onClick={() => setMostrar(v => v + 10)} className="btn btn-secondary mt-3 w-full">
                                    {t('track.showMore')}
                                </button>
                            )}
                        </section>
                    )}
                </>
            )}
        </div>
    )
}
