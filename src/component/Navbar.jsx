import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown } from 'lucide-react'
// Se importa como `Motion` (mayuscula) a proposito: la config de ESLint no
// incluye eslint-plugin-react, asi que no detecta el uso dentro de JSX y lo
// marcaba como variable sin usar. El varsIgnorePattern '^[A-Z_]' lo cubre.
import { motion as Motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'
import { SECCIONES, seccionActiva, hijoActivo } from './nav/navConfig'
import { AccountMenu, GuestControls } from './nav/AccountMenu'
import { useDismiss } from './nav/useDismiss'

/*
  Barra superior.

  En computadora muestra las cuatro secciones; en el celular solo el logo y la
  cuenta, porque las secciones bajan a la barra inferior (BottomNav), donde el
  pulgar llega sin estirarse.
*/

// Desplegable de nutricion: las tres paginas con una linea que explica cada una.
const MenuNutricion = ({ seccion, activa }) => {
    const { t } = useLang()
    const location = useLocation()
    const [abierto, setAbierto] = useState(false)
    const boton = useRef(null)
    const panel = useRef(null)

    const cerrar = useCallback(() => setAbierto(false), [])
    useDismiss(abierto, cerrar, [boton, panel])

    // Al navegar se cierra solo.
    useEffect(() => { cerrar() }, [location.pathname, cerrar])

    return (
        <div className="relative">
            <button
                ref={boton}
                type="button"
                onClick={() => setAbierto(v => !v)}
                aria-haspopup="menu"
                aria-expanded={abierto}
                className={`relative flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium transition
                    ${activa ? 'text-accent' : 'text-ink-muted hover:text-ink'}`}
            >
                {activa && <Pastilla />}
                <span className="relative">{t(seccion.key)}</span>
                <ChevronDown size={15} className={`relative transition-transform ${abierto ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {abierto && (
                    <Motion.div
                        ref={panel}
                        role="menu"
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 mt-2 w-80 z-50 bg-raised border border-line rounded-xl shadow-xl p-2"
                    >
                        {seccion.hijos.map(h => {
                            const Icono = h.icon
                            const actual = hijoActivo(location.pathname, h.href)
                            return (
                                <Link
                                    key={h.href}
                                    to={h.href}
                                    role="menuitem"
                                    aria-current={actual ? 'page' : undefined}
                                    className={`flex items-start gap-3 p-2.5 rounded-lg transition
                                        ${actual ? 'bg-accent-soft' : 'hover:bg-sunken'}`}
                                >
                                    <span className={`p-2 rounded-lg shrink-0
                                        ${actual ? 'bg-accent text-on-accent' : 'bg-sunken text-accent'}`}>
                                        <Icono size={18} />
                                    </span>
                                    <span className="min-w-0">
                                        <span className={`block text-sm font-medium ${actual ? 'text-accent' : 'text-ink'}`}>
                                            {t(h.key)}
                                        </span>
                                        <span className="block text-xs text-ink-muted mt-0.5">{t(h.descKey)}</span>
                                    </span>
                                </Link>
                            )
                        })}
                    </Motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

/*
  Fondo de la seccion activa. layoutId hace que se deslice de una seccion a
  otra al navegar, en vez de aparecer y desaparecer.
*/
const Pastilla = () => (
    <Motion.span
        layoutId="nav-activa"
        className="absolute inset-0 rounded-lg bg-accent-soft"
        transition={{ type: 'spring', stiffness: 500, damping: 38 }}
    />
)

export const Navbar = () => {
    const { t } = useLang()
    const location = useLocation()
    const { isAuthenticated } = useAuth()
    const activa = seccionActiva(location.pathname)

    return (
        // reducedMotion="user": sin animaciones si el sistema lo pide.
        <MotionConfig reducedMotion="user">
            <nav className="sticky top-0 z-50 bg-raised/95 backdrop-blur border-b border-line text-ink">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

                    <Link to="/home" className="flex items-center gap-2 text-xl font-display shrink-0">
                        <img src="/logo.ico" alt="" className="w-7 h-7" />
                        <span>Miau<span className="text-accent">Gym</span></span>
                    </Link>

                    {/* Secciones: solo con sesion. Sin sesion todas las rutas
                        llevan al login, asi que mostrarlas no servia de nada. */}
                    {isAuthenticated && (
                        <ul className="hidden lg:flex items-center gap-1">
                            {SECCIONES.map(s => (
                                <li key={s.id}>
                                    {s.hijos ? (
                                        <MenuNutricion seccion={s} activa={activa === s.id} />
                                    ) : (
                                        <Link
                                            to={s.href}
                                            aria-current={activa === s.id ? 'page' : undefined}
                                            className={`relative block px-3 py-2 rounded-lg text-sm font-medium transition
                                                ${activa === s.id ? 'text-accent' : 'text-ink-muted hover:text-ink'}`}
                                        >
                                            {activa === s.id && <Pastilla />}
                                            <span className="relative">{t(s.key)}</span>
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="flex items-center gap-2">
                        {isAuthenticated ? (
                            <AccountMenu />
                        ) : (
                            <>
                                <GuestControls />
                                {/* En el login el boton no llevaba a ningun lado */}
                                {location.pathname === '/privacy' && <Link
                                    to="/login"
                                    className="btn btn-primary btn-sm"
                                >
                                    {t('nav.login')}
                                </Link>}
                            </>
                        )}
                    </div>
                </div>
            </nav>
        </MotionConfig>
    )
}
