import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronRight, RotateCcw, Search, X } from 'lucide-react'
import { BodyMap } from '../../component/BodyMap'
import { REGIONES } from '../../component/bodyRegions'
import { ExerciseFrame } from '../../component/ExerciseFrame'
import { useAbrirFicha } from '../../component/ficha/useAbrirFicha'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { porZona } from '../../services/armarRutina'

/*
  Catalogo: todos los ejercicios, por musculo o equipamiento. Tocar uno abre
  su ficha.

  Lo elegido va en la direccion, asi recargar o volver no lo pierde.
*/

const A_LA_VISTA = 4
const ZONAS = Object.keys(REGIONES)
// Los de movilidad no son de ningun musculo del dibujo: van en su grupo.
const MOVILIDAD = 'Mobility'
// El servidor da hasta 300 por pedido y el catalogo tiene mas: se pide en dos.
const MITADES = [ZONAS.slice(0, 6), ZONAS.slice(6)]
    .map((zonas, i) => [...zonas.flatMap(z => REGIONES[z].muscles), ...(i ? [MOVILIDAD] : [])].join(','))

const Lista = ({ ejercicios, onAbrir }) => {
    const { lang } = useLang()
    return (
        <ul className="grid sm:grid-cols-2 gap-2">
            {ejercicios.map(e => (
                <li key={e.id}>
                    <button type="button" onClick={() => onAbrir((lang === 'es' && e.nameEs) || e.name, e.slug)}
                        className="w-full h-full flex items-center gap-3 p-3 rounded-2xl border border-line bg-raised hover:border-accent text-left transition">
                        <ExerciseFrame slug={e.slug} size={56} />
                        <span className="flex-1 min-w-0">
                            <span className="block font-medium leading-snug break-words">{(lang === 'es' && e.nameEs) || e.name}</span>
                            <span className="block text-sm text-ink-muted">{(lang === 'es' && e.equipmentEs) || e.equipment}</span>
                        </span>
                        <ChevronRight size={18} className="shrink-0 text-ink-faint" />
                    </button>
                </li>
            ))}
        </ul>
    )
}

