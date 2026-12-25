import { BASE_URL } from '../../services/apiConfig'

/** Crea las rutinas de a una, en orden. Tira un error si alguna no se guardo. */
export const crearRutinas = async (authFetch, personId, rutinas) => {
    for (const rutina of rutinas) {
        const res = await authFetch(`${BASE_URL}/routine/createRoutine`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...rutina, personId }),
        })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
    }
}
