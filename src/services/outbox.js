/*
  Cola de entrenamientos pendientes de enviar.

  El caso real: terminás de entrenar en un subsuelo sin señal y tocás
  "Finalizar". Sin esto, el POST falla y el entrenamiento se pierde justo
  cuando ya no podés volver a contar las series de memoria.

  Se guarda en localStorage y no en IndexedDB a propósito: son unos pocos
  objetos chicos, y localStorage es sincrono, lo que evita perder la cola si
  el navegador cierra la pestaña apenas falla el envío.
*/

const CLAVE = 'miaugym.outbox'

const leer = () => {
    try {
        const crudo = localStorage.getItem(CLAVE)
        const datos = crudo ? JSON.parse(crudo) : []
        return Array.isArray(datos) ? datos : []
    } catch {
        // Si el JSON quedó corrupto se descarta: es preferible perder la cola
        // a que la app no abra nunca más.
        return []
    }
}

const escribir = (items) => {
    try {
        localStorage.setItem(CLAVE, JSON.stringify(items))
    } catch (error) {
        console.error('No se pudo guardar la cola offline:', error)
    }
}

/** Cantidad de entrenamientos esperando para subir. */
export const pendientes = () => leer().length

/**
 * Encola un entrenamiento. El id local permite mostrarlo en el historial
 * antes de que el servidor le asigne el suyo.
 */
export const encolar = (payload) => {
    const items = leer()
    items.push({ localId: `local-${Date.now()}`, intentos: 0, payload })
    escribir(items)
    return items.length
}

/**
 * Intenta subir todo lo pendiente.
 *
 * Se procesa en orden y se corta al primer fallo de red: si no hay conexión,
 * seguir intentando con el resto solo gasta batería. Un rechazo del servidor
 * (4xx) sí descarta el item, porque reintentarlo va a fallar siempre igual.
 *
 * Excepto 401/403: eso es la sesión vencida, no un dato malo. Antes caía en
 * el "4xx se descarta" y el entrenamiento guardado sin señal se perdía si el
 * token había vencido mientras tanto. Ahora queda en la cola hasta que entres.
 */
export const vaciar = async ({ baseUrl, token }) => {
    if (!token) return { subidos: 0, pendientes: pendientes() }

    let items = leer()
    let subidos = 0

    while (items.length > 0) {
        const actual = items[0]
        let respuesta
        try {
            respuesta = await fetch(`${baseUrl}/session/finishSession`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(actual.payload),
            })
        } catch {
            // Sigue sin haber red: se deja la cola intacta para el próximo intento.
            break
        }

        if (respuesta.status === 401 || respuesta.status === 403) {
            return { subidos, pendientes: items.length, sesionVencida: true }
        }

        if (respuesta.ok || (respuesta.status >= 400 && respuesta.status < 500)) {
            if (respuesta.ok) subidos++
            else console.warn('Entrenamiento rechazado por el servidor, se descarta:', respuesta.status)
            items = items.slice(1)
            escribir(items)
        } else {
            // 5xx: el servidor está caído, no es culpa del dato. Se reintenta luego.
            break
        }
    }

    return { subidos, pendientes: items.length }
}
