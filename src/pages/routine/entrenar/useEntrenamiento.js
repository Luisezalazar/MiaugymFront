import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../../context/auth'
import { BASE_URL } from '../../../services/apiConfig'
import { borrarBorrador, firmaDe, guardarBorrador, leerBorrador } from '../../../services/workoutDraft'
import { aplicarCambios, ejercicioSumado, reemplazoDe, sinIndice } from '../../../component/workout/cambios'
import {
    desmarcarSerie, desmarcarUltima, filaDesdePlan, filasDeHoy, marcarSerie, proximaSerie, seriesHechas,
} from '../../../component/workout/setsModel'

const sin = (mapa, i) => { const { [i]: _x, ...resto } = mapa; return resto }

/*
  Borradores de antes de este cambio: guardaban cuantas series llevabas, sin
  el detalle. Se arma con lo planeado para no perderlas.
*/
const parcialesDe = (borrador, ejercicios) => {
    const parciales = { ...(borrador?.parciales || {}) }
    for (const [i, n] of Object.entries(borrador?.count || {})) {
        if (n > 0 && ejercicios[i] && !parciales[i] && !borrador.registros?.[i]) parciales[i] = filaDesdePlan(ejercicios[i], n)
    }
    return parciales
}

/*
  El entrenamiento en curso: que ejercicios hay hoy y que series se hicieron.

    registros: ejercicios terminados (indice -> fila)
    parciales: ejercicios con alguna serie hecha, todavia abiertos

  La cantidad de series sale siempre de las filas; no hay un contador aparte
  que pueda decir otra cosa. Todo se guarda en el borrador al momento.
*/
export const useEntrenamiento = (rutina) => {
    const { authFetch } = useAuth()
    const inicial = useMemo(() => rutina.routineExercise || [], [rutina])
    const firma = useMemo(() => firmaDe(inicial), [inicial])
    const [borrador] = useState(() => leerBorrador(rutina.id, firma))

    // Copia local: vincular una ilustracion o subir el peso la cambia aca.
    const [plan, setPlan] = useState(inicial)
    const [cambios, setCambios] = useState(() => borrador?.cambios || {})
    const [agregados, setAgregados] = useState(() => borrador?.agregados || [])
    const ejercicios = useMemo(() => aplicarCambios(plan, cambios, agregados), [plan, cambios, agregados])

    const [registros, setRegistros] = useState(() => borrador?.registros || {})
    const [parciales, setParciales] = useState(() => parcialesDe(borrador, ejercicios))
    const [notas, setNotas] = useState(() => borrador?.notas || '')
    const [empezo, setEmpezo] = useState(() => borrador?.startedAt || new Date().toISOString())
    const [ultimos, setUltimos] = useState({})

    const filas = useMemo(() => filasDeHoy(registros, parciales), [registros, parciales])
    const [retomado, setRetomado] = useState(() => Object.keys(filas).length > 0)

    /*
      Panel abierto: { index, modo, fila, serie }
        'serie'     anotar la serie recien hecha (serie = su indice)
        'corregir'  tocar lo anotado de un ejercicio que sigue abierto
        'ejercicio' registrarlo entero
    */
    const [panel, setPanel] = useState(null)
    const cerrarPanel = useCallback(() => setPanel(null), [])

    const guardarParcial = (i, fila) =>
        setParciales(prev => (seriesHechas(fila) > 0 ? { ...prev, [i]: fila } : sin(prev, i)))

    /* La serie queda anotada apenas se toca el boton: si la app se cierra con
       el panel abierto, al volver esta ahi. */
    const anotarSerie = (i) => {
        const base = parciales[i]
        const serie = base ? proximaSerie(base) : 0
        const fila = base ? marcarSerie(base, serie + 1) : filaDesdePlan(ejercicios[i], 1, ultimos[ejercicios[i].name])
        guardarParcial(i, fila)
        setPanel({ index: i, modo: 'serie', fila, serie })
        // Ya seguiste: el aviso de retomado, con su "Empezar de cero", sobra.
        setRetomado(false)
    }

    const abrirRegistro = (i) => setPanel({
        index: i, modo: 'ejercicio',
        fila: filas[i] || filaDesdePlan(ejercicios[i], 0, ultimos[ejercicios[i].name]),
    })

    const corregir = (i) => (registros[i] ? abrirRegistro(i) : setPanel({ index: i, modo: 'corregir', fila: parciales[i] }))

    const cambiarFila = (fila) => {
        setPanel(p => ({ ...p, fila }))
        if (panel.modo === 'serie') guardarParcial(panel.index, fila)
    }

    /** Guarda y deja el ejercicio abierto. */
    const guardarSerie = () => { guardarParcial(panel.index, panel.fila); cerrarPanel() }

    /** Guarda y lo da por terminado. Sin ninguna serie marcada es no haberlo hecho. */
    const terminarEjercicio = () => {
        const { index, fila } = panel
        setRegistros(prev => (seriesHechas(fila) > 0 ? { ...prev, [index]: fila } : sin(prev, index)))
        setParciales(prev => sin(prev, index))
        setRetomado(false)
        cerrarPanel()
    }

    const quitarRegistro = () => { setRegistros(prev => sin(prev, panel.index)); cerrarPanel() }

    const deshacerSerie = () => { guardarParcial(panel.index, desmarcarSerie(panel.fila, panel.serie)); cerrarPanel() }

    const restarSerie = (i) => guardarParcial(i, desmarcarUltima(parciales[i]))

    /* Empezar de cero: descarta lo retomado. */
    const descartar = () => {
        borrarBorrador(rutina.id)
        setRegistros({})
        setParciales({})
        setNotas('')
        setCambios({})
        setAgregados([])
        setEmpezo(new Date().toISOString())
        setRetomado(false)
    }

    // Si deshiciste todo se borra: si no, al volver aparecia lo deshecho.
    useEffect(() => {
        const hayAlgo = Object.keys(filas).length > 0 || notas || Object.keys(cambios).length > 0 || agregados.length > 0
        if (!hayAlgo) { borrarBorrador(rutina.id); return }
        guardarBorrador(rutina.id, { firma, startedAt: empezo, registros, parciales, notas, cambios, agregados })
    }, [rutina.id, firma, empezo, filas, registros, parciales, notas, cambios, agregados])

    /* ---------- Cambiar o sumar un ejercicio, solo por hoy ---------- */

    /** cual: indice del que se cambia, o 'sumar'. */
    const elegirDeHoy = (cual, ex) => {
        const ultimo = ultimos[ex.name]
        if (cual === 'sumar') {
            setAgregados(prev => [...prev, ejercicioSumado(ex, ultimo)])
        } else if (cual < plan.length) {
            // Siempre contra el de la rutina: cambiar dos veces y volver
            // atras deja el original, no el del medio.
            setCambios(prev => ({ ...prev, [cual]: reemplazoDe(plan[cual], ex, ultimo) }))
        } else {
            setAgregados(prev => prev.map((x, k) => (k === cual - plan.length ? ejercicioSumado(ex, ultimo) : x)))
        }
    }

    // Solo se ofrece sin series anotadas: no hay nada hecho que perder.
    const deshacerCambio = (i) => {
        if (i < plan.length) { setCambios(prev => sin(prev, i)); return }
        setAgregados(prev => prev.filter((_, k) => k !== i - plan.length))
        setRegistros(prev => sinIndice(prev, i))
        setParciales(prev => sinIndice(prev, i))
    }

    /* ---------- Servidor ---------- */

    const actualizarFila = async (ruta, cuerpo) => {
        try {
            const r = await authFetch(`${BASE_URL}/routineExercise/${ruta}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(cuerpo),
            })
            return r.ok ? await r.json() : null
        } catch (err) {
            console.error('Error actualizando el ejercicio:', err)
            return null
        }
    }

    const subirPeso = async (i, peso) => {
        const nuevo = await actualizarFila(`updateWeight/${ejercicios[i].id}`, { weight: peso })
        if (nuevo) setPlan(prev => prev.map((x, k) => (k === i ? { ...x, weight: nuevo.weight } : x)))
    }

    const vincular = async (i, ex) => {
        const nuevo = await actualizarFila(`linkExercise/${ejercicios[i].id}`, { exerciseId: ex.id })
        if (!nuevo) return
        const { exerciseId, exercise } = nuevo
        setPlan(prev => prev.map((x, k) => (k === i ? { ...x, exerciseId, exercise } : x)))
        // Si ya tenia series, que el resumen tambien tenga la imagen.
        const conImagen = (prev) => (prev[i] ? { ...prev, [i]: { ...prev[i], exerciseId, slug: exercise?.slug } } : prev)
        setRegistros(conImagen)
        setParciales(conImagen)
    }

    /*
      La rutina llega por el estado de la navegacion, que es una foto de
      cuando la abriste. Se pide la version actual, y se aplica solo si los
      ejercicios son los mismos: si no, los indices no corresponderian.
    */
    useEffect(() => {
        let vigente = true
        const pedir = (ruta) => authFetch(`${BASE_URL}/${ruta}`).then(r => (r.ok ? r.json() : null))
        pedir(`Routine/getRoutine/${rutina.id}`)
            .then(actual => {
                if (vigente && actual && firmaDe(actual.routineExercise || []) === firma) setPlan(actual.routineExercise)
            })
            .catch(err => console.error('Error actualizando la rutina:', err))
        pedir('session/getLastLogs')
            .then(d => vigente && setUltimos(d || {}))
            .catch(err => console.error('Error cargando los ultimos registros:', err))
        return () => { vigente = false }
    }, [authFetch, rutina.id, firma])

    return {
        ejercicios, filas, registros, ultimos, notas, setNotas, empezo,
        retomado, cerrarRetomado: () => setRetomado(false), descartar,
        panel, cerrarPanel, anotarSerie, abrirRegistro, corregir, cambiarFila,
        guardarSerie, terminarEjercicio, quitarRegistro, deshacerSerie, restarSerie,
        elegirDeHoy, deshacerCambio, subirPeso, vincular,
    }
}