export const Exercises = () => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const abrirFicha = useAbrirFicha()
    const [params, setParams] = useSearchParams()
    const [catalogo, setCatalogo] = useState(null)
    const [error, setError] = useState(false)
    // Lo que devolvio la busqueda, con el pedido al que corresponde.
    const [busqueda, setBusqueda] = useState(null)
    const resultadosRef = useRef(null)

    const texto = params.get('q') || ''
    const equipo = params.get('equipo') || ''
    const zona = REGIONES[params.get('zona')] ? params.get('zona') : null

    const cambiar = (cambios) => setParams(previos => {
        const p = new URLSearchParams(previos)
        for (const [k, v] of Object.entries(cambios)) {
            if (v) p.set(k, v)
            else p.delete(k)
        }
        return p
    }, { replace: true })

    const elegirZona = (id) => {
        cambiar({ zona: id })
        // En el celular la lista queda debajo del dibujo: se lleva la vista ahi.
        if (id && !window.matchMedia('(min-width: 64rem)').matches) {
            requestAnimationFrame(() => resultadosRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
        }
    }

    const pedir = useCallback(async (filtros) => {
        const r = await authFetch(`${BASE_URL}/exercise/getExercises?${new URLSearchParams({ ...filtros, lang })}`)
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        return r.json()
    }, [authFetch, lang])

    const cargar = useCallback(async () => {
        setError(false)
        try {
            const partes = await Promise.all(MITADES.map(muscle => pedir({ muscle, limit: '300' })))
            setCatalogo(partes.flat())
        } catch (e) {
            console.error('Error cargando el catalogo:', e)
            setError(true)
        }
    }, [pedir])
    useEffect(() => { cargar() }, [cargar])

    // Buscar lo hace el servidor: entiende los dos idiomas, sinonimos y errores de tipeo.
    const consulta = texto.trim() && new URLSearchParams({
        search: texto.trim(), limit: '60',
        ...(zona ? { muscle: REGIONES[zona].muscles.join(',') } : {}),
        ...(equipo ? { equipment: equipo } : {}),
    }).toString()
    const [intento, setIntento] = useState(0)
    useEffect(() => {
        if (!consulta) return
        let vigente = true
        const espera = setTimeout(() => {
            pedir(Object.fromEntries(new URLSearchParams(consulta)))
                .then(lista => vigente && setBusqueda({ consulta, lista }))
                .catch(e => {
                    console.error('Error buscando ejercicios:', e)
                    if (vigente) setBusqueda({ consulta, lista: null })
                })
        }, 250)
        return () => { vigente = false; clearTimeout(espera) }
    }, [consulta, pedir, intento])

    const equipos = useMemo(() => [...new Map((catalogo || []).map(e => [e.equipment, (lang === 'es' && e.equipmentEs) || e.equipment])).entries()]
        .sort((a, b) => a[1].localeCompare(b[1])), [catalogo, lang])

    const grupos = useMemo(() => {
        const lista = (catalogo || []).filter(e => !equipo || e.equipment === equipo)
        if (zona) return porZona(lista, [zona])
        return [...porZona(lista, ZONAS), { id: MOVILIDAD, ejercicios: lista.filter(e => e.primaryMuscle === MOVILIDAD) }]
    }, [catalogo, equipo, zona])

    const nombreDe = (id) => (id === MOVILIDAD ? t('cat.mobility') : t(REGIONES[id].key))
    const conResultados = grupos.filter(g => g.ejercicios.length > 0)
    const directos = busqueda?.lista?.filter(e => e.match !== 'similar') || []
    const parecidos = busqueda?.lista?.filter(e => e.match === 'similar') || []
    const buscando = Boolean(consulta) && !busqueda
    const falloBusqueda = Boolean(consulta) && busqueda && !busqueda.lista

    const vacio = (
        <div className="text-center py-12">
            <p className="font-semibold">{t('catalog.noResults')}</p>
            <p className="text-sm text-ink-muted mt-1">{t('catalog.tryOther')}</p>
        </div>
    )

    return (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight">{t('cat.title')}</h1>
            <p className="text-ink-muted mt-1 mb-5">{t('cat.text')}</p>

            <div className="flex flex-wrap gap-2 mb-6">
                <div className="relative flex-1 basis-full sm:basis-64 min-w-0">
                    <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint pointer-events-none" />
                    <input type="search" value={texto} onChange={(e) => cambiar({ q: e.target.value })} autoComplete="off"
                        placeholder={t('catalog.search')} aria-label={t('catalog.search')} className="campo w-full pl-10 pr-3" />
                </div>
                <select value={equipo} onChange={(e) => cambiar({ equipo: e.target.value })} aria-label={t('catalog.allEquipment')}
                    className="campo flex-1 sm:flex-none sm:w-60 min-w-0">
                    <option value="">{t('catalog.allEquipment')}</option>
                    {/* Recargada con un filtro, la opcion existe antes que la lista. */}
                    {equipo && !catalogo && <option value={equipo}>{equipo}</option>}
                    {equipos.map(([valor, nombre]) => <option key={valor} value={valor}>{nombre}</option>)}
                </select>
            </div>

            <div className="grid lg:grid-cols-[20rem_minmax(0,1fr)] gap-6 lg:gap-10 items-start">
                {/* Buscando por nombre, en el celular el dibujo taparia los resultados. */}
                <section aria-label={t('cat.byMuscle')} className={`lg:sticky lg:top-20 ${consulta ? 'hidden lg:block' : ''}`}>
                    <div className="max-w-72 lg:max-w-none mx-auto">
                        <BodyMap seleccion={zona} onElegir={elegirZona} />
                    </div>
                </section>

                <div ref={resultadosRef} className="scroll-mt-20 min-w-0" aria-busy={!catalogo || buscando}>
                    {zona && (
                        <button type="button" onClick={() => elegirZona(null)} aria-label={t('crear.remove', { m: nombreDe(zona) })}
                            className="flex items-center gap-1.5 mb-4 rounded-full border border-accent bg-accent-soft pl-3 pr-2 py-1.5 text-sm">
                            {nombreDe(zona)} <X size={14} className="text-ink-muted" />
                        </button>
                    )}

                    {(consulta ? falloBusqueda : error) ? (
                        <div role="alert" className="rounded-2xl border border-line bg-raised p-5">
                            <p className="font-semibold">{t('crear.loadError')}</p>
                            <p className="text-sm text-ink-muted mt-1">{t('home.errorText')}</p>
                            <button type="button" className="btn btn-secondary mt-4"
                                onClick={() => { if (error) cargar(); if (consulta) { setBusqueda(null); setIntento(n => n + 1) } }}>
                                <RotateCcw size={18} /> {t('home.retry')}
                            </button>
                        </div>
                    ) : (consulta ? buscando : !catalogo) ? (
                        <div role="status" className="grid sm:grid-cols-2 gap-2 animate-pulse motion-reduce:animate-none">
                            <span className="sr-only">{t('auth.loading')}</span>
                            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-20 rounded-2xl bg-raised" />)}
                        </div>
                    ) : consulta ? (
                        <div className={busqueda.consulta === consulta ? '' : 'opacity-60 transition-opacity'}>
                            <p role="status" className="text-sm text-ink-muted mb-3">
                                {busqueda.lista.length} {t(busqueda.lista.length === 1 ? 'catalog.result' : 'catalog.results')}
                            </p>
                            {busqueda.lista.length === 0 && vacio}
                            <Lista ejercicios={directos} onAbrir={abrirFicha} />
                            {parecidos.length > 0 && (
                                <>
                                    <h2 className={`font-display text-lg mb-3 ${directos.length ? 'mt-7' : ''}`}>{t('catalog.similar')}</h2>
                                    <Lista ejercicios={parecidos} onAbrir={abrirFicha} />
                                </>
                            )}
                        </div>
                    ) : conResultados.length === 0 ? vacio : (
                        <div className="space-y-8">
                            {conResultados.map(({ id, ejercicios }) => {
                                // Movilidad no se puede elegir en el dibujo: va entera.
                                const completa = zona === id || id === MOVILIDAD
                                return (
                                    <section key={id}>
                                        <h2 className="flex items-baseline gap-2 mb-3">
                                            <span className="font-display text-xl">{nombreDe(id)}</span>
                                            <span className="text-sm text-ink-muted tabular-nums">{ejercicios.length}</span>
                                        </h2>
                                        <Lista ejercicios={completa ? ejercicios : ejercicios.slice(0, A_LA_VISTA)} onAbrir={abrirFicha} />
                                        {!completa && ejercicios.length > A_LA_VISTA && (
                                            <button type="button" onClick={() => { elegirZona(id); resultadosRef.current?.scrollIntoView({ block: 'start' }) }}
                                                className="mt-2 py-2 text-sm font-semibold text-accent hover:underline underline-offset-4">
                                                {t('cat.seeAll', { n: ejercicios.length, m: nombreDe(id).toLowerCase() })}
                                            </button>
                                        )}
                                    </section>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
