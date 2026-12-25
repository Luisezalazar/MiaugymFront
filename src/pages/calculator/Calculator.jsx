import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Pencil, UtensilsCrossed } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { PortadaNutricion } from '../../component/PortadaNutricion'
import { FACTORES_ACTIVIDAD, validar, LIMITES } from '../../services/calories'
import { pesoTexto } from '../../services/peso'
import { miles } from '../nutrition/formato'
import { TarjetaNumeros } from '../nutrition/Numeros'
import { SelectorPlan } from '../nutrition/SelectorPlan'
import { useNutricion } from '../nutrition/useNutricion'

const SEXOS = ['male', 'female']

/* Los datos que hacen falta. Quedan guardados: la proxima vez se ve directo el resultado. */
const Formulario = ({ inicial, pesoAnotado, onGuardar, onCancelar }) => {
    const { t, lang } = useLang()
    const [datos, setDatos] = useState(inicial)
    const [errores, setErrores] = useState({})

    const poner = (campo, valor) => {
        setDatos(d => ({ ...d, [campo]: valor }))
        setErrores(prev => ({ ...prev, [campo]: undefined }))
    }

    const calcular = (e) => {
        e.preventDefault()
        const encontrados = validar(datos)
        setErrores(encontrados)
        if (Object.keys(encontrados).length === 0) onGuardar(datos)
        else document.getElementById(Object.keys(encontrados).includes('gender') ? 'gender-male' : Object.keys(encontrados)[0])?.focus()
    }

    // Funciones y no componentes: definidos dentro del render se volverian a
    // montar en cada tecla.
    const errorDe = (campo) => errores[campo] && (
        <p id={`${campo}-error`} className="text-xs text-danger mt-1.5">
            {errores[campo] === 'range' ? t('calc.errRange', LIMITES[campo]) : t('calc.errRequired')}
        </p>
    )
    const atributos = (campo) => ({
        id: campo, name: campo, value: datos[campo],
        onChange: (e) => poner(campo, e.target.value),
        'aria-invalid': Boolean(errores[campo]),
        'aria-describedby': errores[campo] ? `${campo}-error` : undefined,
        className: `campo campo-lg w-full ${errores[campo] ? 'border-danger' : ''}`,
    })

    return (
        <form noValidate onSubmit={calcular} className="space-y-4">
            <div role="radiogroup" aria-labelledby="sexo" aria-describedby={errores.gender ? 'gender-error' : undefined}>
                <span id="sexo" className="block text-sm font-semibold mb-1.5">{t('calc.gender')}</span>
                <div className="grid grid-cols-2 gap-3">
                    {SEXOS.map(s => (
                        <label key={s} className={`campo campo-lg flex items-center justify-center font-semibold cursor-pointer
                            has-focus-visible:outline-2 has-focus-visible:outline-accent has-focus-visible:outline-offset-2
                            ${datos.gender === s ? 'bg-accent-soft border-accent text-accent' : errores.gender ? 'border-danger' : ''}`}>
                            <input id={`gender-${s}`} type="radio" name="gender" value={s} checked={datos.gender === s}
                                onChange={() => poner('gender', s)} className="sr-only" />
                            {t(`calc.${s}`)}
                        </label>
                    ))}
                </div>
                {errorDe('gender')}
            </div>

            <div className={`grid gap-3 items-start ${pesoAnotado ? 'grid-cols-2' : 'grid-cols-3'}`}>
                {['age', ...(pesoAnotado ? [] : ['weight']), 'height'].map(campo => (
                    <div key={campo}>
                        <label htmlFor={campo} className="block text-sm font-semibold mb-1.5">{t(`calc.${campo}`)}</label>
                        <input type="text" inputMode="decimal" autoComplete="off" {...atributos(campo)} />
                        {errorDe(campo)}
                    </div>
                ))}
            </div>

            {/* El peso sale de la pantalla Peso: es uno solo y siempre el ultimo */}
            {pesoAnotado && (
                <div>
                    <p className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-sunken">
                        <span>{t('calc.lastWeight', { n: pesoTexto(pesoAnotado, lang) })}</span>
                        <Link to="/goal" className="text-sm font-semibold text-accent hover:underline underline-offset-4">{t('calc.updateWeight')}</Link>
                    </p>
                    {errorDe('weight')}
                </div>
            )}

            <div>
                <label htmlFor="activity" className="block text-sm font-semibold mb-1.5">{t('calc.activity')}</label>
                <select {...atributos('activity')}>
                    <option value="">{t('calc.select')}</option>
                    {Object.keys(FACTORES_ACTIVIDAD).map(a => <option key={a} value={a}>{t(`calc.${a}`)}</option>)}
                </select>
                {errorDe('activity')}
            </div>

            <button type="submit" className="btn btn-primary btn-lg w-full mt-2">{t('calc.calculate')}</button>
            {onCancelar && <button type="button" onClick={onCancelar} className="btn btn-secondary w-full">{t('calc.cancel')}</button>}
            <p className="text-sm text-ink-muted text-center">{t('calc.saved')}</p>
        </form>
    )
}

