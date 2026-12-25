/*
  Botones de sumar y restar de la serie que estas anotando: con las manos
  ocupadas es mas facil tocar "+" que escribir. Sin React.
*/
import { esNumerico, unidad } from './setsModel'

const aNumero = (v) => Number(String(v ?? '').replace(',', '.').trim()) || 0
const conComa = (n) => String(Math.round(n * 100) / 100).replace('.', ',')

/** Lo minimo que se suele poder cargar: un disco de 1,25 por lado, o 5 lb. */
export const saltoDePeso = (u) => (unidad(u) === 'lb' ? 5 : 2.5)

/** Suma o resta un salto. "corporal" o "banda roja" quedan como estan. */
export const pasoPeso = (valor, u, sentido) => {
    if (!esNumerico(valor)) return valor
    const n = Math.max(0, aNumero(valor) + sentido * saltoDePeso(u))
    return n === 0 ? '' : conComa(n)
}

/** Con el campo vacio arranca del tope planeado: "6-10" -> 10. */
export const pasoReps = (valor, planeadas, sentido) => {
    const actual = parseInt(valor)
    if (Number.isFinite(actual)) return String(Math.max(0, actual + sentido))
    const ns = String(planeadas ?? '').match(/\d+/g)
    return ns ? String(Math.max(...ns.map(Number))) : '10'
}
