import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/auth'
import { X } from "lucide-react"
import { ArrowRight, Check, Edit, Images, Pencil, Plus, Scale, Target, Trash2 } from "lucide-react"
import { useLang } from '../../context/language'
import { BASE_URL } from '../../services/apiConfig'
import { ProgressChart } from '../../component/ProgressChart'
import { pesoNumero, conComa, notaVisible } from '../../services/peso'

export const WeightGoal = () => {
  const [goal, setGoal] = useState([])
  const { user, getToken } = useAuth()
  const { t, lang } = useLang()
  const [loading, setLoading] = useState(false)

  // Modal single image
  const [selectedImages, setSelectedImages] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isOpen, setIsOpen] = useState(false)

  // Comparison modal
  const [selectedCompareImages, setSelectedCompareImages] = useState([])

  // Mobile touch state
  const [touchStartX, setTouchStartX] = useState(null)
  const [touchEndX, setTouchEndX] = useState(null)


  // Fetch goals
  const fetchGoals = async () => {
    const token = await getToken()
    if (!user || !token) return

    try {
      setLoading(true)
      const response = await fetch(`${BASE_URL}/goals/getPersonGoals`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      if (response.ok) {
        const data = await response.json()
        setGoal(data || [])
      } else setGoal([])
    } catch (error) {
      console.error('Error fetching user goals:', error)
      setGoal([])
    } finally {
      setLoading(false)
    }
  }

  //DeleteGoal
  const handleDeleteGoal = async (goalId) => {
    if (!window.confirm(t('goal.confirmDelete'))) return
    const token = await getToken()
    try {
      const res = await fetch(`${BASE_URL}/goals/deleteGoal/${goalId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
      if (res.ok) {
        setGoal(prev => prev.filter(g => g.id !== goalId))
        console.log("Goal deleted")
      }
    } catch (error) {
      console.error("Error deleting goal:", error)
    }
  }

  /* ---------- Meta de peso: se pone una vez, no en cada registro ---------- */
  const [meta, setMeta] = useState(null)
  const [editandoMeta, setEditandoMeta] = useState(false)
  const [metaTexto, setMetaTexto] = useState('')
  const [errorMeta, setErrorMeta] = useState('')

  const fetchMeta = async () => {
    const token = await getToken()
    if (!user || !token) return
    try {
      const r = await fetch(`${BASE_URL}/goals/getTarget`, { headers: { Authorization: `Bearer ${token}` } })
      if (r.ok) setMeta((await r.json()).targetWeight ?? null)
    } catch (error) {
      console.error('Error fetching target weight:', error)
    }
  }

  const guardarMeta = async (e) => {
    e.preventDefault()
    const token = await getToken()
    if (!token) return
    setErrorMeta('')
    try {
      const r = await fetch(`${BASE_URL}/goals/setTarget`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetWeight: metaTexto.trim() }),
      })
      if (!r.ok) { setErrorMeta(t('goal.errWeight')); return }
      setMeta((await r.json()).targetWeight ?? null)
      setEditandoMeta(false)
    } catch {
      setErrorMeta(t('goal.errNetwork'))
    }
  }

  const abrirMeta = () => {
    setMetaTexto(meta ? conComa(meta) : '')
    setErrorMeta('')
    setEditandoMeta(true)
  }

  useEffect(() => {
    fetchGoals()
    fetchMeta()
  }, [user])


  // Single image modal
  const openModal = (images, index) => {
    setSelectedImages(images)
    setCurrentIndex(index)
    setIsOpen(true)
  }

  const closeModal = () => {
    setIsOpen(false)
    setSelectedImages([])
    setCurrentIndex(0)
    setTouchStartX(null)
    setTouchEndX(null)
    // Antes tambien vaciaba la seleccion del comparador: marcabas una foto,
    // abrias otra para verla grande, cerrabas, y la marca desaparecia.
  }

  const nextImage = (e) => {
    if (e) e.stopPropagation()
    if (!selectedImages || selectedImages.length === 0) return
    setCurrentIndex((prev) => (prev + 1) % selectedImages.length)
  }

  const prevImage = (e) => {
    if (e) e.stopPropagation()
    if (!selectedImages || selectedImages.length === 0) return
    setCurrentIndex((prev) =>
      prev === 0 ? selectedImages.length - 1 : prev - 1
    )
  }

  const handleTouchStart = (e) => setTouchStartX(e.touches[0].clientX)
  const handleTouchMove = (e) => setTouchEndX(e.touches[0].clientX)
  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return
    const delta = touchStartX - touchEndX
    const threshold = 50
    if (delta > threshold) setCurrentIndex((prev) => (prev + 1) % selectedImages.length)
    else if (delta < -threshold) setCurrentIndex((prev) => (prev === 0 ? selectedImages.length - 1 : prev - 1))
    setTouchStartX(null)
    setTouchEndX(null)
  }


  /*
    Seleccion para comparar. Se guarda junto con la fecha y el peso del
    registro: antes la comparacion mostraba dos fotos sueltas y no habia forma
    de saber cual era el antes y cual el despues.
  */
  const toggleCompareImage = (img, registro) => {
    setSelectedCompareImages((prev) => {
      if (prev.find((i) => i.id === img.id)) {
        return prev.filter((i) => i.id !== img.id)
      } else if (prev.length < 2) {
        return [...prev, { ...img, goalId: registro.id, date: registro.date, weight: registro.weight }]
      } else {
        return prev
      }
    })
  }

  // Siempre en orden cronologico, sin importar cual se toco primero.
  const comparacion = useMemo(() => {
    if (selectedCompareImages.length !== 2) return null
    const [antes, despues] = [...selectedCompareImages]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
    const mismoRegistro = antes.goalId === despues.goalId
    const pesoA = Number(String(antes.weight).replace(',', '.'))
    const pesoB = Number(String(despues.weight).replace(',', '.'))
    const delta = Number.isFinite(pesoA) && Number.isFinite(pesoB)
      ? Math.round((pesoB - pesoA) * 10) / 10
      : null
    const dias = Math.round((new Date(despues.date) - new Date(antes.date)) / 86400000)
    return { antes, despues, mismoRegistro, delta, dias }
  }, [selectedCompareImages])

  const cerrarComparacion = () => setSelectedCompareImages([])

  // Escape cierra lo que este abierto.
  useEffect(() => {
    if (!isOpen && !comparacion) return
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (comparacion) cerrarComparacion()
      else closeModal()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, comparacion])

  const fechaLarga = (iso) => new Date(iso).toLocaleDateString(
    lang === 'es' ? 'es-AR' : 'en-US', { day: 'numeric', month: 'short', year: 'numeric' })

  const hasImages = goal.some((g) => g.images?.length)

  // Del registro mas reciente al mas viejo; el grafico los ordena solo.
  const pesoDe = (g) => g.weightKg ?? pesoNumero(g.weight)
  const actual = goal.length ? pesoDe([...goal].sort((a, b) => new Date(b.date) - new Date(a.date))[0]) : null
  // De viejo a nuevo por fecha y hora: dos registros del mismo dia no se invierten.
  const puntos = [...goal]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .map(g => ({ localDate: new Date(g.date).toLocaleDateString('en-CA'), weight: pesoDe(g), unit: 'kg' }))
    .filter(p => p.weight)
  const falta = actual && meta ? Math.round((actual - meta) * 10) / 10 : null

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">

      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{t('goal.title')}</h1>
          {goal.length > 0 && (
            <p className="text-sm text-ink-muted mt-1">
              {goal.length} {goal.length === 1 ? t('goal.record') : t('goal.records')}
            </p>
          )}
        </div>

        <Link to="/createGoal"
          className="flex items-center gap-2 bg-accent text-on-accent hover:bg-accent-hover
            px-4 py-2.5 rounded-lg font-semibold transition shrink-0">
          <Plus size={18} />
          {t('goal.create')}
        </Link>
      </div>

      {/* Meta y progreso: cuanto pesas, a cuanto queres llegar y cuanto falta */}
      {!loading && (
        <section className="bg-raised border border-line rounded-xl p-4 mb-5">
          {editandoMeta ? (
            <form onSubmit={guardarMeta} className="flex flex-wrap items-end gap-2">
              <label className="flex-1 min-w-[10rem]">
                <span className="block text-sm font-medium text-ink mb-1.5">{t('goal.targetLabel')}</span>
                <div className="relative">
                  <input
                    type="text" inputMode="decimal" autoFocus
                    value={metaTexto} onChange={(e) => setMetaTexto(e.target.value)}
                    placeholder="75"
                    className="w-full pl-3 pr-10 py-2 rounded-lg bg-sunken border border-line text-ink tabular-nums
                      focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-ink-faint pointer-events-none">kg</span>
                </div>
              </label>
              <button type="submit" className="px-4 py-2 rounded-lg font-semibold bg-accent text-on-accent hover:bg-accent-hover transition inline-flex items-center gap-1.5">
                <Check size={16} /> {t('goal.saveTarget')}
              </button>
              <button type="button" onClick={() => setEditandoMeta(false)} className="px-3 py-2 rounded-lg border border-line text-ink-muted hover:text-ink transition">
                {t('goal.cancel')}
              </button>
              {errorMeta && <p role="alert" className="w-full text-sm text-danger">{errorMeta}</p>}
            </form>
          ) : meta ? (
            <div className="flex items-start justify-between gap-3">
              <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{t('goal.current')}</div>
                  <div className="text-2xl font-bold tabular-nums">{actual ? `${conComa(actual)} kg` : '—'}</div>
                </div>
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-ink-faint flex items-center gap-1">
                    <Target size={12} /> {t('goal.target')}
                  </div>
                  <div className="text-2xl font-bold tabular-nums text-success">{conComa(meta)} kg</div>
                </div>
                {falta !== null && (
                  <p className="col-span-2 text-sm text-ink-muted mt-1">
                    {Math.abs(falta) < 0.1
                      ? t('goal.reached')
                      : t(falta > 0 ? 'goal.toLose' : 'goal.toGain', { kg: conComa(Math.abs(falta)) })}
                  </p>
                )}
              </div>
              <button onClick={abrirMeta} aria-label={t('goal.editTarget')} title={t('goal.editTarget')}
                className="p-2 rounded-lg border border-line text-ink-muted hover:text-ink hover:bg-sunken transition shrink-0">
                <Pencil size={16} />
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-accent-soft text-accent"><Target size={18} /></div>
                <div>
                  <div className="font-semibold text-ink">{t('goal.noTargetTitle')}</div>
                  <div className="text-sm text-ink-muted">{t('goal.noTargetText')}</div>
                </div>
              </div>
              <button onClick={abrirMeta} className="px-3 py-2 rounded-lg font-semibold bg-accent text-on-accent hover:bg-accent-hover transition">
                {t('goal.setTarget')}
              </button>
            </div>
          )}

          {goal.length > 0 && (
            <div className="mt-4 pt-4 border-t border-line">
              <ProgressChart datos={puntos} meta={meta} vacio={t('goal.chartEmpty')} />
            </div>
          )}
        </section>
      )}

      {/* La ayuda de comparacion solo aparece si hay imagenes que comparar */}
      {hasImages && (
        <p className="text-sm text-ink-muted mb-5 flex items-center gap-2">
          <Images size={16} className="shrink-0" />
          {t('goal.compareHint')}
        </p>
      )}

      {/* Registros: tarjetas en vez de tabla, sin scroll horizontal en mobile */}
      {loading ? (
        /* Esqueletos con la forma de las tarjetas reales: la pagina no salta al cargar */
        <ul className="space-y-3">
          {[0, 1].map((i) => (
            <li key={i} className="bg-raised border border-line rounded-xl p-4 animate-pulse">
              <div className="flex items-start justify-between gap-4">
                <div className="w-full">
                  <div className="h-3 w-20 bg-sunken rounded mb-2" />
                  <div className="h-5 w-40 bg-sunken rounded" />
                </div>
                <div className="h-9 w-24 bg-sunken rounded shrink-0" />
              </div>
            </li>
          ))}
        </ul>
      ) : goal.length > 0 ? (
        <ul className="space-y-3">
          {goal.map((g) => (
            <li key={g.id} className="bg-raised border border-line rounded-xl p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs text-ink-faint">
                    {fechaLarga(g.date)}
                  </div>
                  {notaVisible(g.objective) && (
                    <p className="text-ink mt-0.5 break-words">{notaVisible(g.objective)}</p>
                  )}
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-2xl font-bold tabular-nums leading-none">{pesoDe(g) ? conComa(pesoDe(g)) : g.weight}</div>
                    <div className="text-xs text-ink-faint mt-0.5">kg</div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Link to={`/editGoal/${g.id}`}
                      aria-label={t('goal.editRecord')}
                      className="p-2 rounded-lg border border-line text-ink-muted
                        hover:text-ink hover:bg-sunken transition">
                      <Edit size={18} />
                    </Link>
                    <button
                      aria-label={t('goal.deleteRecord')}
                      className="p-2 rounded-lg border border-line text-ink-muted
                        hover:text-danger hover:border-danger hover:bg-danger-soft transition"
                      onClick={() => handleDeleteGoal(g.id)}
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {g.images?.length ? (
                <div className="flex gap-2 flex-wrap mt-4 pt-4 border-t border-line">
                  {g.images.map((img, index) => {
                    const picked = Boolean(selectedCompareImages.find(i => i.id === img.id))
                    return (
                      <div key={img.id} className="relative">
                        <img
                          src={img.url}
                          alt="Goal"
                          className={`w-20 h-20 object-cover rounded-lg cursor-pointer transition
                            ${picked ? 'ring-2 ring-accent ring-offset-2 ring-offset-raised' : 'hover:opacity-80'}`}
                          onClick={() => openModal(g.images, index)}
                        />
                        <input
                          type="checkbox"
                          aria-label={t('goal.selectCompare')}
                          className="absolute top-1.5 left-1.5 w-4 h-4 cursor-pointer accent-current text-accent"
                          checked={picked}
                          onChange={() => toggleCompareImage(img, g)}
                        />
                      </div>
                    )
                  })}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center text-center py-16 px-6
          border border-dashed border-line rounded-xl">
          <div className="p-3 rounded-full bg-accent-soft text-accent mb-4">
            <Scale size={28} />
          </div>
          <h2 className="text-lg font-semibold text-ink">{t('goal.emptyTitle')}</h2>
          <p className="text-sm text-ink-muted mt-1.5 max-w-sm">
            {t('goal.emptyText')}
          </p>
          <Link to="/createGoal"
            className="mt-6 flex items-center gap-2 bg-accent text-on-accent hover:bg-accent-hover
              px-4 py-2.5 rounded-lg font-semibold transition">
            <Plus size={18} />
            {t('goal.create')}
          </Link>
        </div>
      )}

      {/* Single Image Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={closeModal}
        >
          {selectedImages.length > 1 && (
            <button
              aria-label={t('goal.prevImage')}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white text-3xl sm:text-5xl font-bold p-3 bg-black/40 rounded-full"
              onClick={(e) => { e.stopPropagation(); prevImage(e) }}
            >
              ‹
            </button>
          )}
          {selectedImages.length > 1 && (
            <button
              aria-label={t('goal.nextImage')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white text-3xl sm:text-5xl font-bold p-3 bg-black/40 rounded-full"
              onClick={(e) => { e.stopPropagation(); nextImage(e) }}
            >
              ›
            </button>
          )}
          <div
            className="max-w-[95vw] max-h-[80vh] flex items-center justify-center"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={(e) => { e.stopPropagation(); handleTouchEnd(e) }}
            style={{ touchAction: 'pan-y pinch-zoom' }}
          >
            <img
              src={selectedImages[currentIndex]?.url}
              alt="Full view"
              className="max-w-full max-h-full rounded-lg shadow-lg object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          <button
            aria-label={t('catalog.close')}
            className="absolute top-4 right-4 text-white bg-black/40 rounded-full p-2"
            onClick={(e) => { e.stopPropagation(); closeModal() }}
          >
            <X size={40} />
          </button>
        </div>
      )}


      {/* Comparacion: antes y despues, con fecha, peso y diferencia */}
      {comparacion && (
        <div
          className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 overflow-y-auto"
          onClick={cerrarComparacion}
          role="dialog"
          aria-modal="true"
          aria-label={t('goal.comparing')}
        >
          <div className="min-h-full flex flex-col items-center justify-center p-4 sm:p-8"
            onClick={(e) => e.stopPropagation()}>

            <div className="w-full max-w-4xl flex items-center justify-between gap-4 mb-4">
              <h2 className="text-white text-xl sm:text-2xl font-bold">{t('goal.comparing')}</h2>
              <button
                aria-label={t('catalog.close')}
                className="text-white bg-white/10 hover:bg-white/20 rounded-full p-2 transition"
                onClick={cerrarComparacion}
              >
                <X size={24} />
              </button>
            </div>

            {/* Dos columnas siempre, tambien en el celular: compararlas
                una debajo de la otra obliga a scrollear entre ambas. */}
            <div className="w-full max-w-4xl grid grid-cols-2 gap-3 sm:gap-6">
              {[comparacion.antes, comparacion.despues].map((img, i) => (
                <figure key={img.id} className="min-w-0">
                  {/* object-contain: object-cover recortaba la foto, y en una
                      foto de progreso lo recortado es justo el cuerpo. */}
                  <div className="aspect-[3/4] bg-white/5 rounded-xl overflow-hidden">
                    <img src={img.url} alt="" className="w-full h-full object-contain" />
                  </div>
                  <figcaption className="mt-2.5 text-white">
                    {!comparacion.mismoRegistro && (
                      <div className="text-xs font-semibold uppercase tracking-wider text-white/60">
                        {i === 0 ? t('goal.before') : t('goal.after')}
                      </div>
                    )}
                    <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">{img.weight} kg</div>
                    <div className="text-xs sm:text-sm text-white/70">{fechaLarga(img.date)}</div>
                  </figcaption>
                </figure>
              ))}
            </div>

            {/* La diferencia es el dato que la comparacion viene a mostrar */}
            {!comparacion.mismoRegistro && comparacion.delta !== null && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2.5
                rounded-2xl bg-white/10 text-white text-sm">
                <span className="tabular-nums">{comparacion.antes.weight} kg</span>
                <ArrowRight size={16} className="text-white/60" />
                <span className="tabular-nums">{comparacion.despues.weight} kg</span>
                <span className="w-px h-4 bg-white/20" />
                <span className="font-semibold tabular-nums">
                  {comparacion.delta > 0 ? '+' : ''}
                  {comparacion.delta.toLocaleString(lang === 'es' ? 'es-AR' : 'en-US')} kg
                </span>
                <span className="text-white/60">
                  {t('goal.inDays').replace('{n}', comparacion.dias)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
