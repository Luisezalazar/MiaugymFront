import { useEffect } from 'react'

/*
  Cierra un menu al tocar afuera o con Escape.

  `refs` son los elementos que cuentan como "adentro": el panel y tambien el
  boton que lo abre. Sin incluir el boton, tocarlo para cerrar dispararia el
  cierre por "afuera" y despues el toggle lo volveria a abrir.
*/
export const useDismiss = (abierto, cerrar, refs) => {
    useEffect(() => {
        if (!abierto) return

        const alTocar = (e) => {
            const adentro = refs.some(r => r.current && r.current.contains(e.target))
            if (!adentro) cerrar()
        }
        const alTeclear = (e) => {
            if (e.key === 'Escape') cerrar()
        }

        // pointerdown y no click: cierra antes de que el toque llegue a lo de
        // abajo, y funciona igual con mouse y con dedo.
        document.addEventListener('pointerdown', alTocar)
        document.addEventListener('keydown', alTeclear)
        return () => {
            document.removeEventListener('pointerdown', alTocar)
            document.removeEventListener('keydown', alTeclear)
        }
        // refs es un array nuevo en cada render pero sus .current son estables.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [abierto, cerrar])
}
