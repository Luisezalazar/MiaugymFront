import React from 'react'
import { Copy, Dumbbell, Edit, History, Pencil, MoreVertical, Timer, Trash, X } from 'lucide-react'
import { CuerpoMini } from '../../component/BodyMap'
import { REGIONES } from '../../component/bodyRegions'
import { useLang } from '../../context/language'
import { zonasDeRutina } from '../../services/musculos'
import { mayuscula, partirNombre } from '../home/inicio'

const OPCION = 'flex items-center gap-2.5 w-full px-3 py-2.5 text-sm transition disabled:opacity-50'

/*
  Una rutina en la lista: el cuerpo con lo que trabaja, cuando la hiciste y,
  si corresponde, la marca de la que toca.
    marca:      'hoy' | 'proxima' | 'empezada' | null
    sinGuardar: la dejaste a medio editar
    hace:       dias desde la ultima vez; null = no hay reciente; undefined = cargando
*/
export const TarjetaRutina = ({ rutina, marca, hace, sinGuardar, menuAbierto, onMenu, onAbrir, onEditar, onDuplicar, onEliminar, copiando, borrando }) => {
    const { t } = useLang()
    const ejercicios = rutina.routineExercise || []
    const zonas = zonasDeRutina(ejercicios)
    const [titulo, delNombre] = partirNombre(rutina.name)
    const musculos = delNombre
        || mayuscula(zonas.slice(0, 3).map(z => t(REGIONES[z.id].key).toLowerCase()).join(', '))
    const niveles = Object.fromEntries(zonas.map(z => [z.id, z.series * 2 >= zonas[0].series ? 3 : 1]))
    const destacada = marca === 'hoy' || marca === 'empezada'

    const ultima = hace === undefined ? null
        : hace === null ? t('routine.notRecent')
            : hace === 0 ? t('routine.doneToday')
                : hace === 1 ? t('routine.doneYesterday') : t('routine.doneDays', { n: hace })

    return (
        <article className={`relative bg-raised border rounded-2xl transition
            ${destacada ? 'border-accent' : 'border-line hover:border-accent'}`}>

            {/* Area principal: toda la tarjeta abre la rutina */}
            <button type="button" onClick={onAbrir} className="flex gap-4 w-full h-full text-left p-4 rounded-2xl cursor-pointer">
                <CuerpoMini niveles={niveles} />

                <span className="flex-1 min-w-0 self-center">
                    {marca && (
                        <span className={`inline-block rounded-full px-2.5 py-1 mb-1.5 text-xs font-semibold
                            ${destacada ? 'bg-accent text-on-accent' : 'bg-sunken text-ink-muted'}`}>
                            {t(`routine.mark.${marca}`)}
                        </span>
                    )}
                    <span role="heading" aria-level="2" className={`block font-display text-xl leading-tight break-words ${marca ? '' : 'pr-9'}`}>{titulo}</span>
                    {musculos && <span className="block text-sm text-ink-muted mt-0.5 break-words">{musculos}</span>}

                    <span className="flex flex-wrap gap-x-4 gap-y-1 mt-3 text-sm text-ink-muted">
                        <span className="flex items-center gap-1.5">
                            <Dumbbell size={15} /> {ejercicios.length} {t(ejercicios.length === 1 ? 'routine.exercise' : 'routine.exercises')}
                        </span>
                        {rutina.duration ? (
                            <span className="flex items-center gap-1.5">
                                <Timer size={15} /> {rutina.duration}s {t('routine.rest')}
                            </span>
                        ) : null}
                        {sinGuardar && (
                            <span className="flex items-center gap-1.5 w-full font-medium text-accent">
                                <Pencil size={15} /> {t('editar.pending')}
                            </span>
                        )}
                        {/* El lugar queda reservado mientras carga: la tarjeta no salta */}
                        <span className={`flex items-center gap-1.5 w-full ${ultima ? '' : 'invisible'}`}>
                            <History size={15} className="shrink-0" /> {ultima || '·'}
                        </span>
                    </span>
                </span>
            </button>

            <button type="button" onClick={onMenu} aria-label={t('routine.options')} aria-expanded={menuAbierto}
                className="absolute top-2 right-2 w-10 h-10 grid place-items-center rounded-lg text-ink-muted
                    hover:text-ink hover:bg-sunken transition">
                {menuAbierto ? <X size={18} /> : <MoreVertical size={18} />}
            </button>

            {menuAbierto && (
                <>
                    {/* Capa invisible: cerrar tocando fuera del menu */}
                    <div className="fixed inset-0 z-10" onClick={onMenu} />
                    <div className="absolute top-12 right-3 z-20 w-40 py-1 bg-raised border border-line rounded-lg shadow-lg">
                        <button type="button" onClick={onEditar} className={`${OPCION} text-ink-muted hover:text-ink hover:bg-sunken`}>
                            <Edit size={16} /> {t('routine.edit')}
                        </button>
                        <button type="button" onClick={onDuplicar} disabled={copiando}
                            className={`${OPCION} text-ink-muted hover:text-ink hover:bg-sunken`}>
                            <Copy size={16} /> {t(copiando ? 'routine.duplicating' : 'routine.duplicate')}
                        </button>
                        <button type="button" onClick={onEliminar} disabled={borrando}
                            className={`${OPCION} text-danger hover:bg-danger-soft`}>
                            <Trash size={16} /> {t(borrando ? 'routine.deleting' : 'routine.delete')}
                        </button>
                    </div>
                </>
            )}
        </article>
    )
}
