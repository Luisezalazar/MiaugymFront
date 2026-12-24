import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Check, Plus, RotateCcw, Search, X } from 'lucide-react'
import { ExerciseFrame } from '../../../component/ExerciseFrame'
import { ExercisePicker } from '../../../component/ExercisePicker'
import { REGIONES } from '../../../component/bodyRegions'
import { useAuth } from '../../../context/auth'
import { useLang } from '../../../context/language'
import { BASE_URL } from '../../../services/apiConfig'
import { porZona } from '../../../services/armarRutina'

const A_LA_VISTA = 4

const Fila = ({ ejercicio, nombre, detalle, elegido, onClick }) => (
    <li>
        <button type="button" onClick={onClick} aria-pressed={elegido}
            className={`w-full h-full flex items-center gap-3 p-3 rounded-2xl border text-left transition
                ${elegido ? 'border-accent bg-accent-soft' : 'border-line bg-raised hover:border-accent'}`}>
            <ExerciseFrame slug={ejercicio.slug} size={52} />
            <span className="flex-1 min-w-0">
                <span className="block font-medium leading-snug break-words">{nombre}</span>
                <span className="block text-sm text-ink-muted">{detalle}</span>
            </span>
            <span aria-hidden="true" className={`w-7 h-7 shrink-0 grid place-items-center rounded-full border
                ${elegido ? 'bg-accent border-accent text-on-accent' : 'border-line-strong text-ink-muted'}`}>
                {elegido ? <Check size={16} strokeWidth={3} /> : <Plus size={16} />}
            </span>
        </button>
    </li>
)

export const PasoEjercicios = ({ zonas, elegidos, onAlternar, onAgregar }) => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const [catalogo, setCatalogo] = useState(null)
    const [error, setError] = useState(false)
    const [equipo, setEquipo] = useState('')
    const [abiertas, setAbiertas] = useState([])
    const [buscando, setBuscando] = useState(false)

    const musculos = zonas.flatMap(z => REGIONES[z].muscles).join(',')
    const cargar = useCallback(async () => {
        if (!musculos) { setCatalogo([]); return }
        setError(false)
        try {
            const r = await authFetch(`${BASE_URL}/exercise/getExercises?${new URLSearchParams({ muscle: musculos, limit: '300', lang })}`)
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            setCatalogo(await r.json())
        } catch (e) {
            console.error('Error cargando ejercicios:', e)
            setError(true)
        }
    }, [authFetch, musculos, lang])
    useEffect(() => { cargar() }, [cargar])

    const nombreDe = (e) => (lang === 'es' && e.nameEs) || e.name
    const equipoDe = (e) => (lang === 'es' && e.equipmentEs) || e.equipment
    const equipos = useMemo(() => [...new Map((catalogo || []).map(e => [e.equipment, (lang === 'es' && e.equipmentEs) || e.equipment])).entries()]
        .sort((a, b) => a[1].localeCompare(b[1])), [catalogo, lang])
    const grupos = useMemo(
        () => porZona((catalogo || []).filter(e => !equipo || e.equipment === equipo), zonas), [catalogo, equipo, zonas])

    const estaElegido = (e) => elegidos.some(x => x.exerciseId === e.id)
    // Los del buscador que no son de las zonas elegidas, o escritos a mano.
    const aparte = elegidos.filter(x => !(catalogo || []).some(e => e.id === x.exerciseId))
    const cerrarBuscador = useCallback(() => setBuscando(false), [])

    return (
        <div>
            <div className="flex flex-wrap gap-2 mb-6">
                <button type="button" onClick={() => setBuscando(true)} className="btn btn-secondary flex-1 sm:flex-none">
                    <Search size={18} /> {t('crear.searchOther')}
                </button>
                {equipos.length > 1 && (
                    <select value={equipo} onChange={(e) => setEquipo(e.target.value)} aria-label={t('catalog.allEquipment')} className="campo flex-1 sm:flex-none min-w-0">
                        <option value="">{t('catalog.allEquipment')}</option>
                        {equipos.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
                    </select>
                )}
            </div>

            {aparte.length > 0 && catalogo && (
                <section className="mb-7">
                    <h2 className="font-display text-lg mb-3">{t('crear.added')}</h2>
                    <ul className="grid sm:grid-cols-2 gap-2">
                        {aparte.map(x => (
                            <li key={x.clave} className="flex items-center gap-3 p-3 rounded-2xl border border-accent bg-accent-soft">
                                <ExerciseFrame slug={x.slug} size={52} />
                                <span className="flex-1 min-w-0 font-medium leading-snug break-words">{x.name}</span>
                                <button type="button" onClick={() => onAlternar(x)} aria-label={t('crear.remove', { m: x.name })}
                                    className="w-10 h-10 grid place-items-center rounded-lg text-ink-muted hover:text-ink transition">
                                    <X size={18} />
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {error ? (
                <div role="alert" className="rounded-2xl border border-line bg-raised p-5">
                    <p className="font-semibold">{t('crear.loadError')}</p>
                    <button type="button" onClick={cargar} className="btn btn-secondary mt-4"><RotateCcw size={18} /> {t('form.retry')}</button>
                </div>
            ) : !catalogo ? (
                <div role="status" className="grid sm:grid-cols-2 gap-2 animate-pulse motion-reduce:animate-none">
                    <span className="sr-only">{t('auth.loading')}</span>
                    {[0, 1, 2, 3, 4, 5].map(i => <div key={i} className="h-20 rounded-2xl bg-raised" />)}
                </div>
            ) : zonas.length === 0 ? (
                aparte.length === 0 && <p className="text-ink-muted">{t('crear.noZones')}</p>
            ) : (
                <div className="space-y-7">
                    {grupos.map(({ id, ejercicios }) => {
                        const abierta = abiertas.includes(id)
                        // Cerrada muestra los primeros, mas los que elegiste de abajo.
                        const visibles = abierta ? ejercicios : ejercicios.filter((e, i) => i < A_LA_VISTA || estaElegido(e))
                        const ocultos = ejercicios.length - visibles.length
                        return (
                            <section key={id}>
                                <h2 className="font-display text-lg mb-3">{t(REGIONES[id].key)}</h2>
                                {ejercicios.length === 0 && <p className="text-sm text-ink-muted">{t('crear.noneWithEquipment')}</p>}
                                <ul className="grid sm:grid-cols-2 gap-2">
                                    {visibles.map(e => (
                                        <Fila key={e.id} ejercicio={e} nombre={nombreDe(e)} detalle={equipoDe(e)} elegido={estaElegido(e)}
                                            onClick={() => onAlternar({ ...e, name: nombreDe(e), exerciseId: e.id })} />
                                    ))}
                                </ul>
                                {(ocultos > 0 || abierta) && (
                                    <button type="button" aria-expanded={abierta}
                                        onClick={() => setAbiertas(a => (abierta ? a.filter(z => z !== id) : [...a, id]))}
                                        className="mt-2 py-2 text-sm font-semibold text-accent hover:underline underline-offset-4">
                                        {abierta ? t('prog.showLess') : t('crear.more', { n: ocultos })}
                                    </button>
                                )}
                            </section>
                        )
                    })}
                </div>
            )}

            <ExercisePicker open={buscando} onClose={cerrarBuscador} permitirTexto
                excluir={elegidos.map(x => x.exerciseId).filter(Boolean)}
                onSelect={(e) => onAgregar({ ...e, exerciseId: e.id })} />
        </div>
    )
}
