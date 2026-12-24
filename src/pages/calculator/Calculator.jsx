import React, { useEffect, useRef, useState } from 'react'
import { Info } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { PortadaNutricion } from '../../component/PortadaNutricion'
import { calcularCalorias, validar, LIMITES } from '../../services/calories'
import { conComa } from '../../services/peso'

const SEXOS = ['male', 'female']
const ACTIVIDADES = ['sedentary', 'light', 'moderate', 'intense', 'veryIntense']

export const Calculator = () => {
    const { t } = useLang()
    const { perfil } = useAuth()

    // El peso ya esta anotado en la pantalla Peso: no hace falta pedirlo de nuevo.
    const [datos, setDatos] = useState(() => ({
        gender: '', age: '', height: '', activity: '',
        weight: perfil?.currentWeight ? conComa(perfil.currentWeight) : '',
    }))
    const [errores, setErrores] = useState({})
    const [result, setResult] = useState(null)
    const resultado = useRef(null)

    useEffect(() => {
        if (result) resultado.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }, [result])

    const poner = (campo, valor) => {
        setDatos(d => ({ ...d, [campo]: valor }))
        setErrores(prev => ({ ...prev, [campo]: undefined }))
    }

    const calcular = (e) => {
        e.preventDefault()
        const encontrados = validar(datos)
        setErrores(encontrados)
        setResult(Object.keys(encontrados).length ? null : calcularCalorias(datos))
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
        <div className="max-w-xl mx-auto px-4 sm:px-6 py-5 sm:py-8">
            <PortadaNutricion img="/nutricion-calorias.webp" titulo={t('calc.title')} texto={t('nav.calculatorDesc')} />

            <form noValidate onSubmit={calcular} className="space-y-4">
                <div role="radiogroup" aria-labelledby="sexo" aria-describedby={errores.gender ? 'gender-error' : undefined}>
                    <span id="sexo" className="block text-sm font-semibold mb-1.5">{t('calc.gender')}</span>
                    <div className="grid grid-cols-2 gap-3">
                        {SEXOS.map(s => (
                            <label key={s} className={`campo campo-lg flex items-center justify-center font-semibold cursor-pointer
                                has-focus-visible:outline-2 has-focus-visible:outline-accent has-focus-visible:outline-offset-2
                                ${datos.gender === s ? 'bg-accent-soft border-accent text-accent' : errores.gender ? 'border-danger' : ''}`}>
                                <input type="radio" name="gender" value={s} checked={datos.gender === s}
                                    onChange={() => poner('gender', s)} className="sr-only" />
                                {t(`calc.${s}`)}
                            </label>
                        ))}
                    </div>
                    {errorDe('gender')}
                </div>

                <div className="grid grid-cols-3 gap-3 items-start">
                    {['age', 'weight', 'height'].map(campo => (
                        <div key={campo}>
                            <label htmlFor={campo} className="block text-sm font-semibold mb-1.5">{t(`calc.${campo}`)}</label>
                            <input type="text" inputMode="decimal" autoComplete="off" {...atributos(campo)} />
                            {errorDe(campo)}
                        </div>
                    ))}
                </div>

                <div>
                    <label htmlFor="activity" className="block text-sm font-semibold mb-1.5">{t('calc.activity')}</label>
                    <select {...atributos('activity')}>
                        <option value="">{t('calc.select')}</option>
                        {ACTIVIDADES.map(a => <option key={a} value={a}>{t(`calc.${a}`)}</option>)}
                    </select>
                    {errorDe('activity')}
                </div>

                <button type="submit" className="btn btn-primary btn-lg w-full mt-2">{t('calc.calculate')}</button>
            </form>

            <div ref={resultado} role="status" className="scroll-mb-24">
                {result && (
                    <div className="mt-6">
                        <div className="rounded-2xl bg-accent text-on-accent p-5 text-center">
                            <p className="font-semibold">{t('calc.maintenance')}</p>
                            <p className="font-display text-5xl tabular-nums mt-1">{result.maintenance.toFixed(0)}</p>
                            <p className="mt-1">kcal · {t('calc.keepWeight')}</p>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-3">
                            {[
                                { id: 'deficit', valor: result.deficit, para: 'calc.toLoseFat' },
                                { id: 'surplus', valor: result.plus, para: 'calc.toGainMuscle' },
                            ].map(r => (
                                <div key={r.id} className="rounded-2xl bg-raised border border-line p-4 text-center">
                                    <p className="text-sm font-semibold text-ink-muted">{t(`calc.${r.id}`)}</p>
                                    <p className="font-display text-3xl tabular-nums mt-1">{r.valor.toFixed(0)}</p>
                                    <p className="text-sm text-ink-muted mt-1">kcal · {t(r.para)}</p>
                                </div>
                            ))}
                        </div>
                        {result.deficitAjustado && (
                            <p className="flex items-start gap-2 mt-3 p-3 rounded-xl bg-sunken text-sm text-ink-muted">
                                <Info size={16} className="shrink-0 mt-0.5" />
                                <span>{t('calc.deficitFloor')}</span>
                            </p>
                        )}
                        <p className="text-xs text-ink-muted text-center mt-3">{t('calc.formula')}</p>
                    </div>
                )}
            </div>
        </div>
    )
}
