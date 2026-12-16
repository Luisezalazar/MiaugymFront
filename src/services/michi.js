import { useSyncExternalStore } from 'react'

/*
  Preferencia "Vista Michi": opcional, apagada de entrada.

  Vive en localStorage (es una preferencia de este dispositivo, como el tema)
  y se comparte con useSyncExternalStore: al tocar el interruptor del menu
  cambian al instante todas las ilustraciones que hay en pantalla, y tambien
  las de otras pestanas abiertas.
*/

const CLAVE = 'miaugym.michi'
const oyentes = new Set()

const leer = () => {
    try { return localStorage.getItem(CLAVE) === '1' } catch { return false }
}

export const setVistaMichi = (activa) => {
    try { localStorage.setItem(CLAVE, activa ? '1' : '0') } catch { /* modo privado: queda solo en memoria */ }
    oyentes.forEach(avisar => avisar())
}

const suscribir = (avisar) => {
    oyentes.add(avisar)
    const deOtraPestana = (e) => { if (e.key === CLAVE) avisar() }
    window.addEventListener('storage', deOtraPestana)
    return () => {
        oyentes.delete(avisar)
        window.removeEventListener('storage', deOtraPestana)
    }
}

export const useVistaMichi = () => useSyncExternalStore(suscribir, leer, () => false)
