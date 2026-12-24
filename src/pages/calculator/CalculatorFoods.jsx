import React, { useEffect, useRef, useState } from 'react'
import { useLang } from '../../context/language'
import { PortadaNutricion } from '../../component/PortadaNutricion'
import { analizarAlimento, validarAlimento } from '../../services/foods'

const CAMPOS = [
  { id: 'portion', etiqueta: 'food.portion' },
  { id: 'calories', etiqueta: 'food.energy' },
  { id: 'protein', etiqueta: 'food.protein' },
  { id: 'sugar', etiqueta: 'food.sugar', opcional: true },
]

const ERRORES = { required: 'calc.errRequired', positive: 'food.errPositive', low: 'food.errLow' }

const TONOS = {
  good: 'bg-success-soft text-success',
  warn: 'bg-warning-soft text-warning',
  bad: 'bg-danger-soft text-danger',
  neutral: 'bg-sunken text-ink-muted',
}

export const CalculatorFoods = () => {
  const { t, lang } = useLang()
  const [datos, setDatos] = useState({ portion: '', calories: '', protein: '', sugar: '' })
  const [errores, setErrores] = useState({})
  const [filas, setFilas] = useState(null)
  const resultado = useRef(null)

  useEffect(() => {
    if (filas) resultado.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [filas])

  const cambiar = (e) => {
    const { name, value } = e.target
    setDatos(d => ({ ...d, [name]: value }))
    setErrores(prev => ({ ...prev, [name]: undefined }))
  }

  const calcular = (e) => {
    e.preventDefault()
    const encontrados = validarAlimento(datos)
    setErrores(encontrados)
    setFilas(Object.keys(encontrados).length ? null : analizarAlimento(datos))
  }

  return (
    <div className='max-w-xl mx-auto px-4 sm:px-6 py-5 sm:py-8'>
      <PortadaNutricion img='/nutricion-alimentos.webp' titulo={t('food.title')} texto={t('food.subtitle')} />

      <form noValidate onSubmit={calcular}>
        <div className='grid grid-cols-2 gap-x-3 gap-y-4 items-start'>
          {CAMPOS.map(({ id, etiqueta, opcional }) => (
            <div key={id}>
              <label htmlFor={id} className='block text-sm font-semibold mb-1.5'>
                {t(etiqueta)}
                {opcional && <span className='font-normal text-ink-muted'> · {t('food.optional')}</span>}
              </label>
              <input id={id} name={id} type='text' inputMode='decimal' autoComplete='off'
                value={datos[id]} onChange={cambiar}
                aria-invalid={Boolean(errores[id])} aria-describedby={errores[id] ? `${id}-error` : undefined}
                className={`campo campo-lg w-full ${errores[id] ? 'border-danger' : ''}`} />
              {errores[id] && <p id={`${id}-error`} className='text-xs text-danger mt-1.5'>{t(ERRORES[errores[id]])}</p>}
            </div>
          ))}
        </div>
        <button type='submit' className='btn btn-primary btn-lg w-full mt-6'>{t('food.check')}</button>
      </form>

      <div ref={resultado} role='status' className='scroll-mb-24'>
        {filas && (
          <dl className='mt-6 rounded-2xl border border-line bg-raised divide-y divide-line'>
            {filas.map(f => (
              <div key={f.id} className='flex items-center justify-between gap-3 px-4 py-3.5'>
                <div className='min-w-0'>
                  <dt className='text-sm text-ink-muted'>{t(`food.${f.id}`)}</dt>
                  <dd className='font-display text-2xl tabular-nums'>{lang === 'es' ? f.valor.replace('.', ',') : f.valor}</dd>
                </div>
                <span className={`text-sm font-medium px-3 py-1 rounded-full text-center ${TONOS[f.tono]}`}>
                  {t(`food.${f.nota}`)}
                </span>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  )
}
