import React, { useId } from 'react'
import { ImagePlus } from 'lucide-react'
import { useLang } from '../context/language'

/*
  Selector de fotos con texto propio.

  El <input type="file"> nativo escribe "Choose Files / No file chosen" en el
  idioma del navegador y no se puede traducir: queda oculto y lo abre esta
  etiqueta, que si habla el idioma de la app.
*/
export const FilePicker = ({ onChange, cantidad = 0, multiple = true, accept = 'image/*' }) => {
    const { t } = useLang()
    const id = useId()

    return (
        <label
            htmlFor={id}
            className='flex items-center gap-3 w-full rounded-lg border border-dashed border-line px-3 py-3
                cursor-pointer transition hover:border-accent focus-within:ring-2 focus-within:ring-accent'
        >
            <span className='inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-semibold bg-accent text-on-accent'>
                <ImagePlus size={16} />
                {t('goal.pickPhotos')}
            </span>
            <span className='text-sm text-ink-muted'>
                {cantidad > 0 ? t('goal.photosPicked', { n: cantidad }) : t('goal.noPhotos')}
            </span>
            <input id={id} type='file' multiple={multiple} accept={accept} onChange={onChange} className='sr-only' />
        </label>
    )
}
