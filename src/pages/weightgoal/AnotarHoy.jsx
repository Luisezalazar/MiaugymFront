import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Camera, Check, Minus, Pencil, Plus } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { mensajeDeError } from '../../services/goalPhotos'
import { pesoEditable, pesoNumero, pesoTexto } from '../../services/peso'
import { CampoPeso } from './CampoPeso'

/*
  Anotar el peso de hoy sin salir de la pantalla. Arranca en tu ultimo peso:
  de un dia al otro cambia poco y alcanza con los botones de 0,1. Si hoy ya
  anotaste, corrige ese registro en vez de sumar otro.
*/
export const AnotarHoy = ({ ultimo, deHoy, onGuardado }) => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const [texto, setTexto] = useState(() => pesoEditable(ultimo?.kg, lang))
    const [corrigiendo, setCorrigiendo] = useState(false)
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    const mover = (paso) => {
        const n = pesoNumero(texto)
        if (n) setTexto(pesoEditable(Math.round((n + paso) * 100) / 100, lang))
    }

    const guardar = async (e) => {
        e.preventDefault()
        setError('')
        setGuardando(true)
        // Corregir manda tambien la nota: si no, el servidor la borraria.
        const datos = new FormData()
        datos.append('weight', texto.trim())
        datos.append('objective', deHoy?.objective ?? '')
        try {
            const r = await authFetch(`${BASE_URL}/goals/${deHoy ? `updateGoal/${deHoy.id}` : 'createGoal'}`,
                { method: deHoy ? 'PUT' : 'POST', body: datos })
            const res = await r.json().catch(() => ({}))
            if (!r.ok) { setError(mensajeDeError(res.code, t)); return }
            onGuardado(res.goal ?? res)
            setCorrigiendo(false)
        } catch {
            setError(t('goal.errNetwork'))
        } finally {
            setGuardando(false)
        }
    }

    const paso = 'btn btn-secondary btn-icon shrink-0'

    return (
        <section className="rounded-3xl bg-raised border border-line p-5 sm:p-6 flex flex-col justify-center">
            {deHoy && !corrigiendo ? (
                <>
                    <h2 className="font-display text-lg flex items-center gap-2">
                        <Check size={20} className="text-success" /> {t('goal.loggedToday')}
                    </h2>
                    <p className="mt-1 text-ink-muted">{t('goal.loggedTodayText', { kg: pesoTexto(deHoy.kg, lang) })}</p>
                    <div className="grid gap-2 mt-4">
                        <button type="button" onClick={() => { setTexto(pesoEditable(deHoy.kg, lang)); setCorrigiendo(true) }} className="btn btn-secondary">
                            <Pencil size={17} /> {t('goal.fixToday')}
                        </button>
                        <Link to={`/editGoal/${deHoy.id}`} className="btn btn-secondary">
                            <Camera size={17} /> {t('goal.addNotePhoto')}
                        </Link>
                    </div>
                </>
            ) : (
                <form onSubmit={guardar}>
                    <h2><label htmlFor="peso-hoy" className="font-display text-lg">{t('goal.logToday')}</label></h2>
                    <div className="flex items-center gap-2 mt-3">
                        <button type="button" onClick={() => mover(-0.1)} aria-label={t('goal.less')} className={paso}><Minus size={18} /></button>
                        <CampoPeso id="peso-hoy" valor={texto} onChange={setTexto} className="flex-1" required />
                        <button type="button" onClick={() => mover(0.1)} aria-label={t('goal.more')} className={paso}><Plus size={18} /></button>
                    </div>
                    {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
                    <button type="submit" disabled={guardando} className="btn btn-primary w-full mt-3">
                        <Check size={18} /> {t(guardando ? 'goal.updating' : 'goal.log')}
                    </button>
                    {deHoy ? (
                        <button type="button" onClick={() => { setCorrigiendo(false); setError('') }} className="btn btn-secondary w-full mt-2">{t('goal.cancel')}</button>
                    ) : (
                        <Link to="/createGoal" state={{ peso: texto }}
                            className="flex items-center justify-center gap-2 mt-2 py-2 text-sm font-semibold text-accent hover:underline underline-offset-4">
                            <Camera size={16} /> {t('goal.logWithPhoto')}
                        </Link>
                    )}
                </form>
            )}
        </section>
    )
}
