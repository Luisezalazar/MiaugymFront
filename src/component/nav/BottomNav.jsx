import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion as Motion, AnimatePresence, MotionConfig } from 'framer-motion'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { SECCIONES, seccionActiva, hijoActivo } from './navConfig'
import { useDismiss } from './useDismiss'

/*
  Barra de pestañas del celular.

  Reemplaza al menu hamburguesa: ahi las secciones quedaban escondidas detras
  de un toque, arriba de todo, donde el pulgar no llega con el celular en una
  mano. En el gimnasio la otra mano suele estar ocupada.

  Nutricion no es una pagina sino un grupo de tres: su pestaña abre un panel
  justo encima de la barra.
*/

const ALTO = 'h-16'  // 64px; el espaciador y la barra tienen que coincidir

export const BottomNav = () => {
    const { t } = useLang()
    const location = useLocation()
    const { isAuthenticated } = useAuth()
    const [panelAbierto, setPanelAbierto] = useState(false)
    const botonNutricion = useRef(null)
    const panel = useRef(null)

    const cerrar = useCallback(() => setPanelAbierto(false), [])
    useDismiss(panelAbierto, cerrar, [botonNutricion, panel])
    useEffect(() => { cerrar() }, [location.pathname, cerrar])

    if (!isAuthenticated) return null

    const activa = seccionActiva(location.pathname)
    const nutricion = SECCIONES.find(s => s.hijos)

    return (
        <MotionConfig reducedMotion="user">
            {/* Espaciador: sin el, el final de cada pagina (y el footer)
                quedaba tapado por la barra fija. */}
            <div className={`${ALTO} lg:hidden`} style={{ marginBottom: 'env(safe-area-inset-bottom)' }} aria-hidden />

            <AnimatePresence>
                {panelAbierto && (
                    <>
                        {/* Fondo que oscurece y cierra al tocar */}
                        <Motion.div
                            key="fondo"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.15 }}
                            className="lg:hidden fixed inset-0 z-30 bg-black/40"
                        />
                        <Motion.div
                            key="panel"
                            ref={panel}
                            role="menu"
                            aria-label={t(nutricion.key)}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 16 }}
                            transition={{ duration: 0.18 }}
                            className="lg:hidden fixed inset-x-3 z-40 bg-raised border border-line rounded-2xl shadow-xl p-2"
                            style={{ bottom: 'calc(4rem + env(safe-area-inset-bottom) + 0.5rem)' }}
                        >
                            <div className="px-2.5 pt-1.5 pb-2 text-xs font-semibold uppercase tracking-wider text-ink-faint">
                                {t(nutricion.key)}
                            </div>
                            {nutricion.hijos.map(h => {
                                const Icono = h.icon
                                const actual = hijoActivo(location.pathname, h.href)
                                return (
                                    <Link
                                        key={h.href}
                                        to={h.href}
                                        role="menuitem"
                                        aria-current={actual ? 'page' : undefined}
                                        className={`flex items-center gap-3 p-2.5 rounded-xl transition
                                            ${actual ? 'bg-accent-soft' : 'active:bg-sunken'}`}
                                    >
                                        <span className={`p-2.5 rounded-xl shrink-0
                                            ${actual ? 'bg-accent text-on-accent' : 'bg-sunken text-accent'}`}>
                                            <Icono size={20} />
                                        </span>
                                        <span className="min-w-0">
                                            <span className={`block font-medium ${actual ? 'text-accent' : 'text-ink'}`}>
                                                {t(h.key)}
                                            </span>
                                            <span className="block text-xs text-ink-muted mt-0.5">{t(h.descKey)}</span>
                                        </span>
                                    </Link>
                                )
                            })}
                        </Motion.div>
                    </>
                )}
            </AnimatePresence>

            <nav
                aria-label={t('nav.sections')}
                className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-raised/95 backdrop-blur border-t border-line"
                // El area segura evita que la barra quede debajo del indicador
                // de inicio del iPhone cuando la app esta instalada.
                style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            >
                <ul className={`${ALTO} grid grid-cols-4`}>
                    {SECCIONES.map(s => {
                        const Icono = s.icon
                        // Con el panel abierto se resalta solo Nutricion: dos
                        // pestañas resaltadas a la vez no dicen donde estas.
                        // La pagina actual conserva la linea fina de arriba.
                        const esActiva = panelAbierto ? Boolean(s.hijos) : activa === s.id
                        const contenido = (
                            <>
                                {/* Indicador que se desliza entre pestañas */}
                                {activa === s.id && (
                                    <Motion.span
                                        layoutId="tab-activa"
                                        className="absolute top-0 inset-x-5 h-0.5 rounded-full bg-accent"
                                        transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                                    />
                                )}
                                <span className={`flex items-center justify-center w-12 h-7 rounded-full transition
                                    ${esActiva ? 'bg-accent-soft' : ''}`}>
                                    <Icono size={21} strokeWidth={esActiva ? 2.4 : 2} />
                                </span>
                                <span className="text-[11px] font-medium leading-none">{t(s.key)}</span>
                            </>
                        )
                        const clase = `relative w-full h-full flex flex-col items-center justify-center gap-1 transition
                            ${esActiva ? 'text-accent' : 'text-ink-muted active:text-ink'}`

                        return (
                            <li key={s.id}>
                                {s.hijos ? (
                                    <button
                                        ref={botonNutricion}
                                        type="button"
                                        onClick={() => setPanelAbierto(v => !v)}
                                        aria-haspopup="menu"
                                        aria-expanded={panelAbierto}
                                        className={clase}
                                    >
                                        {contenido}
                                    </button>
                                ) : (
                                    <Link
                                        to={s.href}
                                        aria-current={activa === s.id ? 'page' : undefined}
                                        className={clase}
                                    >
                                        {contenido}
                                    </Link>
                                )}
                            </li>
                        )
                    })}
                </ul>
            </nav>
        </MotionConfig>
    )
}
