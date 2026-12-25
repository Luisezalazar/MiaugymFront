import { useCallback, useEffect, useRef, useState } from 'react'
import { useLang } from '../../../context/language'
import { avisarFinDeDescanso, pedirPermisoNotificaciones } from '../../../services/avisoDescanso'

/*
  Descanso elegido para cada rutina, en segundos (0 = sin cronometro). Se
  elige en el momento de entrenar y queda guardado en el dispositivo.
*/
export const OPCIONES_DESCANSO = [0, 60, 90, 120, 180]
const clave = (id) => `miaugym.descanso.${id}`
const leer = (rutina) => {
    const guardado = localStorage.getItem(clave(rutina.id))
    if (guardado !== null && Number.isFinite(Number(guardado))) return Number(guardado)
    return Number(rutina.duration) || 0
}

export const mmss = (seg) => `${String(Math.floor(seg / 60)).padStart(2, '0')}:${String(seg % 60).padStart(2, '0')}`

/*
  Cronometro del descanso. Estados:
    'quieto'    esperando la proxima serie
    'corriendo' | 'pausado'
    'listo'     termino: se avisa hasta que se toque o arranque otro
*/
export const useDescanso = (rutina) => {
    const { t } = useLang()
    const [elegido, setElegido] = useState(() => leer(rutina))
    const [restante, setRestante] = useState(elegido)
    // Con "+15 s" el total crece: sin esto la barra se pasaba del 100%.
    const [total, setTotal] = useState(elegido)
    const [estado, setEstado] = useState('quieto')
    const [auto, setAuto] = useState(() => localStorage.getItem('autoRest') !== 'off')

    // Momento en que termina. Se cuenta contra el reloj y no restando de a un
    // segundo: con el celular bloqueado el navegador frena los intervalos.
    const [fin, setFin] = useState(null)
    const audio = useRef(null)

    const parar = useCallback(() => {
        setEstado('quieto')
        setRestante(elegido)
        setTotal(elegido)
    }, [elegido])

    const arrancar = () => {
        if (!elegido) return
        // El audio solo se puede preparar con un toque del usuario: este es.
        if (!('vibrate' in navigator) && !audio.current && window.AudioContext) {
            audio.current = new window.AudioContext()
        }
        setFin(Date.now() + elegido * 1000)
        setRestante(elegido)
        setTotal(elegido)
        setEstado('corriendo')
    }

    const alternar = () => {
        if (estado === 'corriendo') { setEstado('pausado'); return }
        if (estado !== 'pausado') { arrancar(); return }
        setFin(Date.now() + restante * 1000)
        setEstado('corriendo')
    }

    const sumar = (seg) => {
        setFin(f => f + seg * 1000)
        setRestante(r => r + seg)
        setTotal(x => x + seg)
    }

    const elegir = (seg) => {
        // El permiso para avisar con la pantalla apagada solo se puede pedir
        // despues de un toque: este es el momento natural.
        if (seg > 0) pedirPermisoNotificaciones()
        localStorage.setItem(clave(rutina.id), String(seg))
        setElegido(seg)
        setRestante(seg)
        setTotal(seg)
        setEstado('quieto')
    }

    const cambiarAuto = () => setAuto(v => {
        localStorage.setItem('autoRest', v ? 'off' : 'on')
        return !v
    })

    useEffect(() => {
        if (estado !== 'corriendo') return
        if ('vibrate' in navigator) navigator.vibrate(50)

        let avisado = false
        const tick = () => {
            const quedan = Math.max(0, Math.ceil((fin - Date.now()) / 1000))
            setRestante(quedan)
            if (quedan > 0 || avisado) return
            avisado = true
            setEstado('listo')
            avisarFinDeDescanso({ audio, titulo: t('train.restDoneTitle'), texto: t('train.restDoneText') })
        }
        tick()
        const intervalo = setInterval(tick, 250)
        // Ademas un timeout justo al final: con la app de fondo el navegador
        // frena el intervalo, pero un aviso unico llega a horario.
        const alFinal = setTimeout(tick, Math.max(0, fin - Date.now()) + 50)
        return () => { clearInterval(intervalo); clearTimeout(alFinal) }
        // t solo arma el texto del aviso.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [estado, fin])

    return {
        elegido, estado, auto, reloj: mmss(restante),
        avance: total ? (restante / total) * 100 : 0,
        arrancar, alternar, sumar, parar, elegir, cambiarAuto,
    }
}
