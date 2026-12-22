import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/auth'
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { FilePicker } from '../../component/FilePicker'
import { notaVisible } from '../../services/peso'
import { validarFotos, mensajeDeError } from '../../services/goalPhotos'

export const EditGoal = () => {
    const { id } = useParams()
    const { user, getToken } = useAuth()
    const navigate = useNavigate()

    const [weight, setWeight] = useState("")
    const [objective, setObjective] = useState("")
    const [images, setImages] = useState([])
    const [imagePreviews, setImagePreviews] = useState([])
    const [existingImages, setExistingImages] = useState([])
    const [imagesToDelete, setImagesToDelete] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const { t } = useLang()

    // Cargar la meta
    const fetchGoal = async () => {
        if (!user || !id) return
        try {
            const token = await getToken()
            if (!token) return

            const res = await fetch(`${BASE_URL}/goals/getGoal/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (!res.ok) throw new Error("Error fetching goal")
            const data = await res.json()
            setWeight(data.weight)
            // Una meta vieja ("75") ya quedo guardada como meta: no se repite como nota.
            setObjective(notaVisible(data.objective))
            setExistingImages(data.images || [])
        } catch (error) {
            console.error("Error loading goal:", error)
        }
    }

    useEffect(() => {
        fetchGoal()
    }, [id, user])

    useEffect(() => {
        return () => {
            imagePreviews.forEach(preview => URL.revokeObjectURL(preview.url))
        }
    }, [imagePreviews])

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files)
        e.target.value = ''
        // El limite de 5 es por envio: cuenta solo las fotos nuevas.
        const problema = validarFotos([...images, ...files])
        if (problema) { setError(mensajeDeError(problema, t)); return }
        setError('')
        setImages(prev => [...prev, ...files])
        const previews = files.map(file => ({ file, url: URL.createObjectURL(file), id: Date.now() + Math.random() }))
        setImagePreviews(prev => [...prev, ...previews])
    }

    const removeExistingImage = (index) => {
        const image = existingImages[index]
        setImagesToDelete(prev => [...prev, image.id])
        setExistingImages(prev => prev.filter((_, i) => i !== index))
    }

    const removeNewImage = (index) => {
        const image = imagePreviews[index]
        URL.revokeObjectURL(image.url)
        setImagePreviews(prev => prev.filter((_, i) => i !== index))
        setImages(prev => prev.filter((_, i) => i !== index))
    }

    // Drag & drop 
    const handleDragStart = (e, index) => e.dataTransfer.setData("text/plain", index.toString())
    const handleDragOver = (e) => e.preventDefault()
    const handleDrop = (e, dropIndex) => {
        e.preventDefault()
        const dragIndex = parseInt(e.dataTransfer.getData("text/plain"))
        const newPreviews = [...imagePreviews]
        const newFiles = [...images]
        const draggedPreview = newPreviews[dragIndex]
        const draggedFile = newFiles[dragIndex]
        newPreviews.splice(dragIndex, 1)
        newPreviews.splice(dropIndex, 0, draggedPreview)
        newFiles.splice(dragIndex, 1)
        newFiles.splice(dropIndex, 0, draggedFile)
        setImagePreviews(newPreviews)
        setImages(newFiles)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        // Se valida ANTES de prender el loading: antes estos return dejaban
        // el boton trabado en "Guardando..." para siempre.
        if (!user || !id) return
        const token = await getToken()
        if (!token) return

        setError('')
        setLoading(true)
        try {

            const formData = new FormData()
            formData.append("weight", weight)
            formData.append("objective", objective)
            if (imagesToDelete.length > 0) formData.append("imagesToDelete", JSON.stringify(imagesToDelete))
            images.forEach(img => formData.append("images", img))

            const res = await fetch(`${BASE_URL}/goals/updateGoal/${id}`, {
                method: "PUT",
                headers: { Authorization: `Bearer ${token}` },
                body: formData
            })

            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(mensajeDeError(data.code, t))
                return
            }
            navigate("/goal")
        } catch (err) {
            console.error("Error updating goal:", err)
            setError(t('goal.errNetwork'))
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className='px-6 py-8'>
            <form onSubmit={handleSubmit} className='max-w-4xl mx-auto p-6 bg-raised rounded-lg shadow-lg'>
                {/* Antes los errores solo iban a la consola: si el back
                    rechazaba, el boton se apagaba y no pasaba nada. */}
                {error && (
                    <div role="alert" className='mb-4 p-3 rounded-lg bg-danger-soft border border-danger text-danger text-sm'>
                        {error}
                    </div>
                )}

                <h1 className='text-center text-2xl font-display mb-6'>{t('goal.editTitle')}</h1>
                {/* Weight */}
                <div className="mb-4">
                    <label className="block font-semibold mb-2 text-ink">{t('goal.weight')}</label>
                    {/* Solo el numero: con eso se arma el grafico y el "te faltan". */}
                    <div className='relative'>
                        <input type="text" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)}
                            pattern="\d{2,3}([.,]\d{1,2})?" title={t('goal.errWeight')}
                            className='w-full pl-3 pr-10 py-2.5 rounded-lg bg-sunken border border-line text-ink tabular-nums placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition'
                            placeholder='78,5' required
                        />
                        <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-faint pointer-events-none'>kg</span>
                    </div>
                </div>
                {/* Objective */}
                <div className="mb-4">
                    <label className="block font-semibold mb-2 text-ink">
                        {t('goal.note')} <span className='font-normal text-ink-faint'>{t('goal.optional')}</span>
                    </label>
                    <input type="text" value={objective} onChange={(e) => setObjective(e.target.value)} maxLength={300}
                        className='w-full px-3 py-2.5 rounded-lg bg-sunken border border-line text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent transition'
                        placeholder={t('goal.notePlaceholder')}
                    />
                </div>
                {/* Existing images */}
                <div className="mb-4">
                    <label className="block font-semibold mb-2 text-ink">{t('goal.existingImages')}</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                        {existingImages.map((img, idx) => (
                            <div key={img.id} className="relative">
                                <img src={img.url} alt={`Goal ${idx}`} className="w-36 h-36 object-cover rounded-lg" />
                                <button type="button" onClick={() => removeExistingImage(idx)}
                                    className="absolute top-1 right-1 bg-red-600 text-white hover:bg-red-700 rounded-full w-6 h-6 flex items-center justify-center text-sm">
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
                {/* New image previews */}
                <div className="mb-4">
                    <label className="block font-semibold mb-2 text-ink">{t('goal.newImages')}</label>
                    <div className="flex flex-wrap gap-2 mb-2">
                        {imagePreviews.map((preview, idx) => (
                            <div key={preview.id} className="relative" draggable onDragStart={(e) => handleDragStart(e, idx)} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, idx)}>
                                <img src={preview.url} alt={`New ${idx}`} className="w-36 h-36 object-cover rounded-lg" />
                                <button type="button" onClick={() => removeNewImage(idx)}
                                    className="absolute top-1 right-1 bg-red-600 text-white hover:bg-red-700 rounded-full w-6 h-6 flex items-center justify-center text-sm">
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                    <FilePicker onChange={handleFileChange} cantidad={imagePreviews.length} />
                </div>
                {/* Save button */}
                <div className="mt-6 text-right">
                    <button type='submit' className='w-full mt-2 px-4 py-2.5 rounded-lg font-semibold bg-accent text-on-accent hover:bg-accent-hover transition disabled:opacity-60 disabled:cursor-not-allowed' disabled={loading}>
                        {loading ? t('goal.updating') : t('goal.save')}
                    </button>
                </div>
            </form>
        </div>
    )
}
