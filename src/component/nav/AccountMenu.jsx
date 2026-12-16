import React, { useCallback, useRef, useState } from 'react'
import { Cat, ChevronDown, Image, Languages, LogOut, Moon, Sun } from 'lucide-react'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '../../context/auth'
import { useTheme } from '../../context/theme'
import { useLang } from '../../context/language'
import { useDismiss } from './useDismiss'
import { setVistaMichi, useVistaMichi } from '../../services/michi'
import { CANTIDAD_MICHI } from '../michi/poses'

/*
  Menu de cuenta: idioma, tema, estilo de ilustraciones y cerrar sesion.

  Antes eran cuatro controles sueltos en la barra (idioma, tema, nombre y
  "Salir"). Son ajustes que se tocan una vez cada tanto: no tienen por que
  ocupar lugar fijo al lado de las secciones que se usan todos los dias.
*/

// Selector de dos opciones. Mas claro que un boton que alterna, que no deja
// ver cual es la otra opcion.
const Segmentado = ({ opciones, valor, onCambiar, etiqueta }) => (
    <div role="radiogroup" aria-label={etiqueta} className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-sunken">
        {opciones.map(o => {
            const activo = o.valor === valor
            const Icono = o.icon
            return (
                <button
                    key={o.valor}
                    type="button"
                    role="radio"
                    aria-checked={activo}
                    onClick={() => !activo && onCambiar()}
                    className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-medium transition
                        ${activo ? 'bg-raised text-ink shadow-sm' : 'text-ink-muted hover:text-ink'}`}
                >
                    {Icono && <Icono size={14} />}
                    {o.label}
                </button>
            )
        })}
    </div>
)

export const AccountMenu = () => {
    const { user, logout } = useAuth()
    const { theme, toggleTheme } = useTheme()
    const { lang, toggleLang, t } = useLang()
    const michi = useVistaMichi()
    const [abierto, setAbierto] = useState(false)
    const boton = useRef(null)
    const panel = useRef(null)

    const cerrar = useCallback(() => setAbierto(false), [])
    useDismiss(abierto, cerrar, [boton, panel])

    const nombre = user?.user || 'User'
    const inicial = nombre.trim().charAt(0).toUpperCase()

    return (
        <div className="relative">
            <button
                ref={boton}
                type="button"
                onClick={() => setAbierto(v => !v)}
                aria-haspopup="menu"
                aria-expanded={abierto}
                aria-label={t('nav.account')}
                className="flex items-center gap-1.5 p-1 pr-2 rounded-full border border-line
                    hover:bg-sunken transition"
            >
                <span className="w-8 h-8 rounded-full bg-accent-soft text-accent font-bold text-sm
                    flex items-center justify-center">
                    {inicial}
                </span>
                <ChevronDown size={16} className={`text-ink-muted transition-transform ${abierto ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {abierto && (
                    <Motion.div
                        ref={panel}
                        role="menu"
                        initial={{ opacity: 0, y: -6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-64 origin-top-right z-50
                            bg-raised border border-line rounded-xl shadow-xl p-2"
                    >
                        <div className="flex items-center gap-3 px-2 py-2">
                            <span className="w-9 h-9 rounded-full bg-accent-soft text-accent font-bold
                                flex items-center justify-center shrink-0">
                                {inicial}
                            </span>
                            <div className="min-w-0">
                                <div className="font-semibold text-ink truncate">{nombre}</div>
                                <div className="text-xs text-ink-faint">{t('nav.account')}</div>
                            </div>
                        </div>

                        <div className="my-1 h-px bg-line" />

                        <div className="px-2 py-2 space-y-3">
                            <div>
                                <div className="flex items-center gap-1.5 text-xs font-medium text-ink-muted mb-1.5">
                                    <Languages size={14} /> {t('nav.languageLabel')}
                                </div>
                                <Segmentado
                                    etiqueta={t('nav.languageLabel')}
                                    valor={lang}
                                    onCambiar={toggleLang}
                                    opciones={[
                                        { valor: 'es', label: 'Español' },
                                        { valor: 'en', label: 'English' },
                                    ]}
                                />
                            </div>
                            <div>
                                <div className="text-xs font-medium text-ink-muted mb-1.5">{t('nav.theme')}</div>
                                <Segmentado
                                    etiqueta={t('nav.theme')}
                                    valor={theme}
                                    onCambiar={toggleTheme}
                                    opciones={[
                                        { valor: 'light', label: t('nav.light'), icon: Sun },
                                        { valor: 'dark', label: t('nav.dark'), icon: Moon },
                                    ]}
                                />
                            </div>
                            <div>
                                <div className="text-xs font-medium text-ink-muted mb-1.5">{t('nav.illustrations')}</div>
                                <Segmentado
                                    etiqueta={t('nav.illustrations')}
                                    valor={michi ? 'michi' : 'clasica'}
                                    onCambiar={() => setVistaMichi(!michi)}
                                    opciones={[
                                        { valor: 'clasica', label: t('nav.classic'), icon: Image },
                                        { valor: 'michi', label: t('nav.michi'), icon: Cat },
                                    ]}
                                />
                                <p className="text-[11px] text-ink-faint mt-1.5 leading-snug">
                                    {t('nav.michiHint').replace('{n}', CANTIDAD_MICHI)}
                                </p>
                            </div>
                        </div>

                        <div className="my-1 h-px bg-line" />

                        <button
                            type="button"
                            role="menuitem"
                            onClick={() => { cerrar(); logout() }}
                            className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-medium
                                text-ink-muted hover:text-danger hover:bg-danger-soft transition"
                        >
                            <LogOut size={16} /> {t('nav.logout')}
                        </button>
                    </Motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

/*
  Version para quien no inicio sesion: no hay cuenta, pero idioma y tema se
  siguen pudiendo cambiar. Dos iconos en vez de un menu, porque es todo lo
  que hay.
*/
export const GuestControls = () => {
    const { theme, toggleTheme } = useTheme()
    const { lang, toggleLang, t } = useLang()
    return (
        <div className="flex items-center gap-1">
            <button
                onClick={toggleLang}
                aria-label={t('nav.language')}
                title={t('nav.language')}
                className="flex items-center gap-1 p-2 rounded-md text-ink-muted hover:text-ink hover:bg-sunken transition"
            >
                <Languages size={20} />
                <span className="text-xs font-semibold uppercase">{lang}</span>
            </button>
            <button
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? t('nav.toLight') : t('nav.toDark')}
                className="p-2 rounded-md text-ink-muted hover:text-ink hover:bg-sunken transition"
            >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
        </div>
    )
}
