/*
  Validacion de fotos del registro de peso, antes de subirlas.

  Los mismos limites que el back (src/middleware/cloudinaryUploader.js). El
  back es el que manda; esto solo evita esperar a que suba una foto de 20 MB
  para recien ahi enterarse de que se rechaza.
*/
export const MAX_FOTOS = 5
export const MAX_MB = 8

/** Devuelve un codigo de error, o null si las fotos son validas. */
export const validarFotos = (archivos) => {
    if (archivos.length > MAX_FOTOS) return 'tooMany'
    for (const f of archivos) {
        if (!f.type || !f.type.startsWith('image/')) return 'notImage'
        if (f.size > MAX_MB * 1024 * 1024) return 'tooBig'
    }
    return null
}

/** Mensaje legible para un error, sea del front o del back. */
export const mensajeDeError = (codigo, t) => {
    const porCodigo = {
        tooMany: t('goal.errTooMany').replace('{n}', MAX_FOTOS),
        LIMIT_FILE_COUNT: t('goal.errTooMany').replace('{n}', MAX_FOTOS),
        tooBig: t('goal.errTooBig').replace('{n}', MAX_MB),
        LIMIT_FILE_SIZE: t('goal.errTooBig').replace('{n}', MAX_MB),
        notImage: t('goal.errNotImage'),
        badWeight: t('goal.errWeight'),
    }
    return porCodigo[codigo] || t('goal.errSave')
}
