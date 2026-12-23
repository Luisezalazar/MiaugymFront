import { useEffect } from 'react'

/*
  Mantiene la pantalla prendida mientras entrenas (Screen Wake Lock API).

  Entre series el celular se bloqueaba y habia que desbloquearlo para ver el
  descanso o anotar. El sistema suelta el bloqueo solo cuando la app pasa a
  segundo plano, asi que se vuelve a pedir al regresar.

  Si pasan 10 minutos sin tocar nada se suelta: dejar la rutina abierta sobre
  la mesa no tiene que comerse la bateria. Con el proximo toque se retoma.

  Donde no existe, o con ahorro de bateria, no hace nada: la pantalla se
  apaga como siempre.
*/
const SIN_TOCAR_MS = 10 * 60 * 1000

export const usePantallaActiva = (activa = true) => {
    useEffect(() => {
        if (!activa || !('wakeLock' in navigator)) return

        let bloqueo = null
        let pidiendo = false
        let montado = true
        let reloj = null

        const soltar = () => {
            const b = bloqueo
            bloqueo = null
            b?.release().catch(() => { /* ya estaba suelto */ })
        }

        const pedir = async () => {
            if (bloqueo || pidiendo || document.visibilityState !== 'visible') return
            pidiendo = true
            try {
                const b = await navigator.wakeLock.request('screen')
                // Saliste de la pantalla mientras se pedia.
                if (!montado) { b.release().catch(() => { }); return }
                bloqueo = b
                b.addEventListener('release', () => { if (bloqueo === b) bloqueo = null })
            } catch {
                // Bateria baja o permiso negado: no es un error para mostrar.
            } finally {
                pidiendo = false
            }
        }

        const alUsar = () => {
            clearTimeout(reloj)
            reloj = setTimeout(soltar, SIN_TOCAR_MS)
            pedir()
        }
        const alVolver = () => { if (document.visibilityState === 'visible') alUsar() }

        alUsar()
        document.addEventListener('visibilitychange', alVolver)
        document.addEventListener('pointerdown', alUsar)
        document.addEventListener('keydown', alUsar)

        return () => {
            montado = false
            clearTimeout(reloj)
            document.removeEventListener('visibilitychange', alVolver)
            document.removeEventListener('pointerdown', alUsar)
            document.removeEventListener('keydown', alUsar)
            soltar()
        }
    }, [activa])
}
