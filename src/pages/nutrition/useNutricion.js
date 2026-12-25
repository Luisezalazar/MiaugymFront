import { useState } from 'react'
import { useAuth } from '../../context/auth'
import { guardarDatos, leerDatos, nutricionDe } from '../../services/nutricion'

/** Los datos guardados, el objetivo elegido y el plan calculado con el ultimo peso. */
export const useNutricion = () => {
    const { user, perfil } = useAuth()
    const [guardados, setGuardados] = useState(() => leerDatos(user?.id))

    const guardar = (cambios) => {
        const nuevos = { ...guardados, ...cambios }
        guardarDatos(user?.id, nuevos)
        setGuardados(nuevos)
    }
    return { ...nutricionDe(guardados, perfil), guardar }
}
