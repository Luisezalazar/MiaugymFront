import { AlertCircle, ArrowLeft, Check, Plus, RotateCcw } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ExercisePicker } from '../../component/ExercisePicker'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { valoresPara } from '../../services/armarRutina'
import { esquemaPara } from '../../services/planEntrenamiento'
import { PasoAjustes } from './crear/PasoAjustes'

/*
  La rutina llega por el estado de la navegacion desde MyRoutine. Si no esta
  (recarga, link directo) o es de otra rutina, se pide al back por el :id de
  la URL. El formulario se monta recien cuando hay rutina, asi sus estados se
  inicializan con los datos reales y no quedan vacios.
*/
export const EditRoutine = () => {

    const { id } = useParams()
    const { state } = useLocation()
    const navigate = useNavigate()
    const { getToken } = useAuth()
    const { t } = useLang()

    const fromState = state?.routine && String(state.routine.id) === String(id) ? state.routine : null
    const hasState = Boolean(fromState)

    const [fetched, setFetched] = useState(null)
    // Id cuya carga fallo (error de red o del servidor), para ofrecer reintentar.
    const [failedId, setFailedId] = useState(null)
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        if (hasState) return
        // Un id que no es numero no existe: mismo trato que un 404.
        if (!/^\d+$/.test(id)) {
            navigate('/myRoutine', { replace: true })
            return
        }
        const token = getToken()
        if (!token) return

        const controller = new AbortController()
        fetch(`${BASE_URL}/Routine/getRoutine/${id}`, {
            headers: { Authorization: `Bearer ${token}` },
            signal: controller.signal,
        })
            .then(async r => {
                // 404: no existe o es de otro usuario.
                if (r.status === 404) {
                    navigate('/myRoutine', { replace: true })
                    return
                }
                if (!r.ok) throw new Error(`HTTP ${r.status}`)
                setFetched(await r.json())
            })
            .catch(err => {
                if (err.name === 'AbortError') return
                console.error('Error cargando la rutina:', err)
                setFailedId(id)
            })
        return () => controller.abort()
    }, [hasState, id, getToken, navigate, attempt])

    const routine = fromState || (fetched && String(fetched.id) === String(id) ? fetched : null)

    if (routine) return <EditRoutineForm key={routine.id} routine={routine} />

    if (failedId === id) {
        return (
            <div className="max-w-md mx-auto px-4 py-16 text-center">
                <h1 className="text-lg font-display text-ink">{t('form.loadRoutineError')}</h1>
                <p className="text-sm text-ink-muted mt-1.5">{t('form.loadRoutineErrorText')}</p>
                <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
                    <button type="button"
                        onClick={() => { setFailedId(null); setAttempt(a => a + 1) }}
                        className="btn btn-primary">
                        <RotateCcw size={18} /> {t('form.retry')}
                    </button>
                    <Link to="/myRoutine"
                        className="btn btn-secondary">
                        <ArrowLeft size={18} /> {t('train.back')}
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="max-w-md mx-auto px-4 py-16 text-center" role="status" aria-live="polite">
            <p className="text-lg font-semibold text-ink mb-4">{t('form.loadingRoutine')}</p>
            <div className="progress-track" />
        </div>
    )
}

// De como la guarda el back a como la usan las tarjetas.
const aTarjeta = (ex) => ({
    clave: `r${ex.id}`,
    id: ex.id,
    name: ex.name,
    weight: String(ex.weight ?? ''),
    series: Math.max(1, parseInt(ex.series) || 1),
    repetitions: String(ex.repetitions ?? ''),
    unit: ex.unit || 'kg',
    // Sin el vinculo al catalogo se pierden las ilustraciones.
    exerciseId: ex.exerciseId ?? null,
    slug: ex.exercise?.slug ?? null,
    equipment: ex.exercise?.equipment ?? null,
    primaryMuscle: ex.exercise?.primaryMuscle ?? null,
})

