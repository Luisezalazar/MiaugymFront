import React, { useEffect, useMemo, useState } from 'react'
import { Search, X, Loader2, PersonStanding, Sparkles, PenLine } from 'lucide-react'
import { useAuth } from '../context/auth'
import { ExerciseFrame } from './ExerciseFrame'
import { useLang } from '../context/language'
import { BASE_URL } from '../services/apiConfig'
import { BodyMap } from './BodyMap'
import { REGIONES } from './bodyRegions'

/*
  Selector del catalogo de ejercicios.

  Se abre desde el formulario de rutina. Al elegir uno devuelve el ejercicio
  completo, para que quien lo abrio complete el nombre y guarde el vinculo
  (exerciseId) que despues permite mostrar las ilustraciones en la rutina.
*/
/*
  Una tarjeta de resultado. Fuera del componente principal para no
  redefinirla (y remontarla) en cada render.
*/
const Resultado = ({ ex, lang, onElegir }) => (
    <li>
        <button
            type="button"
            onClick={() => onElegir(ex)}
            className="w-full flex items-center gap-3 p-3 rounded-xl text-left
                bg-sunken border border-line hover:border-accent transition"
        >
            <ExerciseFrame slug={ex.slug} size={52} />
            <div className="min-w-0">
                <div className="font-medium text-ink truncate">{(lang === 'es' && ex.nameEs) || ex.name}</div>
                <div className="text-xs text-ink-muted mt-0.5 truncate">
                    {(lang === 'es' && ex.primaryMuscleEs) || ex.primaryMuscle}
                    {' · '}
                    {(lang === 'es' && ex.equipmentEs) || ex.equipment}
                </div>
            </div>
        </button>
    </li>
)

