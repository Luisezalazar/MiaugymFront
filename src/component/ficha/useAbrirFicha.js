import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/*
  Abre la ficha de un ejercicio encima de la pantalla actual.

  Va como un paso del historial (misma direccion, con `ficha` en el estado):
  asi "atras" en el celular cierra la ficha y no te saca del entrenamiento.
  La dibuja FichaEjercicio, que esta una sola vez en App.
*/
export const useAbrirFicha = () => {
    const { pathname, search, state } = useLocation()
    const navigate = useNavigate()
    return useCallback(
        (name, slug = null) => navigate(pathname + search, { state: { ...state, ficha: { name, slug } } }),
        [navigate, pathname, search, state])
}
