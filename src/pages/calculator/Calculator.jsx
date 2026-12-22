import React, { useState } from 'react'
import { Info } from 'lucide-react'
import { useLang } from '../../context/language'
import { calcularCalorias, validar, LIMITES } from '../../services/calories'

export const Calculator = () => {

    const [loading, setLoading] = useState(false)
    const { t } = useLang()
    const [gender, setGender] = useState("")
    const [age, setAge] = useState("")
    const [weight, setWeight] = useState("")
    const [height, setHeight] = useState("")
    const [activity, setActivity] = useState("")

    const [result, setResult] = useState(null)
    const [errores, setErrores] = useState({})

    /*
      Antes no habia <form>: el boton tenia type="submit" pero sin formulario
      los `required` nunca se validaban, y tocar "Calcular" con campos vacios
      mostraba NaN en pantalla.
    */
    const handleCalculate = (e) => {
        e.preventDefault()
        const datos = { gender, age, weight, height, activity }
        const encontrados = validar(datos)
        setErrores(encontrados)
        if (Object.keys(encontrados).length > 0) {
            setResult(null)
            return
        }

        setLoading(true)
        setResult(calcularCalorias(datos))
        setTimeout(() => setLoading(false), 800)
    }

    // Mensaje de error de un campo, o null.
    const mensaje = (campo) => {
        const codigo = errores[campo]
        if (!codigo) return null
        if (codigo === 'range') {
            const { min, max } = LIMITES[campo]
            return t('calc.errRange').replace('{min}', min).replace('{max}', max)
        }
        return t('calc.errRequired')
    }

    // Clases del input segun si tiene error.
    const claseCampo = (campo) =>
        `w-full px-3 py-2.5 rounded-lg bg-sunken border text-ink placeholder:text-ink-faint
         focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition
         ${errores[campo] ? 'border-danger' : 'border-line'}`

    // Limpia el error de un campo apenas el usuario lo corrige.
    const actualizar = (setter, campo) => (e) => {
        setter(e.target.value)
        if (errores[campo]) setErrores(prev => { const n = { ...prev }; delete n[campo]; return n })
    }

    // Funcion y no componente: un componente definido dentro del render se
    // vuelve a montar en cada tecla.
    const errorDe = (campo) => {
        const m = mensaje(campo)
        return m ? <p id={`${campo}-error`} className='text-xs text-danger mt-1.5'>{m}</p> : null
    }

    return (
        <div className='px-6 py-8'>
            <div>
                <h1 className='text-center text-2xl sm:text-3xl mb-6 font-display'>{t('calc.title')}</h1>
                <form noValidate onSubmit={handleCalculate}
                    className='max-w-xl mx-auto p-6 bg-raised border border-line rounded-lg shadow-lg'>
                    <div className='mb-6'>

                        {/* Gender */}
                        <label className='block font-semibold mb-2 text-ink'>{t('calc.gender')}</label>

                        <select name="gender" id="gender" value={gender} onChange={actualizar(setGender, 'gender')}
                            aria-invalid={Boolean(errores.gender)} aria-describedby={errores.gender ? 'gender-error' : undefined}
                            className={claseCampo('gender')}>
                            <option value="">{t('calc.select')}</option>
                            <option value="male">{t('calc.male')}</option>
                            <option value="female">{t('calc.female')}</option>
                        </select>
                        {errorDe('gender')}

                        {/* Age */}
                        <label className='block font-semibold mb-2 mt-4 text-ink'>{t('calc.age')}</label>
                        <input type="text" inputMode="decimal" name='age' value={age} onChange={actualizar(setAge, 'age')}
                            aria-invalid={Boolean(errores.age)} aria-describedby={errores.age ? 'age-error' : undefined}
                            className={claseCampo('age')} />
                        {errorDe('age')}

                        {/* Weight */}
                        <label className='block font-semibold mb-2 mt-4 text-ink'>{t('calc.weight')}</label>
                        <input type="text" inputMode="decimal" name='weight' value={weight} onChange={actualizar(setWeight, 'weight')}
                            aria-invalid={Boolean(errores.weight)} aria-describedby={errores.weight ? 'weight-error' : undefined}
                            className={claseCampo('weight')} />
                        {errorDe('weight')}

                        {/* Height */}
                        <label className='block font-semibold mb-2 mt-4 text-ink'>{t('calc.height')}</label>
                        <input type="text" inputMode="decimal" name='height' value={height} onChange={actualizar(setHeight, 'height')}
                            aria-invalid={Boolean(errores.height)} aria-describedby={errores.height ? 'height-error' : undefined}
                            className={claseCampo('height')} />
                        {errorDe('height')}

                        <label className='block font-semibold mb-2 mt-4 text-ink'>{t('calc.activity')}</label>
                        <select name="activity" id="activity" value={activity} onChange={actualizar(setActivity, 'activity')}
                            aria-invalid={Boolean(errores.activity)} aria-describedby={errores.activity ? 'activity-error' : undefined}
                            className={claseCampo('activity')}>
                            <option value="">{t('calc.select')}</option>
                            <option value="sedentary">{t('calc.sedentary')}</option>
                            <option value="light">{t('calc.light')}</option>
                            <option value="moderate">{t('calc.moderate')}</option>
                            <option value="intense">{t('calc.intense')}</option>
                            <option value="veryIntense">{t('calc.veryIntense')}</option>
                        </select>
                        {errorDe('activity')}

                    </div>

                    {/* Save button */}
                    <button type='submit'
                        className='w-full mt-6 px-4 py-2.5 rounded-lg font-semibold
                            bg-accent text-on-accent hover:bg-accent-hover transition
                            disabled:opacity-60 disabled:cursor-not-allowed'
                        disabled={loading}>
                        {loading ? t('calc.calculating') : t('calc.calculate')}
                    </button>

                </form>

                {/* Resultados: el numero es el producto de la pantalla, no una linea de texto */}
                {result && (
                    <div className='max-w-xl mx-auto mt-6'>
                        <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                            {[
                                { label: t('calc.maintenance'), value: result.maintenance, hint: t('calc.keepWeight'), primary: true },
                                { label: t('calc.deficit'), value: result.deficit, hint: t('calc.toLoseFat') },
                                { label: t('calc.surplus'), value: result.plus, hint: t('calc.toGainMuscle') },
                            ].map((r) => (
                                <div key={r.label}
                                    className={`rounded-xl p-4 border text-center
                                        ${r.primary
                                            ? 'bg-accent-soft border-accent'
                                            : 'bg-raised border-line'}`}>
                                    <div className='text-xs font-semibold uppercase tracking-wider text-ink-faint'>
                                        {r.label}
                                    </div>
                                    <div className={`text-3xl font-display mt-1.5
                                        ${r.primary ? 'text-accent' : 'text-ink'}`}>
                                        {r.value.toFixed(0)}
                                    </div>
                                    <div className='text-xs text-ink-muted mt-1'>kcal · {r.hint}</div>
                                </div>
                            ))}
                        </div>
                        {result.deficitAjustado && (
                            <p className='flex items-start gap-2 mt-3 p-3 rounded-lg bg-sunken border border-line text-xs text-ink-muted'>
                                <Info size={15} className='shrink-0 mt-px text-ink-muted' />
                                <span>{t('calc.deficitFloor')}</span>
                            </p>
                        )}
                        <p className='text-xs text-ink-faint text-center mt-3'>
                            {t('calc.formula')}
                        </p>
                    </div>
                )}

                {/* Modal loading */}
                {loading && (
                    <div className='fixed inset-0 flex items-center justify-center bg-black/50 z-50'>
                        <div className='bg-raised border border-line p-8 rounded-2xl shadow-xl text-center min-w-[16rem]'>
                            <p className='text-xl font-bold mb-4 text-ink'>{t('calc.calculating')}</p>
                            <div className="progress-track" />
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
