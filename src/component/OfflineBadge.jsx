import React, { useEffect, useState } from 'react'
import { CloudOff, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'
import { BASE_URL } from '../services/apiConfig'
import { pendientes, vaciar } from '../services/outbox'

/*
  Aviso de entrenamientos sin subir.

  Sin esto, la cola funcionaría pero sería invisible: el usuario no sabría si
  su entrenamiento llegó al servidor o sigue esperando en el teléfono, que es
  exactamente la duda que la cola tiene que despejar.
*/
export const OfflineBadge = () => {
    const { getToken } = useAuth()
    const { t } = useLang()
    const [cantidad, setCantidad] = useState(() => pendientes())
    const [subiendo, setSubiendo] = useState(false)

    useEffect(() => {
        let vivo = true

        const intentar = async () => {
            if (pendientes() === 0) { if (vivo) setCantidad(0); return }
            const token = getToken()
            if (!token) return
            if (vivo) setSubiendo(true)
            const r = await vaciar({ baseUrl: BASE_URL, token })
            if (vivo) { setCantidad(r.pendientes); setSubiendo(false) }
        }

        // Al volver la conexión y al abrir la app: los dos momentos en que
        // puede haber red después de un entrenamiento guardado a ciegas.
        intentar()
        window.addEventListener('online', intentar)
        return () => { vivo = false; window.removeEventListener('online', intentar) }
    }, [getToken])

    if (cantidad === 0) return null

    return (
        <div
            role="status"
            className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] lg:bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2
                px-4 py-2.5 rounded-full bg-raised border border-line shadow-lg text-sm text-ink"
        >
            {subiendo
                ? <RefreshCw size={16} className="text-accent animate-spin" />
                : <CloudOff size={16} className="text-warning" />}
            <span>
                {subiendo ? t('offline.syncing') : t('offline.pending').replace('{n}', cantidad)}
            </span>
        </div>
    )
}
