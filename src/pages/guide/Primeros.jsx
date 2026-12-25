import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, ChevronRight, Sparkles } from 'lucide-react'
import { ExerciseFrame } from '../../component/ExerciseFrame'
import { useAbrirFicha } from '../../component/ficha/useAbrirFicha'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { NOMBRES, PRIMEROS, RUTINA } from '../../contenido/rutina'
import { crearRutinas } from './crearRutinas'

/* Los seis ejercicios para arrancar, en el gimnasio o en casa. Tocar uno abre su ficha. */
export const Primeros = () => {
    const { t, lang } = useLang()
    const { authFetch, user } = useAuth()
    const navigate = useNavigate()
    const abrir = useAbrirFicha()
    const [lugar, setLugar] = useState('gym')
    const [creando, setCreando] = useState(false)
    const [error, setError] = useState(false)

    const nombre = (slug) => NOMBRES[slug][lang === 'es' ? 0 : 1]
    const ayuda = RUTINA[lang === 'es' ? 'es' : 'en'].ayuda

    const crear = async () => {
        setCreando(true)
        setError(false)
        try {
            await crearRutinas(authFetch, user?.id, [{
                name: t(`guide.first.${lugar}`),
                duration: 90,
                routineExercise: PRIMEROS[lugar].map(slug => ({
                    name: nombre(slug), slug, exerciseId: null, weight: '', unit: 'kg', series: 2, repetitions: '10-12',
                })),
            }])
            navigate('/myRoutine')
        } catch {
            setError(true)
            setCreando(false)
        }
    }

    return (
        <section>
            <div role="group" aria-label={t('guide.where')} className="grid grid-cols-2 gap-2 mb-3">
                {['gym', 'casa'].map(l => (
                    <button key={l} type="button" aria-pressed={lugar === l} onClick={() => setLugar(l)}
                        className={`px-3 py-2.5 rounded-xl border font-semibold transition
                            ${lugar === l ? 'bg-accent text-on-accent border-accent' : 'bg-raised border-line text-ink-muted hover:border-accent'}`}>
                        {t(`guide.${l}`)}
                    </button>
                ))}
            </div>
            <ul className="rounded-2xl border border-line bg-raised divide-y divide-line overflow-hidden">
                {PRIMEROS[lugar].map(slug => (
                    <li key={slug}>
                        <button type="button" onClick={() => abrir(nombre(slug), slug)}
                            className="w-full flex items-center gap-3 p-3 sm:p-4 text-left transition hover:bg-sunken">
                            <ExerciseFrame slug={slug} size={76} />
                            <span className="flex-1 min-w-0">
                                <span className="block text-sm text-accent font-semibold">{ayuda[slug][0]}</span>
                                <span className="block font-semibold leading-snug">{nombre(slug)}</span>
                                <span className="block text-sm text-ink-muted mt-0.5">{ayuda[slug][1]}</span>
                            </span>
                            <ChevronRight size={18} className="shrink-0 text-ink-faint" />
                        </button>
                    </li>
                ))}
            </ul>
            <p className="text-sm text-ink-muted mt-3">{t('guide.firstHow')}</p>
            {error && (
                <p role="alert" className="flex items-start gap-2.5 mt-3 p-3 rounded-xl bg-danger-soft text-danger text-sm">
                    <AlertCircle size={18} className="shrink-0 mt-px" /> {t('guide.createError')}
                </p>
            )}
            <button type="button" onClick={crear} disabled={creando} className="btn btn-primary mt-3 w-full sm:w-auto">
                <Sparkles size={18} /> {creando ? t('guide.creating') : t('guide.createFirst')}
            </button>
        </section>
    )
}
