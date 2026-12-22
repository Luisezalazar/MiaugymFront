import React from 'react'
import { Dumbbell, ImagePlus } from 'lucide-react'

/*
  Ejercicio sin ilustracion.

  Antes se mostraba un cartel: "Este ejercicio no esta vinculado al
  catalogo, asi que no tiene ilustracion". Correcto, pero es un hueco en la
  pantalla mas importante del entrenamiento.

  Ahora es una tarjeta con las iniciales del ejercicio y una mancuerna que
  sube y baja al ritmo de una repeticion, y, si se puede, un boton para
  buscar el ejercicio en el catalogo y vincularlo: a partir de ahi tiene sus
  ilustraciones como cualquier otro.
*/

const VACIAS = new Set(['de', 'del', 'la', 'el', 'con', 'en', 'a', 'al', 'y'])

const iniciales = (nombre) =>
    String(nombre || '')
        .split(/\s+/)
        .filter(p => p && !VACIAS.has(p.toLowerCase()))
        .slice(0, 2)
        .map(p => p[0].toUpperCase())
        .join('')

export const SinIlustracion = ({ nombre, size = 190, onVincular, textoVincular, apagado = false }) => {
    const chico = size < 100
    return (
        <div
            className="relative shrink-0 overflow-hidden rounded-2xl border border-line flex flex-col items-center justify-center"
            style={{
                width: size,
                height: size,
                background: apagado || chico
                    ? 'var(--color-sunken)'
                    : 'radial-gradient(circle at 30% 20%, color-mix(in oklab, var(--color-accent) 24%, transparent), transparent 65%), var(--color-sunken)',
            }}
            aria-hidden={!onVincular}
        >
            {/* Iniciales de fondo, grandes y tenues */}
            {!chico && (
                <span
                    className="absolute inset-0 flex items-center justify-center font-black tracking-tighter
                        select-none pointer-events-none text-ink opacity-[0.06]"
                    style={{ fontSize: size * 0.55 }}
                >
                    {iniciales(nombre)}
                </span>
            )}

            <Dumbbell
                size={chico ? size * 0.42 : size * 0.3}
                strokeWidth={chico ? 2 : 1.6}
                className={`relative ${apagado ? 'text-ink-faint' : chico ? 'text-ink-muted animate-repeticion' : 'text-accent animate-repeticion'}`}
            />

            {onVincular && !chico && (
                <button
                    type="button"
                    onClick={onVincular}
                    className="relative mt-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold
                        bg-raised/90 border border-line text-ink-muted hover:text-accent hover:border-accent transition"
                >
                    <ImagePlus size={14} /> {textoVincular}
                </button>
            )}
        </div>
    )
}
