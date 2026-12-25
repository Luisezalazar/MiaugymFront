/*
  Peso corporal: lo que escribis ("78,5", "78.5 kg") a numero, y la nota de
  cada registro.
*/
export const pesoNumero = (valor) => {
    const m = String(valor ?? '').replace(',', '.').match(/\d+(\.\d+)?/)
    const n = m ? Number(m[0]) : NaN
    return Number.isFinite(n) && n > 0 ? n : null
}

/** Para mostrar: un decimal, con coma en español y punto en ingles. */
export const pesoTexto = (n, lang) => {
    const texto = String(Math.round(n * 10) / 10)
    return lang === 'es' ? texto.replace('.', ',') : texto
}

/** Para un campo que se edita: sin redondear, asi guardar no cambia el peso. */
export const pesoEditable = (n, lang) => (n ? String(n).replace('.', lang === 'es' ? ',' : '.') : '')

/*
  Antes cada registro pedia un "objetivo" y casi siempre era la meta repetida
  ("75"). Esa meta ahora se guarda una sola vez, asi que un objetivo que es
  solo un numero no se muestra como nota.
*/
export const notaVisible = (objective) => {
    const texto = String(objective ?? '').trim()
    return /^\d+([.,]\d+)?\s*(kg|kgs|kilos)?$/i.test(texto) ? '' : texto
}
