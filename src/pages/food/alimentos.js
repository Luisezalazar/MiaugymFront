/*
  Alimentos del menu y la cuenta de las porciones. Sin React ni pedidos.

  kcal y prot son por cada 100 g (o 100 ml), en crudo salvo que el nombre diga
  "cocido". Valores redondeados de la base del USDA; cambian segun la marca.

  u: gramos de una unidad (un huevo, una rodaja). Sin u se escribe en gramos.
  tipo: que se mueve al ajustar el plato. 'prot' sigue a la proteina, 'ener' a
  las calorias y 'fijo' no cambia (huevos, para no pasar de 2 por dia; fruta).
  max: lo mas que se pone en un plato, por mucha energia que falte.
*/
const a = (es, en, kcal, prot, tipo, extra) => ({ es, en, kcal, prot, tipo, ...extra })

export const ALIMENTOS = {
    huevo: a(['huevo', 'huevos'], ['egg', 'eggs'], 143, 12.6, 'fijo', { u: 50 }),
    pollo: a('pollo sin piel', 'skinless chicken', 120, 22.5, 'prot'),
    pavo: a('pechuga de pavo', 'turkey breast', 110, 20, 'prot'),
    carne: a('carne magra', 'lean beef', 150, 21, 'prot'),
    pescado: a('merluza u otro pescado blanco', 'hake or other white fish', 82, 17.8, 'prot'),
    salmon: a('salmón o caballa', 'salmon or mackerel', 208, 20, 'prot'),
    atun: a(['lata de atún al natural', 'latas de atún al natural'], ['can tuna in water', 'cans tuna in water'], 116, 25, 'prot', { u: 120 }),
    tofu: a('tofu firme', 'firm tofu', 144, 17, 'prot'),
    lentejas: a('lentejas cocidas', 'cooked lentils', 114, 9, 'prot'),
    garbanzos: a('garbanzos cocidos', 'cooked chickpeas', 164, 8.9, 'ener'),
    porotos: a('porotos cocidos', 'cooked beans', 130, 8.7, 'ener'),
    hummus: a(['cda de hummus', 'cdas de hummus'], ['tbsp hummus', 'tbsp hummus'], 230, 7.5, 'ener', { u: 20, max: 4 }),
    yogur: a('yogur descremado', 'low-fat yogurt', 56, 5, 'prot'),
    griego: a('yogur griego natural', 'plain Greek yogurt', 75, 9, 'prot'),
    cottage: a('queso cottage', 'cottage cheese', 90, 11, 'prot'),
    ricota: a('ricota magra', 'light ricotta', 135, 11, 'prot'),
    queso: a('queso magro', 'light cheese', 240, 26, 'prot'),
    lecheDes: a('leche descremada', 'skim milk', 35, 3.4, 'ener', { medida: 'ml', max: 400 }),
    leche: a('leche', 'milk', 61, 3.2, 'ener', { medida: 'ml', max: 400 }),
    avena: a('avena', 'oats', 379, 13, 'ener', { max: 100 }),
    granola: a('granola', 'granola', 450, 10, 'ener', { max: 80 }),
    arroz: a('arroz', 'rice', 360, 7, 'ener', { max: 150 }),
    arrozInt: a('arroz integral', 'brown rice', 360, 7.5, 'ener', { max: 150 }),
    fideos: a('fideos', 'pasta', 365, 12.5, 'ener', { max: 160 }),
    fideosInt: a('fideos integrales', 'whole-grain pasta', 350, 13.5, 'ener', { max: 160 }),
    quinoa: a('quinoa', 'quinoa', 368, 14, 'ener', { max: 130 }),
    papa: a('papa', 'potato', 77, 2, 'ener', { max: 600 }),
    batata: a('batata', 'sweet potato', 86, 1.6, 'ener', { max: 500 }),
    calabaza: a('calabaza', 'pumpkin', 35, 1, 'ener'),
    pan: a(['rodaja de pan integral', 'rodajas de pan integral'], ['slice whole-grain bread', 'slices whole-grain bread'], 250, 11, 'ener', { u: 30, max: 4 }),
    panHamb: a(['pan de hamburguesa', 'panes de hamburguesa'], ['burger bun', 'burger buns'], 275, 9, 'fijo', { u: 60 }),
    tortilla: a(['tortilla de trigo', 'tortillas de trigo'], ['flour tortilla', 'flour tortillas'], 300, 8, 'ener', { u: 45, max: 3 }),
    harina: a('harina integral', 'whole-grain flour', 340, 13, 'ener'),
    palta: a(['palta', 'paltas'], ['avocado', 'avocados'], 160, 2, 'ener', { u: 150, paso: 0.25, max: 1 }),
    mani: a(['cda de mantequilla de maní', 'cdas de mantequilla de maní'], ['tbsp peanut butter', 'tbsp peanut butter'], 595, 23, 'ener', { u: 16, max: 2.5 }),
    aceite: a(['cda de aceite de oliva', 'cdas de aceite de oliva'], ['tbsp olive oil', 'tbsp olive oil'], 884, 0, 'ener', { u: 13, max: 2.5 }),
    secos: a('frutos secos sin sal', 'unsalted nuts', 610, 18, 'ener', { max: 45 }),
    miel: a(['cda de miel', 'cdas de miel'], ['tbsp honey', 'tbsp honey'], 304, 0, 'fijo', { u: 20 }),
    banana: a(['banana', 'bananas'], ['banana', 'bananas'], 89, 1.1, 'ener', { u: 120, max: 2 }),
    manzana: a(['manzana', 'manzanas'], ['apple', 'apples'], 52, 0.3, 'fijo', { u: 180 }),
    naranja: a(['naranja', 'naranjas'], ['orange', 'oranges'], 47, 0.9, 'fijo', { u: 150 }),
    fruta: a(['fruta', 'frutas'], ['piece of fruit', 'pieces of fruit'], 55, 0.7, 'fijo', { u: 150 }),
    rojos: a('frutos rojos', 'berries', 45, 0.8, 'fijo'),
}
// Las verduras van con su nombre y sin peso: medio plato, a ojo.
const VERDURA = { kcal: 28, prot: 1.3 }

