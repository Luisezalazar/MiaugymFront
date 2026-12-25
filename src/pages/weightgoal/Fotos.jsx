import React, { useEffect, useRef, useState } from 'react'
import { ArrowRight, Check, ChevronLeft, ChevronRight, Images, X } from 'lucide-react'
import { useLang } from '../../context/language'
import { diasEntre } from '../../services/localDate'
import { pesoTexto } from '../../services/peso'
import { fechaCorta } from './registros'

/* Capa oscura a pantalla completa: Escape cierra y el fondo no se mueve. */
const Capa = ({ titulo, onCerrar, children }) => {
    const { t } = useLang()
    const cerrarRef = useRef(null)
    useEffect(() => {
        const antes = document.activeElement
        const overflow = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        cerrarRef.current?.focus()
        const onKey = (e) => { if (e.key === 'Escape') onCerrar() }
        window.addEventListener('keydown', onKey)
        return () => {
            window.removeEventListener('keydown', onKey)
            document.body.style.overflow = overflow
            antes?.focus?.({ preventScroll: true })
        }
    }, [onCerrar])
    return (
        <div role="dialog" aria-modal="true" aria-label={titulo} onClick={onCerrar} className="fixed inset-0 z-50 bg-black/95 overflow-y-auto">
            <div className="min-h-full flex flex-col items-center justify-center p-4 sm:p-8">
                <div onClick={(e) => e.stopPropagation()} className="w-full max-w-4xl">
                    <div className="flex items-center justify-between gap-4 mb-4 text-white">
                        <h2 className="text-xl sm:text-2xl font-display">{titulo}</h2>
                        <button ref={cerrarRef} type="button" onClick={onCerrar} aria-label={t('catalog.close')}
                            className="w-11 h-11 shrink-0 grid place-items-center rounded-full bg-white/10 hover:bg-white/20 transition">
                            <X size={22} />
                        </button>
                    </div>
                    {children}
                </div>
            </div>
        </div>
    )
}

/* Una foto en grande. Se pasa con las flechas, el teclado o el dedo. */
const Visor = ({ fotos, inicio, onCerrar }) => {
    const { t, lang } = useLang()
    const [i, setI] = useState(inicio)
    const desde = useRef(null)
    const foto = fotos[i]
    const varias = fotos.length > 1
    const total = fotos.length

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'ArrowRight') setI(v => (v + 1) % total)
            if (e.key === 'ArrowLeft') setI(v => (v + total - 1) % total)
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [total])

    const mover = (n) => setI(v => (v + n + total) % total)
    const soltar = (e) => {
        const delta = desde.current === null ? 0 : desde.current - e.changedTouches[0].clientX
        desde.current = null
        if (varias && Math.abs(delta) > 50) mover(delta > 0 ? 1 : -1)
    }
    const flecha = `absolute top-1/2 -translate-y-1/2 w-11 h-11 grid place-items-center rounded-full bg-black/50 text-white hover:bg-black/70 transition`

    return (
        <Capa titulo={`${foto.kg ? `${pesoTexto(foto.kg, lang)} kg · ` : ''}${fechaCorta(foto.dia, lang)}`} onCerrar={onCerrar}>
            <div className="relative" style={{ touchAction: 'pan-y pinch-zoom' }}
                onTouchStart={(e) => { desde.current = e.touches[0].clientX }} onTouchEnd={soltar}>
                <img src={foto.url} alt={t('goal.photoOf', { d: fechaCorta(foto.dia, lang) })}
                    className="mx-auto max-w-full max-h-[75vh] rounded-xl object-contain" />
                {varias && (
                    <>
                        <button type="button" onClick={() => mover(-1)} aria-label={t('goal.prevImage')} className={`${flecha} left-2`}><ChevronLeft size={24} /></button>
                        <button type="button" onClick={() => mover(1)} aria-label={t('goal.nextImage')} className={`${flecha} right-2`}><ChevronRight size={24} /></button>
                    </>
                )}
            </div>
        </Capa>
    )
}

