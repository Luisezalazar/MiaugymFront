import React, { useState } from 'react'
import { createPortal } from 'react-dom'
import { TriangleAlert } from 'lucide-react'
import { useAuth } from '../context/auth'
import { useLang } from '../context/language'
import { BASE_URL } from '../services/apiConfig'

/*
  Borrar la cuenta y todos sus datos.

  Pide la contraseña (el servidor la verifica): es irreversible y se lleva
  rutinas, entrenamientos, registros de peso y fotos.
*/
export const DeleteAccountModal = ({ onClose }) => {
    const { t } = useLang()
    const { user, authFetch, logout } = useAuth()
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [enviando, setEnviando] = useState(false)

    const borrar = async (e) => {
        e.preventDefault()
        setEnviando(true)
        setError('')
        try {
            const res = await authFetch(`${BASE_URL}/person/deletePerson/${user?.id}`, {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            })
            const body = await res.json().catch(() => ({}))
            if (res.ok) {
                localStorage.removeItem('miaugym.outbox')
                logout()
                return
            }
            setError(body.code === 'wrongPassword' ? t('account.delete.wrong') : t('account.delete.error'))
        } catch {
            setError(t('account.delete.error'))
        }
        setEnviando(false)
    }

    // Portal al body: el menu vive dentro de la barra de arriba, que crea su
    // propio contexto (backdrop-blur) y el fondo oscuro quedaba recortado.
    return createPortal(
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4"
            role="dialog" aria-modal="true" aria-labelledby="borrar-titulo">
            <form onSubmit={borrar} className="w-full max-w-sm bg-raised border border-line rounded-2xl shadow-xl p-5">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-full bg-danger-soft text-danger"><TriangleAlert size={18} /></div>
                    <h2 id="borrar-titulo" className="text-lg font-display text-ink">{t('account.delete.title')}</h2>
                </div>
                <p className="text-sm text-ink-muted mb-4">{t('account.delete.text')}</p>

                <label className="block text-sm font-medium text-ink mb-1.5" htmlFor="borrar-pass">
                    {t('account.delete.password')}
                </label>
                <input id="borrar-pass" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password" autoFocus required
                    className="w-full px-3 py-2.5 rounded-lg bg-sunken border border-line text-ink focus:outline-none focus:ring-2 focus:ring-danger transition" />

                {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}

                <div className="flex gap-2 mt-5">
                    <button type="button" onClick={onClose} disabled={enviando}
                        className="px-4 py-2.5 rounded-lg border border-line text-ink-muted hover:text-ink transition">
                        {t('onb.cancel')}
                    </button>
                    <button type="submit" disabled={enviando || !password}
                        className="flex-1 px-4 py-2.5 rounded-lg font-semibold bg-danger text-white hover:opacity-90 transition disabled:opacity-60">
                        {enviando ? t('account.delete.deleting') : t('account.delete.confirm')}
                    </button>
                </div>
            </form>
        </div>,
        document.body
    )
}
