import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Scale } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { diasEntre, fechaLocal } from '../../services/localDate'
import { juzgarRitmo, ritmoReal } from '../../services/nutricion'
import { pesoTexto } from '../../services/peso'
import { ordenar, puntosDe } from '../weightgoal/registros'

/* Compara lo que cambio tu peso en el ultimo mes con lo que se espera del plan. */
export const Ritmo = ({ plan, objetivo }) => {
    const { t, lang } = useLang()
    const { authFetch } = useAuth()
    const [puntos, setPuntos] = useState(null)

    useEffect(() => {
        let vivo = true
        authFetch(`${BASE_URL}/goals/getPersonGoals`)
            .then(r => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
            .then(lista => {
                const hoy = fechaLocal()
                if (vivo) setPuntos(puntosDe(ordenar(lista))
                    .map(p => ({ dia: -diasEntre(p.localDate, hoy), kg: p.weight })).filter(p => p.dia >= -35))
            })
            .catch(() => { /* sin conexion no se muestra: el resto de la pantalla sirve igual */ })
        return () => { vivo = false }
    }, [authFetch])

    if (!puntos || plan.aviso) return null
    const real = ritmoReal(puntos)
    const estado = real === null ? null : juzgarRitmo(real, plan, objetivo, puntos.at(-1).kg)
    const consejo = estado === 'lento' || estado === 'rapido' ? `nutri.pace.${objetivo}.${estado}` : `nutri.pace.${estado}`

    return (
        <section className="rounded-2xl bg-raised border border-line p-4 sm:p-5">
            <h2 className="flex items-center gap-2 font-semibold"><Scale size={18} className="text-accent" /> {t('nutri.pace')}</h2>
            {real === null ? (
                <p className="text-sm text-ink-muted mt-1.5">
                    {t('nutri.pace.few')} <Link to="/goal" className="font-semibold text-accent hover:underline underline-offset-4">{t('nutri.pace.log')}</Link>
                </p>
            ) : (
                <>
                    <p className="font-display text-2xl tabular-nums mt-1.5">
                        {real === 0 ? t('nutri.pace.same') : t('nutri.pace.week', { n: (real > 0 ? '+' : '−') + pesoTexto(Math.abs(real), lang) })}
                    </p>
                    <p className="text-sm text-ink-muted mt-1">{t(consejo)}</p>
                </>
            )}
        </section>
    )
}