export const Calculator = () => {
    const { t, lang } = useLang()
    const { perfil } = useAuth()
    const { datos, objetivo, plan, guardar } = useNutricion()
    const [editando, setEditando] = useState(false)

    const alGuardar = ({ gender, age, height, activity, weight }) => {
        guardar({ gender, age, height, activity, weight })
        setEditando(false)
        window.scrollTo(0, 0)
    }

    if (!plan || editando) {
        return (
            <div className="max-w-xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
                <PortadaNutricion img="/nutricion-calorias.webp" titulo={t('calc.title')} texto={t('nav.calculatorDesc')} />
                <Formulario inicial={datos} pesoAnotado={perfil?.currentWeight} onGuardar={alGuardar}
                    onCancelar={plan ? () => setEditando(false) : null} />
            </div>
        )
    }

    // La cuenta a la vista: reposo + movimiento = mantenimiento, y de ahi el plan.
    const n = (x) => miles(x, lang)
    const ajuste = plan.kcal - plan.mantenimiento
    const cuenta = [
        ['calc.basal', 'calc.basalHint', n(plan.basal)],
        ['calc.movement', `calc.${datos.activity}`, `+${n(plan.mantenimiento - plan.basal)}`],
        ['calc.maintenance', 'calc.keepWeight', n(plan.mantenimiento)],
        ...(ajuste ? [[`calc.adjust.${objetivo}`, null, `${ajuste > 0 ? '+' : '−'}${n(Math.abs(ajuste))}`]] : []),
    ]

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h1 className="font-display text-3xl sm:text-4xl leading-tight">{t('calc.yours')}</h1>
                <button type="button" onClick={() => { setEditando(true); window.scrollTo(0, 0) }} className="btn btn-secondary btn-sm"><Pencil size={16} /> {t('calc.change')}</button>
            </div>
            <SelectorPlan valor={objetivo} onElegir={id => guardar({ objetivo: id })} />

            <div className="grid lg:grid-cols-5 gap-4 lg:gap-6 mt-4">
                <div className="lg:col-span-3 min-w-0" role="status">
                    <TarjetaNumeros plan={plan}>
                        <Link to="/food" className="btn btn-primary w-full mt-5"><UtensilsCrossed size={17} /> {t('nutri.seeMeals')}</Link>
                    </TarjetaNumeros>
                </div>
                <section className="lg:col-span-2 min-w-0 self-start rounded-2xl bg-raised border border-line p-4 sm:p-5">
                    <h2 className="font-display text-xl mb-3">{t('calc.how')}</h2>
                    <dl className="divide-y divide-line">
                        {cuenta.map(([clave, detalle, valor]) => (
                            <div key={clave} className="flex items-start justify-between gap-4 py-2.5">
                                <dt className="min-w-0"><span className="block font-medium">{t(clave)}</span>
                                    {detalle && <span className="block text-sm text-ink-muted">{t(detalle)}</span>}</dt>
                                <dd className="shrink-0 font-display text-lg tabular-nums">{valor}</dd>
                            </div>
                        ))}
                        <div className="flex items-start justify-between gap-4 pt-2.5">
                            <dt className="font-semibold">{t(`nutri.${plan.objetivo}`)}</dt>
                            <dd className="shrink-0 font-display text-2xl tabular-nums text-accent">{n(plan.kcal)}</dd>
                        </div>
                    </dl>
                    <p className="text-sm text-ink-muted mt-4">{t('calc.formula')}</p>
                    <Link to="/nutrition/learn/calorias" className="inline-flex items-center gap-1.5 mt-2 py-1 text-sm font-semibold text-accent hover:underline underline-offset-4">
                        {t('calc.learn')} <ArrowRight size={15} />
                    </Link>
                </section>
            </div>
        </div>
    )
}
