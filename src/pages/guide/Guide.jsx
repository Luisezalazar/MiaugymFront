import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Indice } from '../../component/aprender/Indice'
import { useLang } from '../../context/language'
import { RUTINA } from '../../contenido/rutina'
import { Plantillas } from './Plantillas'

/* Guia para entrenar: las lecciones en orden y, al final, rutinas listas para crear. */
export const Guide = () => {
    const { lang } = useLang()
    const { hash } = useLocation()
    const g = RUTINA[lang === 'es' ? 'es' : 'en']

    // Desde una leccion se llega directo a las rutinas (/guide#plantillas).
    useEffect(() => {
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    }, [hash])

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight">{g.titulo}</h1>
            <p className="text-ink-muted mt-1 mb-6">{g.subtitulo}</p>

            <Indice lecciones={g.lecciones} etapas={g.etapas} base="/guide" prefijo="rutina" />

            <section id="plantillas" className="scroll-mt-20 mt-10">
                <h2 className="font-display text-2xl">{g.plantillas}</h2>
                <p className="text-ink-muted mt-0.5 mb-4">{g.plantillasTexto}</p>
                <Plantillas />
            </section>

            <p className="mt-8 pt-4 border-t border-line text-sm text-ink-muted">{g.nota}</p>
        </div>
    )
}
