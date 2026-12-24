import React, { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth'
import { BookOpen, Dumbbell, Plus, Search } from 'lucide-react'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { diasEntre, fechaLocal, sumarDias } from '../../services/localDate'
import { borrarEdicion, leerEdicion } from '../../services/borradorRutina'
import { rutinaEmpezada, rutinaQueSigue, sesionDeHoy } from '../home/inicio'
import { TarjetaRutina } from './TarjetaRutina'

export const MyRoutine = () => {

  const [routines, setRoutines] = useState([])
  const { user, getToken, authFetch } = useAuth();
  const { t } = useLang()
  const [menu, setMenu] = useState(null)
  const navigate = useNavigate();
  const [loadingDelete, setLoadingDelete] = useState(null)
  const [loadingCopy, setLoadingCopy] = useState(null)
  const [loading, setLoading] = useState(false)
  // Lo ultimo que entrenaste, para marcar la que toca. null = cargando o sin conexion.
  const [actividad, setActividad] = useState(null)
  const hoy = useMemo(() => fechaLocal(), [])

  useEffect(() => {
    if (!user) return
    let vigente = true
    const pedir = (ruta) => authFetch(`${BASE_URL}${ruta}`)
      .then(r => r.ok ? r.json() : Promise.reject(new Error(`${ruta}: HTTP ${r.status}`)))
    Promise.all([
      pedir(`/session/getSessions?from=${sumarDias(hoy, -120)}&limit=200`),
      pedir(`/session/getStats?today=${hoy}`),
    ])
      .then(([sesiones, stats]) => { if (vigente) setActividad({ sesiones, stats }) })
      .catch(e => console.error('Error cargando la actividad:', e))
    return () => { vigente = false }
  }, [user, authFetch, hoy])

  // Rutina -> dias desde la ultima vez.
  const ultimaVez = useMemo(() => {
    if (!actividad) return undefined
    const dias = {}
    for (const s of actividad.sesiones) {
      const n = Math.max(0, diasEntre(s.localDate, hoy))
      if (s.routineId && !(dias[s.routineId] <= n)) dias[s.routineId] = n
    }
    return dias
  }, [actividad, hoy])

  // La misma cuenta que el inicio, para que las dos pantallas digan lo mismo.
  const marcada = useMemo(() => {
    const empezada = rutinaEmpezada(routines)
    if (empezada) return { id: empezada.id, marca: 'empezada' }
    const sigue = actividad && rutinaQueSigue(routines, actividad.sesiones)
    if (!sigue) return null
    const hoyNo = sesionDeHoy(actividad.sesiones, hoy) || actividad.stats?.hoyDescanso
    return { id: sigue.id, marca: hoyNo ? 'proxima' : 'hoy' }
  }, [routines, actividad, hoy])


  const fetchUserRoutines = async () => {
    const token = getToken();
    if (!user || !token) {
      console.log("No authenticated user found.")
      return
    }
    try {
      setLoading(true)
      const response = await fetch(`${BASE_URL}/person/getPersonRoutine`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        setRoutines(data.routines || [])
      }
    } catch (error) {
      console.error("Error fetching user routines:", error);
      setRoutines([]);
    } finally {
      setLoading(false)
    }
  }


  const handleSeeRoutine = (routine) => {
    navigate(`/seeRoutine/${routine.id}`, { state: { routine } });
  }

  const handleEdit = (routine) => {
    navigate(`/editRoutine/${routine.id}`, { state: { routine } })
  }

  /* Duplicar: para armar variantes sin volver a cargar todos los ejercicios. */
  const handleDuplicate = async (routine) => {
    const token = getToken()
    if (!token) return
    setLoadingCopy(routine.id)
    try {
      const res = await fetch(`${BASE_URL}/routine/duplicateRoutine/${routine.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: `${routine.name} ${t('routine.copySuffix')}` }),
      })
      if (!res.ok) return
      const copia = await res.json()
      // Se inserta al final para no desordenar lo que el usuario esta mirando.
      setRoutines(prev => [...prev, copia])
      setMenu(null)
    } catch (error) {
      console.error('Error duplicando la rutina: ', error)
    } finally {
      setLoadingCopy(null)
    }
  }

  const handleDelete = async (routineId) => {
    const confirmDelete = window.confirm(t('routine.confirmDelete'))
    if (!confirmDelete) return;

    const token = getToken();
    if (!user || !token) {
      console.error("User not authenticated")
      return
    }
    setLoadingDelete(routineId);
    try {
      const response = await fetch(`${BASE_URL}/routine/deleteRoutine/${routineId}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      if (response.ok) {
        setRoutines(prev => prev.filter(r => r.id !== routineId))
        borrarEdicion(user.id, routineId)
        setMenu(null)
        console.log("Routine deleted successfully")
      } else {
        const errorData = await response.json()
        console.error("Error deleting routine: ", errorData.error)
      }
    } catch (error) {
      console.error("Error deleting routine: ", error)
    } finally {
      setLoadingDelete(null)
    }
  }

  useEffect(() => {
    fetchUserRoutines();
  }, [user, getToken])


  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

      {/* Encabezado: titulo y accion primaria en la misma linea */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display">
            {user?.user ? t('routine.ofUser', { user: user.user }) : t('routine.mine')}
          </h1>
          {!loading && routines.length > 0 && (
            <p className="text-sm text-ink-muted mt-1">
              {routines.length} {routines.length === 1 ? t('routine.one') : t('routine.many')}
            </p>
          )}
        </div>

        <div className='flex flex-wrap items-center gap-2 w-full sm:w-auto'>
          <Link to="/guide"
            className='btn btn-secondary flex-1 sm:flex-none'>
            <BookOpen size={18} />
            <span>{t('routine.guideShort')}</span>
          </Link>
          <Link to="/exercises"
            className='btn btn-secondary flex-1 sm:flex-none'>
            <Search size={18} />
            <span>{t('cat.title')}</span>
          </Link>
          <Link to="/createRoutine"
            className='btn btn-primary w-full sm:w-auto'>
            <Plus size={18} />
            {t('routine.create')}
          </Link>
        </div>
      </div>

      {loading ? (
        /* Esqueletos con la misma forma que las tarjetas reales:
           la pagina no salta cuando terminan de cargar. */
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          {[0, 1, 2].map((i) => (
            <div key={i} className='bg-raised border border-line rounded-xl p-5 animate-pulse'>
              <div className='h-5 w-2/3 bg-sunken rounded mb-4' />
              <div className='h-4 w-1/3 bg-sunken rounded mb-6' />
              <div className='h-3 w-full bg-sunken rounded mb-2' />
              <div className='h-3 w-4/5 bg-sunken rounded' />
            </div>
          ))}
        </div>
      ) : routines.length > 0 ? (

        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'>
          {routines.map((routine) => (
            <TarjetaRutina
              key={routine.id}
              rutina={routine}
              marca={marcada?.id === routine.id ? marcada.marca : null}
              hace={ultimaVez && (ultimaVez[routine.id] ?? null)}
              sinGuardar={Boolean(user && leerEdicion(user.id, routine))}
              menuAbierto={menu === routine.id}
              onMenu={() => setMenu(menu === routine.id ? null : routine.id)}
              onAbrir={() => handleSeeRoutine(routine)}
              onEditar={() => handleEdit(routine)}
              onDuplicar={() => handleDuplicate(routine)}
              onEliminar={() => handleDelete(routine.id)}
              copiando={loadingCopy === routine.id}
              borrando={loadingDelete === routine.id}
            />
          ))}
        </div>
      ) : (
        /* Estado vacio con salida clara, en vez de una linea de texto gris */
        <div className='flex flex-col items-center text-center py-16 px-6
          border border-dashed border-line rounded-xl'>
          <div className='p-3 rounded-full bg-sunken text-ink-muted mb-4'>
            <Dumbbell size={28} />
          </div>
          <h2 className='text-lg font-display text-ink'>{t('routine.emptyTitle')}</h2>
          <p className='text-sm text-ink-muted mt-1.5 max-w-sm'>
            {t('routine.emptyText')}
          </p>
          <Link to="/createRoutine"
            className='btn btn-primary mt-6'>
            <Plus size={18} />
            {t('routine.create')}
          </Link>
          <Link to="/guide" className='mt-3 flex items-center gap-1.5 text-sm font-medium text-accent hover:underline'>
            <BookOpen size={16} />
            {t('guide.link')}
          </Link>
        </div>
      )}
    </div>
  )
}
