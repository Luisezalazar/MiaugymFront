import React, { useState } from 'react'
import { Check, Pencil, Scale, Target } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { pesoEditable, pesoTexto } from '../../services/peso'
import { avancePeso } from '../home/inicio'
import { CampoPeso } from './CampoPeso'

/* Lo primero que se ve: cuanto pesas y cuanto te falta para la meta. */
export const PesoActual = ({ inicial, ultimo, cambio, fecha, meta, onMeta }) => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const [editando, setEditando] = useState(false)
    const [texto, setTexto] = useState('')
    const [error, setError] = useState('')
    const [guardando, setGuardando] = useState(false)

    const kg = (n) => pesoTexto(n, lang)
    const avance = avancePeso({ inicial, actual: ultimo?.kg, meta })

    const abrir = () => {
        setTexto(pesoEditable(meta, lang))
        setError('')
        setEditando(true)
    }

    const guardar = async (e) => {
        e.preventDefault()
        setError('')
        setGuardando(true)
        try {
            const r = await authFetch(`${BASE_URL}/goals/setTarget`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ targetWeight: texto.trim() }),
            })
            if (!r.ok) { setError(t(r.status === 400 ? 'goal.errWeight' : 'goal.errSave')); return }
            onMeta((await r.json()).targetWeight ?? null)
            setEditando(false)
        } catch {
            setError(t('goal.errNetwork'))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <section className="relative overflow-hidden rounded-3xl bg-accent-soft p-5 sm:p-7 flex flex-col justify-between gap-6">
            <Scale aria-hidden="true" strokeWidth={1.2}
                className="absolute -right-6 -bottom-8 w-44 h-44 sm:w-56 sm:h-56 opacity-10 text-accent" />

            {ultimo ? (
                <div className="relative">
                    <h2 className="font-display text-lg">{t('home.yourWeight')}</h2>
                    <p className="mt-1 flex items-end gap-2">
                        <span className="font-display text-6xl sm:text-7xl leading-[0.9] text-accent tabular-nums">{kg(ultimo.kg)}</span>
                        <span className="font-display text-xl sm:text-2xl">kg</span>
                    </p>
                    <p className="mt-3 text-sm text-ink-muted">
                        {fecha}
                        {cambio !== undefined && <> · {cambio === 0 ? t('goal.same')
                            : t(cambio > 0 ? 'goal.moreThanLast' : 'goal.lessThanLast', { kg: kg(Math.abs(cambio)) })}</>}
                    </p>
                </div>
            ) : (
                <div className="relative">
                    <h2 className="font-display text-3xl leading-tight">{t('goal.firstTitle')}</h2>
                    <p className="mt-2 text-ink-muted">{t('goal.firstText')}</p>
                </div>
            )}

            <div className="relative">
                {editando ? (
                    <form onSubmit={guardar}>
                        <label htmlFor="peso-meta" className="block text-sm font-semibold mb-1.5">{t('goal.targetLabel')}</label>
                        <div className="flex flex-wrap gap-2">
                            <CampoPeso id="peso-meta" valor={texto} onChange={setTexto} className="flex-1 basis-32" autoFocus />
                            <button type="submit" disabled={guardando} className="btn btn-primary">
                                <Check size={17} /> {t('goal.saveTarget')}
                            </button>
                            <button type="button" onClick={() => setEditando(false)} className="btn btn-secondary">
                                {t('goal.cancel')}
                            </button>
                        </div>
                        {meta && <p className="mt-2 text-xs text-ink-muted">{t('goal.emptyRemoves')}</p>}
                        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
                    </form>
                ) : (
                    <>
                        {avance && (
                            <div className="h-2.5 rounded-full bg-accent/20 overflow-hidden mb-3" aria-hidden="true">
                                <div className="h-full rounded-full bg-accent" style={{ width: `${avance.porcentaje}%` }} />
                            </div>
                        )}
                        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                            <p className="font-medium">
                                {avance?.llego ? t('home.targetReached', { m: kg(meta) })
                                    : avance ? t(ultimo.kg > meta ? 'goal.toLoseFor' : 'goal.toGainFor', { kg: kg(avance.falta), m: kg(meta) })
                                        : meta ? t('goal.targetIs', { m: kg(meta) }) : t('goal.noTargetText')}
                            </p>
                            <button type="button" onClick={abrir} className="btn btn-secondary btn-sm">
                                {meta ? <Pencil size={15} /> : <Target size={15} />} {t(meta ? 'goal.editTarget' : 'goal.setTarget')}
                            </button>
                        </div>
                    </>
                )}
            </div>
        </section>
    )
}
