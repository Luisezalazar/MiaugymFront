import React from 'react'
import { ExerciseFrame } from '../../component/ExerciseFrame'
import { useAbrirFicha } from '../../component/ficha/useAbrirFicha'
import { useLang } from '../../context/language'
import { ESCALERAS, NOMBRES, RUTINA } from '../../contenido/rutina'

/* Por cada movimiento, los ejercicios del mas facil al mas exigente. */
export const Escaleras = () => {
    const { lang } = useLang()
    const abrir = useAbrirFicha()
    const titulos = RUTINA[lang === 'es' ? 'es' : 'en'].escaleras
    return (
        <div className="space-y-3">
            {ESCALERAS.map(({ id, pasos }) => (
                <section key={id} className="rounded-2xl border border-line bg-raised p-3 sm:p-4">
                    <h3 className="font-display text-lg mb-1 px-1">{titulos[id]}</h3>
                    <ol>
                        {pasos.map((slug, i) => {
                            const nombre = NOMBRES[slug][lang === 'es' ? 0 : 1]
                            return (
                                <li key={slug} className="relative">
                                    {/* La linea que une un escalon con el siguiente */}
                                    {i < pasos.length - 1 && <span aria-hidden="true" className="absolute left-[1.125rem] top-10 -bottom-3 w-0.5 bg-line" />}
                                    <button type="button" onClick={() => abrir(nombre, slug)}
                                        className="w-full flex items-center gap-3 p-1 pr-3 rounded-xl text-left transition hover:bg-sunken">
                                        <span className="relative shrink-0 w-7 h-7 grid place-items-center rounded-full bg-accent-soft text-accent text-sm font-display">{i + 1}</span>
                                        <ExerciseFrame slug={slug} size={52} />
                                        <span className="min-w-0 font-medium leading-snug">{nombre}</span>
                                    </button>
                                </li>
                            )
                        })}
                    </ol>
                </section>
            ))}
        </div>
    )
}
