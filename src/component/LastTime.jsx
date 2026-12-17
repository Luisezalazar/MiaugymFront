import React from 'react'
import { History, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useLang } from '../context/language'
import { formatSets, formatWeight } from '../services/format'
import { unidad } from './workout/setsModel'

/*
  "La vez pasada hiciste 70 kg."

  Es la pieza que responde a "¿voy mejorando?": sin este dato hay que entrar al
  historial y acordarse, que en el gimnasio no pasa nunca.

  La flecha compara contra el peso del plan solo cuando ambos son numeros: los
  pesos son texto libre y conviven "70", "corporal" y "banda roja".
*/
export const LastTime = ({ registro, pesoPlaneado, unidadPlan = 'kg', size = 'sm' }) => {
    const { t } = useLang()

    if (!registro) return null

    // Se compara en kg: la vez pasada pudo ser en una maquina en libras.
    const enKg = (w, u) => Number(String(w ?? '').replace(',', '.')) * (unidad(u) === 'lb' ? 0.45359237 : 1)
    const anterior = enKg(registro.weight, registro.unit)
    const actual = enKg(pesoPlaneado, unidadPlan)
    const comparable = Number.isFinite(anterior) && Number.isFinite(actual) && anterior > 0 && actual > 0

    let Flecha = Minus
    let tono = 'text-ink-faint'
    if (comparable) {
        if (actual > anterior) { Flecha = TrendingUp; tono = 'text-success' }
        else if (actual < anterior) { Flecha = TrendingDown; tono = 'text-warning' }
    }

    const texto = size === 'lg' ? 'text-sm' : 'text-xs'

    return (
        <div className={`flex items-center gap-1.5 ${texto} text-ink-muted`}>
            <History size={size === 'lg' ? 15 : 13} className="shrink-0 text-ink-faint" />
            <span className="tabular-nums">
                {t('track.lastTime')}:{' '}
                {/* Con peso por serie se ve cada una; los registros viejos
                    solo tienen un peso para todo el ejercicio. */}
                {registro.setWeights?.length
                    ? (formatSets(registro.setWeights, registro.unit, registro.setReps) || `${registro.completedSets}/${registro.plannedSets}`)
                    : <>{registro.weight ? formatWeight(registro.weight, registro.unit) : '—'} · {registro.completedSets}/{registro.plannedSets}</>}
            </span>
            {comparable && Math.abs(actual - anterior) > 0.01 && (
                <Flecha size={size === 'lg' ? 15 : 13} className={`shrink-0 ${tono}`} />
            )}
        </div>
    )
}