/*
  Para cambiar un ejercicio en pleno entrenamiento:
    - initialMuscle: abre ya filtrado por la zona de ese musculo (el remo es
      Back y el jalon Lats: se reemplazan entre si), sin teclado.
    - parecidoA: nombre del que se cambia; arriba van los del mismo movimiento.
    - excluir: ids que no tiene sentido ofrecer (los que ya estan hoy).
    - permitirTexto: deja usar lo escrito aunque no este en el catalogo, que
      sin senal es la unica salida.
*/
export const ExercisePicker = ({
    open, onClose, onSelect, initialSearch = '', initialMuscle = '',
    parecidoA = '', excluir = null, permitirTexto = false, titulo = '', ayuda = '',
}) => {
    const { getToken } = useAuth()
    const { t, lang } = useLang()

    const [search, setSearch] = useState('')
    const [muscle, setMuscle] = useState('')
    // Zona elegida en la figura del cuerpo (agrupa varios musculos).
    const [region, setRegion] = useState(null)
    const [equipment, setEquipment] = useState('')
    const [exercises, setExercises] = useState([])
    const [filters, setFilters] = useState({ muscles: [], equipment: [] })
    const [loading, setLoading] = useState(false)
    // El pedido no llego al servidor: no es lo mismo que "sin resultados".
    const [sinRed, setSinRed] = useState(false)
    const [recomendados, setRecomendados] = useState([])
    // Zona del musculo pedido; null si no esta en la figura (ahi se filtra por
    // el musculo a secas).
    const zona = Object.keys(REGIONES).find(k => REGIONES[k].muscles.includes(initialMuscle)) ?? null

    // Los filtros se piden una sola vez al abrir.
    useEffect(() => {
        if (!open || filters.muscles.length) return
        const token = getToken()
        if (!token) return

        fetch(`${BASE_URL}/exercise/getFilters`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(r => r.ok ? r.json() : null)
            .then(d => d && setFilters(d))
            .catch(err => console.error('Error cargando filtros:', err))
    }, [open, BASE_URL, getToken, filters.muscles.length])

    // Al abrir: arranca con el texto pedido (por ejemplo, el nombre de un
    // ejercicio escrito a mano que se quiere vincular) y sin filtros.
    useEffect(() => {
        if (!open) return
        setSearch(initialSearch || '')
        setMuscle(zona ? '' : initialMuscle)
        setRegion(zona)
        setEquipment('')
    }, [open, initialSearch, initialMuscle, zona])

    // El mismo movimiento con otro equipo, para ofrecerlo primero.
    useEffect(() => {
        setRecomendados([])
        if (!open || !parecidoA || !initialMuscle) return
        const token = getToken()
        if (!token) return
        let vigente = true
        const musculos = zona ? REGIONES[zona].muscles.join(',') : initialMuscle
        const params = new URLSearchParams({ search: parecidoA, muscle: musculos, limit: '9', lang })
        fetch(`${BASE_URL}/exercise/getExercises?${params}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
            .then(r => r.ok ? r.json() : [])
            .then(d => vigente && setRecomendados(Array.isArray(d) ? d : []))
            .catch(err => console.error('Error buscando parecidos:', err))
        return () => { vigente = false }
    }, [open, parecidoA, initialMuscle, zona, lang, getToken])

    // Busqueda con debounce: no dispara una peticion por tecla.
    useEffect(() => {
        if (!open) return
        const token = getToken()
        if (!token) return

        setLoading(true)
        const params = new URLSearchParams()
        if (search.trim()) params.set('search', search.trim())
        if (region) params.set('muscle', REGIONES[region].muscles.join(','))
        else if (muscle) params.set('muscle', muscle)
        if (equipment) params.set('equipment', equipment)
        params.set('limit', '60')
        params.set('lang', lang)

        const timer = setTimeout(() => {
            fetch(`${BASE_URL}/exercise/getExercises?${params}`, {
                headers: { Authorization: `Bearer ${token}` },
            })
                .then(r => r.ok ? r.json() : [])
                .then(d => { setExercises(Array.isArray(d) ? d : []); setSinRed(false) })
                .catch(err => {
                    console.error('Error buscando ejercicios:', err)
                    setSinRed(true)
                    setExercises([])
                })
                .finally(() => setLoading(false))
        }, 250)

        return () => clearTimeout(timer)
    }, [open, search, muscle, region, equipment, lang, getToken])

    // Cerrar con Escape.
    useEffect(() => {
        if (!open) return
        const onKey = (e) => { if (e.key === 'Escape') onClose() }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [open, onClose])

    const hayFiltros = useMemo(() => search || muscle || equipment || region, [search, muscle, equipment, region])

    /*
      Sin nada escrito ni elegido se muestra la figura: tocar un musculo es
      mas rapido que pensar como se llama el ejercicio. Apenas escribis o
      elegis algo, aparecen los resultados.
    */
    const verFigura = !search.trim() && !muscle && !region

    const directos = exercises.filter(e => e.match !== 'similar')
    const parecidos = exercises.filter(e => e.match === 'similar')

    // Recien abierto para cambiar un ejercicio: parecidos primero y despues el
    // resto del musculo. Apenas buscas o filtras, es la busqueda de siempre.
    const sugiriendo = Boolean(initialMuscle) && !search.trim() && !equipment
        && region === zona && muscle === (zona ? '' : initialMuscle)
    const ofrecible = (e) => !excluir?.includes(e.id)
    const primeros = sugiriendo ? recomendados.filter(ofrecible) : []
    const resto = sugiriendo
        ? directos.filter(e => ofrecible(e) && !primeros.some(p => p.id === e.id))
        : directos
    const cantidad = primeros.length + resto.length + parecidos.length
    const texto = search.trim()
    const usarTexto = permitirTexto && texto && (
        <button
            type="button"
            onClick={() => { onSelect({ id: null, name: texto.slice(0, 200) }); onClose() }}
            className="w-full flex items-center gap-2 mt-3 p-3 rounded-xl text-left text-sm font-medium
                border border-dashed border-line text-ink-muted hover:text-ink hover:border-accent transition"
        >
            <PenLine size={16} className="shrink-0" />
            <span className="min-w-0 break-words">{t('catalog.useTyped', { texto })}</span>
        </button>
    )
    const elegir = (ex) => { onSelect({ ...ex, name: (lang === 'es' && ex.nameEs) || ex.name }); onClose() }

    if (!open) return null

    return (
        <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 p-0 sm:p-4"
            onClick={onClose}
        >
            <div
                className="w-full sm:max-w-3xl max-h-[92vh] sm:max-h-[85vh] flex flex-col
                    bg-raised border border-line rounded-t-2xl sm:rounded-2xl shadow-xl"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label={titulo || t('catalog.title')}
            >
                {/* Encabezado */}
                <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
                    <div className="min-w-0">
                        <h2 className="text-lg font-display text-ink">{titulo || t('catalog.title')}</h2>
                        <p className="text-sm text-ink-muted mt-0.5">
                            {ayuda || (loading ? t('catalog.searching') : `${cantidad} ${cantidad === 1 ? t('catalog.result') : t('catalog.results')}`)}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label={t('catalog.close')}
                        className="p-2 rounded-md text-ink-muted hover:text-ink hover:bg-sunken transition"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Buscador y filtros */}
                <div className="px-5 pb-4 space-y-2.5 border-b border-line">
                    <div className="relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder={t('catalog.search')}
                            // Con el musculo ya elegido, el teclado taparia la lista.
                            autoFocus={!initialMuscle}
                            className="w-full pl-10 pr-3 py-2.5 rounded-lg bg-sunken border border-line text-ink
                                placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent
                                focus:border-accent transition"
                        />
                    </div>

                    <div className="flex gap-2">
                        <select
                            value={muscle}
                            onChange={(e) => { setMuscle(e.target.value); setRegion(null) }}
                            aria-label={t('catalog.allMuscles')}
                            className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-sunken border border-line text-ink text-sm
                                focus:outline-none focus:ring-2 focus:ring-accent transition"
                        >
                            <option value="">{t('catalog.allMuscles')}</option>
                            {filters.muscles.map(m => (
                                <option key={m.value} value={m.value}>{(lang === 'es' ? m.labelEs : m.label) || m.value} ({m.count})</option>
                            ))}
                        </select>

                        <select
                            value={equipment}
                            onChange={(e) => setEquipment(e.target.value)}
                            aria-label={t('catalog.allEquipment')}
                            className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-sunken border border-line text-ink text-sm
                                focus:outline-none focus:ring-2 focus:ring-accent transition"
                        >
                            <option value="">{t('catalog.allEquipment')}</option>
                            {filters.equipment.map(e => (
                                <option key={e.value} value={e.value}>{(lang === 'es' ? e.labelEs : e.label) || e.value} ({e.count})</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Resultados */}
                <div className="flex-1 overflow-y-auto px-5 py-4">
                    {region && (
                        <div className="flex items-center gap-2 mb-3">
                            <button
                                type="button"
                                onClick={() => setRegion(null)}
                                className="flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full text-sm font-medium
                                    bg-accent-soft text-accent border border-accent"
                            >
                                <PersonStanding size={15} /> {t(REGIONES[region].key)} <X size={14} />
                            </button>
                        </div>
                    )}

                    {verFigura ? (
                        <div>
                            <p className="text-center text-sm text-ink-muted mb-4">{t('body.hint')}</p>
                            <BodyMap seleccion={region} onElegir={setRegion} />
                        </div>
                    ) : loading && cantidad === 0 ? (
                        <div className="flex items-center justify-center gap-2 py-16 text-ink-muted">
                            <Loader2 size={18} className="animate-spin" />
                            <span className="text-sm">{t('catalog.searching')}</span>
                        </div>
                    ) : cantidad === 0 ? (
                        <>
                            <div className="text-center py-12">
                                <p className="text-ink font-medium">{t(sinRed ? 'catalog.offline' : 'catalog.noResults')}</p>
                                <p className="text-sm text-ink-muted mt-1">
                                    {sinRed
                                        ? t(permitirTexto ? 'catalog.offlineType' : 'catalog.offlineHint')
                                        : hayFiltros ? t('catalog.tryOther') : t('catalog.empty')}
                                </p>
                            </div>
                            {usarTexto}
                        </>
                    ) : (
                        <>
                            {primeros.length > 0 && (
                                <>
                                    <h3 className="flex items-center gap-1.5 mb-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">
                                        <Sparkles size={14} /> {t('catalog.similar')}
                                    </h3>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-5">
                                        {primeros.map((ex) => <Resultado key={ex.id} ex={ex} lang={lang} onElegir={elegir} />)}
                                    </ul>
                                    {resto.length > 0 && (
                                        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">
                                            {t('catalog.sameMuscle')}
                                        </h3>
                                    )}
                                </>
                            )}
                            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {resto.map((ex) => <Resultado key={ex.id} ex={ex} lang={lang} onElegir={elegir} />)}
                            </ul>

                            {/* Mismo movimiento con otro equipo o angulo */}
                            {parecidos.length > 0 && (
                                <>
                                    <h3 className="flex items-center gap-1.5 mt-5 mb-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">
                                        <Sparkles size={14} /> {t('catalog.similar')}
                                    </h3>
                                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        {parecidos.map((ex) => <Resultado key={ex.id} ex={ex} lang={lang} onElegir={elegir} />)}
                                    </ul>
                                </>
                            )}
                            {usarTexto}
                        </>
                    )}
                </div>

                {/* Atribucion: la licencia CC BY-SA 4.0 la exige */}
                <div className="px-5 py-3 border-t border-line">
                    <p className="text-xs text-ink-faint">
                        {t('catalog.illustrationsBy')}{' '}
                        <a href="https://bryllim.com" target="_blank" rel="noreferrer"
                            className="hover:text-accent underline underline-offset-2">Bryl Lim</a>
                        {' '}{t('footer.and')}{' '}
                        <a href="https://github.com/everkinetic/data" target="_blank" rel="noreferrer"
                            className="hover:text-accent underline underline-offset-2">Everkinetic</a>
                        {' · '}
                        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer"
                            className="hover:text-accent underline underline-offset-2">CC BY-SA 4.0</a>
                    </p>
                </div>
            </div>
        </div>
    )
}
