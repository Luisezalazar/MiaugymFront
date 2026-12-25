import React, { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { fechaLocal } from '../../services/localDate'
import { FormRegistro } from './FormRegistro'
import { fechaCorta } from './registros'

export const EditGoal = () => {
    const { id } = useParams()
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const [registro, setRegistro] = useState(null)
    const [error, setError] = useState(null)   // 'red' | 'noExiste'

    // Si no se pudo cargar no se muestra el formulario: vacio, guardarlo
    // pisaria la nota.
    const cargar = useCallback(async () => {
        setError(null)
        setRegistro(null)
        try {
            const r = await authFetch(`${BASE_URL}/goals/getGoal/${id}`)
            if (r.status === 404) { setError('noExiste'); return }
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            setRegistro(await r.json())
        } catch (err) {
            console.error('Error cargando el registro:', err)
            setError('red')
        }
    }, [authFetch, id])
    useEffect(() => { cargar() }, [cargar])

    return (
        <div className="max-w-xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight">{t('goal.editTitle')}</h1>
            <p className="text-ink-muted mt-1 mb-6 min-h-6">{registro && fechaCorta(fechaLocal(new Date(registro.date)), lang)}</p>
            {error ? (
                <div className="rounded-3xl bg-raised border border-line p-5 sm:p-7">
                    <h2 className="font-display text-2xl mb-5">{t(error === 'red' ? 'goal.loadError' : 'goal.notFound')}</h2>
                    <div className="flex flex-wrap gap-2">
                        {error === 'red' && <button type="button" onClick={cargar} className="btn btn-primary"><RotateCcw size={18} /> {t('home.retry')}</button>}
                        <Link to="/goal" className="btn btn-secondary">{t('goal.backToWeight')}</Link>
                    </div>
                </div>
            ) : registro ? <FormRegistro key={registro.id} registro={registro} /> : (
                <div role="status" className="h-80 rounded-2xl bg-raised animate-pulse motion-reduce:animate-none"><span className="sr-only">{t('auth.loading')}</span></div>
            )}
        </div>
    )
}
