import React from 'react'
import { ArrowLeftRight, Plus } from 'lucide-react'
import { useLang } from '../../context/language'

/*
  Aviso en un ejercicio que hoy no es el de la rutina: "En lugar de Press de
  banca" o "Sumado hoy", con la forma de volver atras.

  Deshacer se ofrece solo sin series anotadas: despues borraria algo hecho.
*/
export const CambioDeHoy = ({ ejercicio, onDeshacer = null }) => {
    const { t } = useLang()
    if (!ejercicio.enLugarDe && !ejercicio.sumado) return null
    const Icono = ejercicio.sumado ? Plus : ArrowLeftRight

    return (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
            <span className="inline-flex items-start gap-1.5 min-w-0">
                <Icono size={13} className="shrink-0 mt-px text-ink-faint" />
                {ejercicio.sumado ? t('swap.added') : t('swap.insteadOf', { nombre: ejercicio.enLugarDe })}
            </span>
            {onDeshacer && (
                <button type="button" onClick={onDeshacer}
                    className="py-1 font-semibold text-ink underline underline-offset-2 hover:text-accent transition">
                    {ejercicio.sumado ? t('swap.remove') : t('swap.undo')}
                </button>
            )}
        </div>
    )
}
