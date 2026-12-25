/** 2180 -> "2.180" en español, "2,180" en ingles. */
export const miles = (n, lang) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, lang === 'es' ? '.' : ',')
