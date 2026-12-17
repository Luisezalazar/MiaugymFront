import React, { useEffect, useId, useRef, useState } from 'react'
import { Loader2, PenLine } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'
import { BASE_URL } from '../services/apiConfig'
import { ExerciseFrame } from './ExerciseFrame'

/*
  Campo "Nombre" del ejercicio con sugerencias del catalogo.

  Mientras escribis aparecen los ejercicios mas parecidos (la misma busqueda
  del catalogo: tolera errores de tipeo y trae variantes). Tocar uno lo
  vincula con su ilustracion; si no esta, seguis escribiendo o tocas "Usar
  ... sin ilustracion" y se guarda con tu nombre, como siempre.

  Es un combobox accesible: flechas para moverse, Enter para elegir y
  Escape para cerrar. Enter con la lista abierta no envia el formulario.
*/

const MAXIMO = 6
const MINIMO = 2   // letras antes de empezar a sugerir

export const ExerciseNameInput = ({ value, onChange, onSelect, placeholder, required, inputId, className = '', listaClassName = '' }) => {
    const { getToken } = useAuth()
    const { t, lang } = useLang()
    const idLista = useId()

    const [abierto, setAbierto] = useState(false)
    const [resultados, setResultados] = useState([])
    const [cargando, setCargando] = useState(false)
    const [activo, setActivo] = useState(-1)
    // Texto para el que se eligio "usar sin ilustracion": no se vuelve a
    // sugerir hasta que lo cambies.
    const [descartado, setDescartado] = useState(null)
    const cerrarTimer = useRef(null)

    const texto = value.trim()
    const buscar = abierto && texto.length >= MINIMO && texto !== descartado

    useEffect(() => {
        if (!buscar) return
        const token = getToken()
        if (!token) return
        const control = new AbortController()
        setCargando(true)
        const timer = setTimeout(() => {
            const params = new URLSearchParams({ search: texto, limit: String(MAXIMO), lang })
            fetch(`${BASE_URL}/exercise/getExercises?${params}`, {
                headers: { Authorization: `Bearer ${token}` },
                signal: control.signal,
            })
                .then(r => (r.ok ? r.json() : []))
                .then(d => { setResultados(Array.isArray(d) ? d.slice(0, MAXIMO) : []); setActivo(-1) })
                .catch(err => { if (err.name !== 'AbortError') setResultados([]) })
                .finally(() => setCargando(false))
        }, 220)
        return () => { clearTimeout(timer); control.abort() }
    }, [buscar, texto, lang, getToken])

    useEffect(() => () => clearTimeout(cerrarTimer.current), [])

    const nombreDe = (ex) => (lang === 'es' && ex.nameEs) || ex.name
    const elegir = (ex) => {
        onSelect({ ...ex, name: nombreDe(ex) })
        setAbierto(false)
    }
    const usarPropio = () => {
        setDescartado(texto)
        setAbierto(false)
    }

    // Opciones navegables: las sugerencias y al final "usar mi nombre".
    const total = resultados.length + 1
    const alTeclear = (e) => {
        if (!buscar) return
        if (e.key === 'ArrowDown') { e.preventDefault(); setActivo(i => (i + 1) % total) }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActivo(i => (i <= 0 ? total - 1 : i - 1)) }
        else if (e.key === 'Escape') { setAbierto(false) }
        else if (e.key === 'Enter' && activo >= 0) {
            e.preventDefault()
            if (activo < resultados.length) elegir(resultados[activo])
            else usarPropio()
        }
    }

    const mostrar = buscar && (resultados.length > 0 || !cargando)
    const opcionId = (i) => `${idLista}-op-${i}`

    return (
        <div className={className}>
          <div className="relative">
            <input
                id={inputId}
                type="text"
                value={value}
                onChange={(e) => { onChange(e.target.value); setAbierto(true) }}
                onFocus={() => setAbierto(true)}
                // Se cierra con un respiro para que el toque en una opcion llegue.
                onBlur={() => { cerrarTimer.current = setTimeout(() => setAbierto(false), 150) }}
                onKeyDown={alTeclear}
                role="combobox"
                aria-expanded={mostrar}
                aria-controls={idLista}
                aria-autocomplete="list"
                aria-activedescendant={mostrar && activo >= 0 ? opcionId(activo) : undefined}
                autoComplete="off"
                required={required}
                className="w-full px-3 py-2.5 pr-9 rounded-lg bg-sunken border border-line text-ink placeholder:text-ink-faint
                    focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition"
                placeholder={placeholder}
            />
            {buscar && cargando && (
                <Loader2 size={16} className="absolute right-3 top-1/2 -translate-y-1/2 animate-spin text-ink-faint" />
            )}
          </div>

            {mostrar && (
                <ul
                    id={idLista}
                    role="listbox"
                    aria-label={t('form.suggestions')}
                    // Va dentro del flujo y no flotando: empuja Peso/Series/Reps
                    // hacia abajo. Flotando los tapaba y, en el celular, tocar
                    // "Series" con la lista abierta elegia una sugerencia.
                    className={`relative mt-1.5 max-h-72 overflow-y-auto p-1.5
                        bg-raised border border-line rounded-xl shadow-lg ${listaClassName}`}
                >
                    {resultados.length > 0 && (
                        <li className="px-2 pt-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-faint" role="presentation">
                            {t('form.suggestions')}
                        </li>
                    )}
                    {resultados.map((ex, i) => (
                        <li
                            key={ex.id}
                            id={opcionId(i)}
                            role="option"
                            aria-selected={activo === i}
                            // mousedown y no click: el input no pierde el foco antes de elegir.
                            onMouseDown={(e) => { e.preventDefault(); elegir(ex) }}
                            onMouseEnter={() => setActivo(i)}
                            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition
                                ${activo === i ? 'bg-accent-soft' : 'hover:bg-sunken'}`}
                        >
                            <ExerciseFrame slug={ex.slug} size={40} />
                            <div className="min-w-0 flex-1">
                                <div className="text-sm font-medium text-ink leading-snug line-clamp-2">{nombreDe(ex)}</div>
                                <div className="text-xs text-ink-muted truncate">
                                    {(lang === 'es' && ex.primaryMuscleEs) || ex.primaryMuscle}
                                    {' · '}
                                    {(lang === 'es' && ex.equipmentEs) || ex.equipment}
                                </div>
                            </div>
                            {ex.match === 'similar' && (
                                <span className="shrink-0 text-[10px] font-medium px-1.5 py-0.5 rounded bg-sunken text-ink-faint">
                                    {t('form.similarTag')}
                                </span>
                            )}
                        </li>
                    ))}

                    <li
                        id={opcionId(resultados.length)}
                        role="option"
                        aria-selected={activo === resultados.length}
                        onMouseDown={(e) => { e.preventDefault(); usarPropio() }}
                        onMouseEnter={() => setActivo(resultados.length)}
                        className={`flex items-start gap-3 p-2 rounded-lg cursor-pointer transition
                            ${resultados.length ? 'mt-1 border-t border-line rounded-t-none pt-2.5' : ''}
                            ${activo === resultados.length ? 'bg-accent-soft' : 'hover:bg-sunken'}`}
                    >
                        <span className="w-10 h-10 shrink-0 rounded-lg bg-sunken border border-line flex items-center justify-center text-ink-faint">
                            <PenLine size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium text-ink leading-snug line-clamp-2 break-words">
                                {t('form.useCustom').replace('{name}', texto)}
                            </div>
                            <div className="text-xs text-ink-muted">
                                {resultados.length ? t('form.useCustomHint') : t('form.noMatch')}
                            </div>
                        </div>
                    </li>
                </ul>
            )}
        </div>
    )
}
