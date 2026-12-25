import { useCallback, useState } from 'react'
import { useAuth } from '../../context/auth'

/* Lecciones ya leidas, por usuario, en este dispositivo. */
const clave = (userId) => `miaugym.leidas.${userId}`

const leer = (userId) => {
    try { return JSON.parse(localStorage.getItem(clave(userId))) || [] } catch { return [] }
}

export const useLeidas = () => {
    const { user } = useAuth()
    const [leidas, setLeidas] = useState(() => leer(user?.id))
    const marcar = useCallback((id) => {
        const nuevas = [...new Set([...leer(user?.id), id])]
        try { localStorage.setItem(clave(user?.id), JSON.stringify(nuevas)) } catch { /* queda solo en pantalla */ }
        setLeidas(nuevas)
    }, [user?.id])
    return { leidas, marcar }
}
