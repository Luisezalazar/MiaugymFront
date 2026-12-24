import React, { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { ProtectedRoute } from '../../services/ProtectedRoute'
import { GatoQueMira } from './GatoQueMira'

// El servidor contesta en ingles: aca se elige el texto en el idioma de la persona.
const claveDeError = (mensaje = '') => {
    if (mensaje === 'Connection error') return 'auth.offline'
    if (mensaje.startsWith('Too many')) return 'auth.tooMany'
    if (mensaje === 'Email already exists') return 'auth.taken'
    if (['User not found', 'Invalid user or password', 'User and password required'].includes(mensaje)) {
        return 'auth.badCredentials'
    }
    return 'auth.unexpected'
}

const TEXTOS = {
    login: {
        titulo: 'auth.login', subtitulo: 'auth.loginSubtitle', lema: 'auth.sideLogin',
        enviando: 'auth.loggingIn', pregunta: 'auth.notRegistered', otra: 'auth.signup', ruta: '/signup',
    },
    registro: {
        titulo: 'auth.signup', subtitulo: 'auth.signupSubtitle', lema: 'auth.sideSignup',
        enviando: 'auth.creating', pregunta: 'auth.haveAccount', otra: 'auth.login', ruta: '/login',
    },
}

/* Entrar y crear cuenta: la misma pantalla, con el correo de mas en el registro. */
export const AuthForm = ({ registro = false }) => {
    const { login, register, isAuthenticated, loading } = useAuth()
    const { t } = useLang()
    const textos = registro ? TEXTOS.registro : TEXTOS.login

    const [datos, setDatos] = useState({ user: '', email: '', password: '' })
    const [enviando, setEnviando] = useState(false)
    const [demora, setDemora] = useState(false)
    const [error, setError] = useState('')
    const [verClave, setVerClave] = useState(false)
    const [enClave, setEnClave] = useState(false)

    // El servidor gratuito se duerme: si tarda, se avisa que no esta trabado.
    useEffect(() => {
        if (!enviando) return
        const reloj = setTimeout(() => setDemora(true), 4000)
        return () => { clearTimeout(reloj); setDemora(false) }
    }, [enviando])

    // Con la sesion abierta no hay nada que completar: derecho al inicio.
    if (isAuthenticated || (loading && localStorage.getItem('token'))) {
        return <ProtectedRoute><Navigate to="/home" replace /></ProtectedRoute>
    }

    const cambiar = (e) => {
        const { name, value } = e.target
        setDatos(d => ({ ...d, [name]: value }))
        if (error) setError('')
    }

    const enviar = async (e) => {
        e.preventDefault()
        setEnviando(true)
        setError('')
        const user = datos.user.trim()
        const r = registro
            ? await register({ user, email: datos.email.trim(), password: datos.password })
            : await login({ user, password: datos.password })
        // Si salio bien, isAuthenticated cambia y se redirige arriba.
        if (!r.success) {
            setError(t(claveDeError(r.message)))
            setEnviando(false)
        }
    }

    return (
        <div className="lg:px-6 lg:py-12">
            <div className="sm:max-w-md sm:my-10 lg:my-0 mx-auto sm:rounded-3xl sm:overflow-hidden sm:border sm:border-line
                lg:max-w-5xl lg:grid lg:grid-cols-2 lg:min-h-[36rem]">

                <div className="relative overflow-hidden h-48 lg:h-auto bg-accent text-on-accent">
                    <p className="hidden lg:block font-display text-4xl leading-tight p-10 max-w-sm">{t(textos.lema)}</p>
                    <GatoQueMira ojosCerrados={enClave && !verClave}
                        className="absolute left-1/2 -translate-x-1/2 top-4 w-56 lg:top-auto lg:-bottom-20 lg:w-[27rem]" />
                </div>

                <div className="relative -mt-8 lg:mt-0 rounded-t-3xl lg:rounded-none bg-surface sm:bg-raised
                    px-5 sm:px-8 lg:px-12 pt-7 pb-10 lg:py-12 flex flex-col justify-center">
                    <h1 className="font-display text-3xl">{t(textos.titulo)}</h1>
                    <p className="text-ink-muted mt-1 mb-6">{t(textos.subtitulo)}</p>

                    <form onSubmit={enviar}>
                        {error && (
                            <div role="alert" className="flex items-start gap-2.5 mb-5 p-3 rounded-xl
                                bg-danger-soft border border-danger text-danger text-sm">
                                <AlertCircle size={18} className="shrink-0 mt-px" />
                                <span>{error}</span>
                            </div>
                        )}

                        <label htmlFor="user" className="block text-sm font-semibold mb-1.5">{t('auth.user')}</label>
                        <input type="text" id="user" name="user" value={datos.user} onChange={cambiar} required
                            autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                            className="campo campo-lg w-full mb-4" />

                        {registro && (
                            <>
                                <label htmlFor="email" className="block text-sm font-semibold mb-1.5">{t('auth.email')}</label>
                                <input type="email" id="email" name="email" value={datos.email} onChange={cambiar} required
                                    autoComplete="email" className="campo campo-lg w-full mb-4" />
                            </>
                        )}

                        <label htmlFor="password" className="block text-sm font-semibold mb-1.5">{t('auth.password')}</label>
                        <div className="relative" onFocus={() => setEnClave(true)} onBlur={() => setEnClave(false)}>
                            <input type={verClave ? 'text' : 'password'} id="password" name="password"
                                value={datos.password} onChange={cambiar} required
                                autoComplete={registro ? 'new-password' : 'current-password'}
                                autoCapitalize="none" autoCorrect="off" spellCheck={false}
                                className="campo campo-lg w-full pr-12" />
                            <button type="button" onClick={() => setVerClave(v => !v)}
                                aria-label={verClave ? t('auth.hidePassword') : t('auth.showPassword')}
                                className="absolute inset-y-0 right-0 w-12 flex items-center justify-center rounded-xl
                                    text-ink-muted hover:text-ink transition">
                                {verClave ? <EyeOff size={20} /> : <Eye size={20} />}
                            </button>
                        </div>

                        <button type="submit" disabled={enviando} className="btn btn-primary btn-lg w-full mt-6 text-lg">
                            {enviando ? t(textos.enviando) : t(textos.titulo)}
                        </button>
                        <p role="status" className="text-sm text-ink-muted text-center mt-3 empty:hidden">
                            {demora ? t('auth.waking') : ''}
                        </p>
                    </form>

                    <p className="text-ink-muted text-center mt-6">
                        {t(textos.pregunta)}{' '}
                        <Link to={textos.ruta} className="font-semibold text-accent hover:underline underline-offset-4">
                            {t(textos.otra)}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}
