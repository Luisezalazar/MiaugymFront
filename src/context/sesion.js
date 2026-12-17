/*
  Ayudas de la sesion, sin React (las usa AuthContext.jsx).
*/

/* Lee los datos del token sin verificarlo: alcanza para mostrar el usuario sin red. */
export const datosDelToken = (token) => {
    try {
        const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
        return JSON.parse(atob(base64))
    } catch {
        return null
    }
}

/* ¿El servidor rechazo la sesion (vencida o invalida)? */
export const esSesionRechazada = async (res) => {
    if (res.status !== 401 && res.status !== 403) return false
    const body = await res.clone().json().catch(() => ({}))
    return body.code === 'tokenExpired' || body.code === 'tokenInvalid' || body.error === 'Invalid Token'
}

const CLAVE_RENOVADO = 'miaugym.tokenRenovado'
const CADA = 6 * 60 * 60 * 1000

/* Renovar a lo sumo cada 6 horas al volver a la app. */
export const tocaRenovar = () => Date.now() - Number(localStorage.getItem(CLAVE_RENOVADO) || 0) > CADA
export const marcarRenovado = () => localStorage.setItem(CLAVE_RENOVADO, String(Date.now()))
