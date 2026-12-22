import { useSyncExternalStore } from 'react'

/*
  Instalar la web como app.

  El navegador ofrece la instalacion una sola vez, apenas carga la pagina. Por
  eso se escucha desde main.jsx y no desde un componente: el que se monta
  despues ya se la perdio.
*/

let oferta = null
let instalada = window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true
const oyentes = new Set()
const avisar = () => oyentes.forEach(f => f())

export const escucharInstalacion = () => {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault()
        oferta = e
        avisar()
    })
    window.addEventListener('appinstalled', () => {
        oferta = null
        instalada = true
        avisar()
    })
}

const suscribir = (f) => { oyentes.add(f); return () => oyentes.delete(f) }

export const useInstalada = () => useSyncExternalStore(suscribir, () => instalada)

/** Abre el cuadro del navegador. Devuelve false si no lo ofrece (iPhone, Firefox). */
export const instalar = async () => {
    if (!oferta) return false
    const actual = oferta
    oferta = null
    actual.prompt()
    await actual.userChoice
    return true
}
