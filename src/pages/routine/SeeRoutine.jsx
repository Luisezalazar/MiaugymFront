import React, { useCallback, useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowLeft, Loader2, RotateCw } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { Entrenar } from './entrenar/Entrenar'

/*
  Abre una rutina para entrenar. Desde la app llega en el estado de la
  navegacion y se ve al instante; con la direccion sola (un favorito, un
  enlace guardado) se busca por su id.
*/
export const SeeRoutine = () => {
    const { id } = useParams()
    const deLaApp = useLocation().state?.routine
    const { authFetch } = useAuth()
    const { t } = useLang()
    // Rutina, o 'falta' | 'error' si no se pudo.
    const [pedida, setPedida] = useState({ id: null, valor: null })

    const buscar = useCallback(async () => {
        setPedida({ id, valor: null })
        const valor = await (async () => {
            if (!/^\d+$/.test(id)) return 'falta'
            try {
                const r = await authFetch(`${BASE_URL}/Routine/getRoutine/${id}`)
                if (r.ok) return await r.json()
                return r.status === 404 ? 'falta' : 'error'
            } catch (err) {
                console.error('Error cargando la rutina:', err)
                return 'error'
            }
        })()
        setPedida({ id, valor })
    }, [authFetch, id])

    const hayQueBuscar = !deLaApp
    useEffect(() => { if (hayQueBuscar) buscar() }, [hayQueBuscar, buscar])

    const valor = deLaApp || (pedida.id === id ? pedida.valor : null)

    if (!valor) {
        return (
            <div className="grid place-items-center py-24" role="status" aria-label={t('train.loading')}>
                <Loader2 size={28} className="animate-spin text-accent" />
            </div>
        )
    }
    if (typeof valor === 'string') {
        const falta = valor === 'falta'
        return (
            <div className="max-w-md mx-auto px-4 py-16 text-center">
                <h1 className="font-display text-2xl">{t(falta ? 'train.notFound' : 'train.loadFailed')}</h1>
                <p className="text-ink-muted mt-2">{t(falta ? 'train.notFoundText' : 'train.loadFailedText')}</p>
                {falta
                    ? <Link to="/myRoutine" className="btn btn-primary mt-6"><ArrowLeft size={18} /> {t('train.back')}</Link>
                    : <button type="button" onClick={buscar} className="btn btn-primary mt-6"><RotateCw size={18} /> {t('home.retry')}</button>}
            </div>
        )
    }
    // key: otra rutina es otro entrenamiento, con su propio borrador.
    return <Entrenar key={valor.id} rutina={valor} />
}
