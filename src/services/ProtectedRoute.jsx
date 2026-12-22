// components/ProtectedRoute.jsx
import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading, perfil, perfilEstado } = useAuth()
    const { t } = useLang()
    const { pathname } = useLocation()

    // Con sesion, se espera el perfil para no mostrar el inicio y saltar
    // enseguida al cuestionario.
    const esperandoPerfil = isAuthenticated && (perfilEstado === 'idle' || (perfilEstado === 'loading' && !perfil))

    // Mostrar loading mientras verifica
    if (loading || esperandoPerfil) {
        return (
            <div className='fixed inset-0 flex items-center justify-center bg-black/50 z-50'>
                <div className='bg-raised border border-line p-8 rounded-2xl shadow-xl text-center min-w-[16rem]'>
                    <p className='text-xl font-bold mb-4 text-ink'>{t('auth.loading')}</p>
                    <div className="progress-track" />
                </div>
            </div>
        )
    }

    // Si no está autenticado, redirigir a login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    // Primera vez: antes de nada, el cuestionario (dias, objetivo, peso...).
    if (perfil && !perfil.onboardedAt && pathname.toLowerCase() !== '/onboarding') {
        return <Navigate to="/onboarding" replace />
    }

    // Si está autenticado, mostrar el componente
    return children
}

export { ProtectedRoute }
export default ProtectedRoute