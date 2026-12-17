import React, { useState } from 'react'
import { LockKeyhole } from 'lucide-react'
import { useLang } from '../context/language'

/*
  "Tu sesion vencio": entrar de nuevo sin salir de la pantalla.

  Se abre encima de lo que estabas haciendo (por ejemplo, el resumen de un
  entrenamiento a punto de guardarse). Al entrar, lo que estaba esperando
  se reintenta solo; nada de lo anotado se pierde porque no se cambia de
  pagina. El usuario viene puesto: es la misma cuenta.
*/
export const ReLoginModal = ({ usuario, login, onClose }) => {
    const { t } = useLang()
    const [user, setUser] = useState(usuario || '')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    const entrar = async (e) => {
        e.preventDefault()
        setEnviando(true)
        setError('')
        const r = await login({ user: user.trim(), password })
        setEnviando(false)
        if (r.success) onClose(true)
        else setError(r.message === 'Connection error' ? t('auth.relogin.offline') : t('auth.relogin.wrong'))
    }

    const campo = 'w-full px-3 py-2.5 rounded-lg bg-sunken border border-line text-ink focus:outline-none focus:ring-2 focus:ring-accent transition disabled:opacity-60'

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="relogin-titulo">
            <form onSubmit={entrar} className="w-full max-w-sm bg-raised border border-line rounded-2xl shadow-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-full bg-accent-soft text-accent"><LockKeyhole size={18} /></div>
                    <h2 id="relogin-titulo" className="text-lg font-semibold text-ink">{t('auth.relogin.title')}</h2>
                </div>
                <p className="text-sm text-ink-muted mb-4">{t('auth.relogin.text')}</p>

                <label className="block text-sm font-medium text-ink mb-1.5" htmlFor="relogin-user">{t('auth.user')}</label>
                <input id="relogin-user" value={user} onChange={(e) => setUser(e.target.value)}
                    readOnly={!!usuario} autoComplete="username" required className={`${campo} mb-3 ${usuario ? 'text-ink-muted' : ''}`} />

                <label className="block text-sm font-medium text-ink mb-1.5" htmlFor="relogin-pass">{t('auth.password')}</label>
                <input id="relogin-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password" autoFocus required className={campo} />

                {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}

                <div className="flex gap-2 mt-5">
                    <button type="button" onClick={() => onClose(false)} disabled={enviando}
                        className="px-4 py-2.5 rounded-lg border border-line text-ink-muted hover:text-ink transition">
                        {t('auth.relogin.later')}
                    </button>
                    <button type="submit" disabled={enviando}
                        className="flex-1 px-4 py-2.5 rounded-lg font-semibold bg-accent text-on-accent hover:bg-accent-hover transition disabled:opacity-60">
                        {enviando ? t('auth.loading') : t('auth.relogin.submit')}
                    </button>
                </div>
            </form>
        </div>
    )
}