const gramos = ({ id, n }) => (ALIMENTOS[id].u ? n * ALIMENTOS[id].u : n)
const suma = (items) => items.reduce((t, i) => {
    const d = i.id === 'v' ? VERDURA : ALIMENTOS[i.id]
    const g = i.id === 'v' ? i.n : gramos(i)
    return { kcal: t.kcal + g * d.kcal / 100, prot: t.prot + g * d.prot / 100 }
}, { kcal: 0, prot: 0 })

const entre = (n, min, max) => Math.min(max, Math.max(min, n))

const redondo = ({ id, n }) => {
    const al = ALIMENTOS[id]
    const paso = al.u ? al.paso || 0.5 : al.medida ? 50 : n >= 50 ? 10 : 5
    return { id, n: Math.max(paso, Math.round(n / paso) * paso) }
}

// Lo que se suma, en este orden, si con los topes el plato queda corto.
const EXTRAS = {
    dulce: [{ id: 'banana', n: 1 }, { id: 'secos', n: 25 }, { id: 'leche', n: 250 }, { id: 'fruta', n: 1 }],
    salado: [{ id: 'pan', n: 2 }, { id: 'fruta', n: 1 }, { id: 'secos', n: 25 }, { id: 'leche', n: 250 }],
}
export const extrasDe = (comida) => EXTRAS[comida === 'lunch' || comida === 'dinner' ? 'salado' : 'dulce']

/**
 * El plato con las cantidades para acercarse a esas calorias y proteinas.
 * Son dos cuentas con dos incognitas (cuanto crece lo que da proteina y cuanto
 * lo que da energia), con topes para que siga siendo un plato normal.
 *
 * @returns {{ items, kcal, prot }} lo que suma de verdad, ya redondeado
 */
export const porcion = (items, kcal, prot, extras = []) => {
    const tipoDe = (i) => (i.id === 'v' ? 'fijo' : ALIMENTOS[i.id].tipo)
    const de = (tipo) => suma(items.filter(i => tipoDe(i) === tipo))
    const fijo = de('fijo'), p = de('prot'), e = de('ener')
    const faltaK = kcal - fijo.kcal, faltaP = prot - fijo.prot
    const det = p.prot * e.kcal - e.prot * p.kcal
    // La proteina baja poco: que sobre no molesta, y 50 g de pollo no es un plato.
    const x = det > 0 ? entre((faltaP * e.kcal - e.prot * faltaK) / det, 0.8, 1.6) : 1
    const conX = suma(items.filter(i => tipoDe(i) === 'prot').map(i => redondo({ id: i.id, n: i.n * x })))

    // Lo que llega a su tope queda ahi, y lo que falta se reparte en el resto.
    const topados = new Map()
    let y = 1
    for (let vuelta = 0; vuelta < 4; vuelta++) {
        const libres = items.filter(i => tipoDe(i) === 'ener' && !topados.has(i))
        const base = suma(libres).kcal
        if (!base) break
        y = entre((faltaK - conX.kcal - suma([...topados.values()]).kcal) / base, 0.4, 2)
        const pasados = libres.filter(i => i.n * y > (ALIMENTOS[i.id].max ?? Infinity))
        if (!pasados.length) break
        pasados.forEach(i => topados.set(i, { id: i.id, n: ALIMENTOS[i.id].max }))
    }
    const listos = items.map(i => {
        const tipo = tipoDe(i)
        if (topados.has(i)) return topados.get(i)
        return tipo === 'fijo' ? i : redondo({ id: i.id, n: i.n * (tipo === 'prot' ? x : y) })
    })
    for (const extra of extras) {
        const falta = kcal - suma(listos).kcal
        if (falta < 70) break
        if (!items.some(i => i.id === extra.id) && suma([extra]).kcal < falta * 1.4) listos.push(extra)
    }
    return { items: listos, ...suma(listos) }
}

const FRACCION = { 0.25: '¼', 0.5: '½', 0.75: '¾' }
const cantidad = (n) => `${Math.floor(n) || ''}${FRACCION[n % 1] || ''}`

/** "150 g de pollo sin piel, 70 g de arroz, brócoli" */
export const ingredientes = (plato, items, lang) => items.map(i => {
    if (i.id === 'v') return plato.verdura[lang === 'es' ? 0 : 1]
    const al = ALIMENTOS[i.id]
    const nombre = al[lang === 'es' ? 'es' : 'en']
    if (al.u) return `${cantidad(i.n)} ${nombre[i.n > 1 ? 1 : 0]}`
    return `${i.n} ${al.medida || 'g'} ${lang === 'es' ? 'de ' : ''}${nombre}`
}).join(', ')