const EditRoutineForm = ({ routine }) => {
    const navigate = useNavigate()
    const { perfil, authFetch } = useAuth()
    const { t } = useLang()

    const [inicial] = useState(() => ({
        nombre: routine.name || '',
        descanso: Number(routine.duration) || 0,
        ejercicios: (routine.routineExercise || []).map(aTarjeta),
    }))
    const [nombre, setNombre] = useState(inicial.nombre)
    const [descanso, setDescanso] = useState(inicial.descanso)
    const [ejercicios, setEjercicios] = useState(inicial.ejercicios)
    // null = cerrado, 'nuevo' = agregar, o la clave del que se cambia.
    const [buscando, setBuscando] = useState(null)
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    const hayCambios = JSON.stringify({ nombre, descanso, ejercicios }) !== JSON.stringify(inicial)
    const cambiado = ejercicios.find(x => x.clave === buscando)
    const cerrarBuscador = useCallback(() => setBuscando(null), [])

    // Recargar o cerrar la pestaña con cambios: el navegador pregunta.
    useEffect(() => {
        if (!hayCambios) return
        const avisar = (e) => e.preventDefault()
        window.addEventListener('beforeunload', avisar)
        return () => window.removeEventListener('beforeunload', avisar)
    }, [hayCambios])

    const mover = (i, d) => setEjercicios(lista => {
        const nueva = [...lista]
        const [x] = nueva.splice(i, 1)
        nueva.splice(i + d, 0, x)
        return nueva
    })

    const elegir = (e) => {
        const datos = {
            exerciseId: e.id ?? null, slug: e.slug ?? null, name: e.name,
            equipment: e.equipment ?? null, primaryMuscle: e.primaryMuscle ?? null,
        }
        // Al cambiarlo quedan sus series, repeticiones y peso.
        setEjercicios(lista => (cambiado
            ? lista.map(x => (x.clave === cambiado.clave ? { ...x, ...datos } : x))
            : [...lista, {
                clave: `n${Date.now()}`, weight: '', unit: 'kg', ...datos,
                ...valoresPara(e, esquemaPara(perfil?.fitnessGoal, perfil?.experience)),
            }]))
    }

    const volver = () => {
        if (hayCambios && !window.confirm(t('editar.confirmLeave'))) return
        navigate('/myRoutine')
    }

    const guardar = async () => {
        setGuardando(true)
        setError('')
        try {
            const res = await authFetch(`${BASE_URL}/routine/updateRoutine/${routine.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: nombre.trim(),
                    duration: descanso || null,
                    routineExercise: ejercicios.map(({ id, name, exerciseId, weight, unit, series, repetitions }) =>
                        ({ id, name, exerciseId, weight: weight.trim(), unit, series, repetitions: repetitions.trim() })),
                }),
            })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            // replace: con "atras" volveria a esta pantalla con los datos viejos.
            navigate('/myRoutine', { replace: true })
        } catch (e) {
            console.error('Error guardando la rutina:', e)
            setError(t('editar.saveError'))
            setGuardando(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8">
            <h1 className="font-display text-3xl leading-tight mb-6">{t('editar.title')}</h1>

            <div className="mb-7">
                <label htmlFor="nombre-rutina" className="block text-sm font-semibold mb-2">{t('form.routineName')}</label>
                <input id="nombre-rutina" type="text" value={nombre} onChange={(e) => setNombre(e.target.value)}
                    maxLength={80} autoComplete="off" className="campo campo-lg w-full" placeholder={t('crear.namePlaceholder')} />
            </div>

            <PasoAjustes elegidos={ejercicios} onMover={mover} minimo={1}
                onQuitar={(id) => setEjercicios(lista => lista.filter(x => x.clave !== id))}
                onCambiar={(id, c) => setEjercicios(lista => lista.map(x => (x.clave === id ? { ...x, ...c } : x)))}
                onReemplazar={setBuscando}
                descanso={descanso} descansoSugerido={inicial.descanso} onDescanso={setDescanso} />

            <button type="button" onClick={() => setBuscando('nuevo')} className="btn btn-dashed w-full mt-3">
                <Plus size={18} /> {t('form.addExercise')}
            </button>

            <div className="sticky z-30 bottom-[calc(4rem+env(safe-area-inset-bottom))] lg:bottom-0 -mx-4 sm:-mx-6 mt-8 px-4 sm:px-6 py-3
                bg-surface/95 backdrop-blur border-t border-line">
                {error && (
                    <p role="alert" className="flex items-start gap-2 mb-3 text-sm text-danger">
                        <AlertCircle size={18} className="shrink-0 mt-px" /> {error}
                    </p>
                )}
                <div className="flex items-center gap-3">
                    <button type="button" onClick={volver} disabled={guardando} aria-label={t('train.back')} className="btn btn-secondary btn-lg">
                        <ArrowLeft size={18} /> <span className="hidden sm:inline">{t('onb.back')}</span>
                    </button>
                    <button type="button" onClick={guardar} className="btn btn-primary btn-lg flex-1"
                        disabled={guardando || !hayCambios || !nombre.trim() || ejercicios.length === 0}>
                        <Check size={18} /> {t(guardando ? 'form.updatingRoutine' : 'form.updateRoutine')}
                    </button>
                </div>
            </div>

            {/* Uno escrito a mano se busca por su nombre; uno del catalogo, por su musculo. */}
            <ExercisePicker open={buscando !== null} onClose={cerrarBuscador} onSelect={elegir} permitirTexto
                titulo={cambiado ? t('swap.title', { nombre: cambiado.name }) : ''}
                initialMuscle={cambiado?.primaryMuscle || ''}
                initialSearch={cambiado && !cambiado.exerciseId ? cambiado.name : ''}
                excluir={ejercicios.map(x => x.exerciseId).filter(Boolean)} />
        </div>
    )
}
