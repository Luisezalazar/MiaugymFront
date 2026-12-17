import { useEffect } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

/*
  Al cambiar de pantalla, arriba de todo.

  El navegador no lo hace solo en una app de una pagina: despues de crear una
  rutina o de guardar el entrenamiento se llegaba a la pantalla nueva con el
  scroll de la anterior, mirando el pie de pagina. Con "atras" (POP) no se
  toca: ahi lo esperable es volver donde estabas.
*/
export const ScrollToTop = () => {
    const { pathname } = useLocation()
    const tipo = useNavigationType()

    useEffect(() => {
        if (tipo !== 'POP') window.scrollTo(0, 0)
    }, [pathname, tipo])

    return null
}
