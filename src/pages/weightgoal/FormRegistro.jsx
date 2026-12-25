import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Info, X } from 'lucide-react'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { FilePicker } from '../../component/FilePicker'
import { validarFotos, mensajeDeError } from '../../services/goalPhotos'
import { notaVisible, pesoEditable, pesoNumero } from '../../services/peso'
import { CampoPeso } from './CampoPeso'

const Foto = ({ src, onQuitar, ...resto }) => {
    const { t } = useLang()
    return (
        <li className="relative w-28 aspect-[3/4] rounded-xl overflow-hidden bg-sunken" {...resto}>
            <img src={src} alt="" className="w-full h-full object-cover" />
            <button type="button" onClick={onQuitar} aria-label={t('goal.removePhoto')}
                className="absolute top-1.5 right-1.5 w-8 h-8 grid place-items-center rounded-full bg-black/60 text-white hover:bg-danger transition">
                <X size={16} />
            </button>
        </li>
    )
}

/* Un registro con todo: peso, nota y fotos. Sirve para crear y, con `registro`, para editar. */
export const FormRegistro = ({ registro = null, pesoInicial = '' }) => {
    const { authFetch } = useAuth()
    const { t, lang } = useLang()
    const navigate = useNavigate()

    const [peso, setPeso] = useState(registro ? pesoEditable(registro.weightKg ?? pesoNumero(registro.weight), lang) : pesoInicial)
    const [nota, setNota] = useState(notaVisible(registro?.objective))
    const [guardadas, setGuardadas] = useState(registro?.images || [])
    const [quitadas, setQuitadas] = useState([])
    const [nuevas, setNuevas] = useState([])   // [{ id, file, url }]
    const [guardando, setGuardando] = useState(false)
    const [error, setError] = useState('')

    // Las vistas previas se liberan al salir. Antes se liberaban con cada foto
    // que agregabas, y las anteriores podian quedar rotas.
    const previas = useRef([])
    useEffect(() => () => previas.current.forEach(url => URL.revokeObjectURL(url)), [])

    const elegir = (e) => {
        const files = Array.from(e.target.files)
        // Se limpia para poder volver a elegir el mismo archivo.
        e.target.value = ''
        // El limite es por envio: cuenta solo las fotos nuevas.
        const problema = validarFotos([...nuevas.map(n => n.file), ...files])
        if (problema) { setError(mensajeDeError(problema, t)); return }
        setError('')
        const agregadas = files.map(file => ({ id: `${Date.now()}-${Math.random()}`, file, url: URL.createObjectURL(file) }))
        previas.current.push(...agregadas.map(a => a.url))
        setNuevas(prev => [...prev, ...agregadas])
    }

    // Arrastrar una foto nueva sobre otra la pone en su lugar (en computadora).
    const soltar = (e, destino) => {
        e.preventDefault()
        const desde = nuevas.findIndex(n => n.id === e.dataTransfer.getData('text/plain'))
        if (desde < 0) return
        const lista = [...nuevas]
        lista.splice(destino, 0, ...lista.splice(desde, 1))
        setNuevas(lista)
    }

    const guardar = async (e) => {
        e.preventDefault()
        setError('')
        setGuardando(true)
        const datos = new FormData()
        datos.append('weight', peso.trim())
        datos.append('objective', nota)
        if (quitadas.length) datos.append('imagesToDelete', JSON.stringify(quitadas))
        nuevas.forEach(n => datos.append('images', n.file))
        try {
            const r = await authFetch(`${BASE_URL}/goals/${registro ? `updateGoal/${registro.id}` : 'createGoal'}`,
                { method: registro ? 'PUT' : 'POST', body: datos })
            const res = await r.json().catch(() => ({}))
            if (!r.ok) { setError(mensajeDeError(res.code, t)); return }
            // replace: "atras" no vuelve a un formulario ya guardado.
            navigate('/goal', { replace: true })
        } catch (err) {
            console.error('Error guardando el registro:', err)
            setError(t('goal.errNetwork'))
        } finally {
            setGuardando(false)
        }
    }

    return (
        <form onSubmit={guardar} className="space-y-6">
            <div>
                <label htmlFor="registro-peso" className="block font-semibold mb-2">{t('goal.weight')}</label>
                <CampoPeso id="registro-peso" valor={peso} onChange={setPeso} required />
            </div>
            <div>
                <label htmlFor="registro-nota" className="block font-semibold mb-2">
                    {t('goal.note')} <span className="font-normal text-ink-faint">{t('goal.optional')}</span>
                </label>
                <input id="registro-nota" type="text" value={nota} onChange={(e) => setNota(e.target.value)} maxLength={300}
                    className="campo w-full" placeholder={t('goal.notePlaceholder')} />
            </div>
            <div>
                <h2 className="font-semibold mb-2">
                    {t('goal.photos')} <span className="font-normal text-ink-faint">{t('goal.optional')}</span>
                </h2>
                {guardadas.length + nuevas.length > 0 && (
                    <ul className="flex flex-wrap gap-3 mb-3">
                        {guardadas.map(img => (
                            <Foto key={img.id} src={img.url} onQuitar={() => {
                                setQuitadas(prev => [...prev, img.id])
                                setGuardadas(prev => prev.filter(x => x.id !== img.id))
                            }} />
                        ))}
                        {nuevas.map((n, i) => (
                            <Foto key={n.id} src={n.url} onQuitar={() => setNuevas(prev => prev.filter(x => x.id !== n.id))}
                                draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', n.id)}
                                onDragOver={(e) => e.preventDefault()} onDrop={(e) => soltar(e, i)} />
                        ))}
                    </ul>
                )}
                <FilePicker onChange={elegir} cantidad={nuevas.length} />
                <p className="flex items-start gap-2 mt-3 text-sm text-ink-muted">
                    <Info size={16} className="shrink-0 mt-0.5 text-ink-faint" /> {t('goal.photoNote')}
                </p>
            </div>
            {error && <p role="alert" className="p-3 rounded-xl bg-danger-soft border border-danger text-danger text-sm">{error}</p>}
            <div className="flex gap-3">
                <button type="button" onClick={() => navigate('/goal')} disabled={guardando} className="btn btn-secondary">{t('goal.cancel')}</button>
                <button type="submit" disabled={guardando} className="btn btn-primary flex-1">
                    <Check size={18} /> {t(guardando ? 'goal.updating' : 'goal.save')}
                </button>
            </div>
        </form>
    )
}
