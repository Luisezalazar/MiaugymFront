import React from 'react'
import { History, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { useLang } from '../context/language'
import { formatSets } from '../services/format'

/*
  "La vez pasada hiciste 70 kg."

  Es la pieza que responde a "¿voy mejorando?": sin este dato hay que entrar al
  historial y acordarse, que en el gimnasio no pasa nunca.

  La flecha compara contra el peso del plan solo cuando ambos son numeros: los
  pesos son texto libre y conviven "70", "corporal" y "banda roja".
*/
export const LastTime = ({ registro, pesoPlaneado, size = 'sm' }) => {
    const { t } = useLang()

    if (!registro) return null

    const anterior = Number(String(registro.weight).replace(',', '.'))
    const actual = Number(String(pesoPlaneado ?? '').replace(',', '.'))
    const comparable = Number.isFinite(anterior) && Number.isFinite(actual) && anterior > 0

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
                    ? formatSets(registro.setWeights)
                    : <>{registro.weight ? `${registro.weight} kg` : '—'} · {registro.completedSets}/{registro.plannedSets}</>}
            </span>
            {comparable && actual !== anterior && (
                <Flecha size={size === 'lg' ? 15 : 13} className={`shrink-0 ${tono}`} />
            )}
        </div>
    )
}