/* Antes y despues, siempre en orden cronologico sin importar cual se toco primero. */
const Comparacion = ({ elegidas, onCerrar }) => {
    const { t, lang } = useLang()
    const [antes, despues] = [...elegidas].sort((a, b) => new Date(a.date) - new Date(b.date))
    const mismoRegistro = antes.registroId === despues.registroId
    const delta = antes.kg && despues.kg ? Math.round((despues.kg - antes.kg) * 10) / 10 : null
    const kg = (n) => (n ? `${pesoTexto(n, lang)} kg` : '—')

    return (
        <Capa titulo={t('goal.comparing')} onCerrar={onCerrar}>
            {/* Dos columnas tambien en el celular: una debajo de la otra
                obliga a ir y venir para compararlas. */}
            <div className="grid grid-cols-2 gap-3 sm:gap-6">
                {[antes, despues].map((foto, i) => (
                    <figure key={foto.id} className="min-w-0">
                        {/* object-contain: recortar una foto de progreso recorta el cuerpo. */}
                        <div className="aspect-[3/4] max-h-[65vh] w-full bg-white/5 rounded-xl overflow-hidden">
                            <img src={foto.url} alt={t('goal.photoOf', { d: fechaCorta(foto.dia, lang) })} className="w-full h-full object-contain" />
                        </div>
                        <figcaption className="mt-2.5 text-white">
                            {!mismoRegistro && <span className="block text-sm text-white/70">{t(i === 0 ? 'goal.before' : 'goal.after')}</span>}
                            <span className="block text-xl sm:text-2xl font-display">{kg(foto.kg)}</span>
                            <span className="block text-sm text-white/70">{fechaCorta(foto.dia, lang)}</span>
                        </figcaption>
                    </figure>
                ))}
            </div>
            {!mismoRegistro && delta !== null && (
                <p className="mt-5 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-white tabular-nums">
                    {kg(antes.kg)} <ArrowRight size={16} className="text-white/60" /> {kg(despues.kg)}
                    <span className="font-semibold">({delta > 0 ? '+' : delta < 0 ? '−' : ''}{pesoTexto(Math.abs(delta), lang)} kg)</span>
                    <span className="text-white/70">{t('goal.inDays', { n: diasEntre(antes.dia, despues.dia) })}</span>
                </p>
            )}
        </Capa>
    )
}

/* Todas las fotos en una tira. "Comparar" cambia lo que hace tocarlas. */
export const Fotos = ({ fotos }) => {
    const { t, lang } = useLang()
    const [abierta, setAbierta] = useState(null)
    const [comparando, setComparando] = useState(false)
    const [elegidas, setElegidas] = useState([])

    const salir = () => { setComparando(false); setElegidas([]) }
    const tocar = (foto, i) => {
        if (!comparando) { setAbierta(i); return }
        setElegidas(prev => (prev.some(f => f.id === foto.id) ? prev.filter(f => f.id !== foto.id) : [...prev, foto].slice(0, 2)))
    }

    return (
        <section className="mt-8">
            <div className="flex items-center justify-between gap-3 mb-3 min-h-10">
                <h2 className="font-display text-lg">{t('goal.photos')}</h2>
                {fotos.length > 1 && (
                    <button type="button" onClick={comparando ? salir : () => setComparando(true)} className="btn btn-secondary btn-sm">
                        {comparando ? <X size={16} /> : <Images size={16} />} {t(comparando ? 'goal.cancel' : 'goal.compare')}
                    </button>
                )}
            </div>
            {comparando && <p role="status" className="-mt-1 mb-3 text-sm text-ink-muted">{t(elegidas.length ? 'goal.pickSecond' : 'goal.pickTwo')}</p>}

            <ul className="flex gap-3 overflow-x-auto p-1 -m-1 pb-3 snap-x">
                {fotos.map((foto, i) => {
                    const elegida = elegidas.some(f => f.id === foto.id)
                    return (
                        <li key={foto.id} className="shrink-0 w-28 sm:w-32 snap-start">
                            <button type="button" onClick={() => tocar(foto, i)} aria-pressed={comparando ? elegida : undefined} className="block w-full text-left group rounded-xl">
                                <span className={`relative block aspect-[3/4] rounded-xl overflow-hidden bg-sunken ${elegida ? 'ring-3 ring-accent' : ''}`}>
                                    <img src={foto.url} alt={t('goal.photoOf', { d: fechaCorta(foto.dia, lang) })} loading="lazy"
                                        className="w-full h-full object-cover transition group-hover:opacity-85" />
                                    {comparando && (
                                        <span aria-hidden="true" className={`absolute top-2 right-2 w-6 h-6 grid place-items-center rounded-full border-2
                                            ${elegida ? 'bg-accent border-accent text-on-accent' : 'bg-black/40 border-white'}`}>
                                            {elegida && <Check size={14} strokeWidth={3} />}
                                        </span>
                                    )}
                                </span>
                                {foto.kg && <span className="block mt-1.5 font-semibold tabular-nums">{pesoTexto(foto.kg, lang)} kg</span>}
                                <span className="block text-sm text-ink-muted">{fechaCorta(foto.dia, lang)}</span>
                            </button>
                        </li>
                    )
                })}
            </ul>

            {abierta !== null && <Visor fotos={fotos} inicio={abierta} onCerrar={() => setAbierta(null)} />}
            {elegidas.length === 2 && <Comparacion elegidas={elegidas} onCerrar={salir} />}
        </section>
    )
}
