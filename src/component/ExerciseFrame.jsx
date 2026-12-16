import React from 'react'
import { Dumbbell } from 'lucide-react'
import { frameUrl } from '../services/exerciseImages'
import { useVistaMichi } from '../services/michi'
import { tieneMichi } from './michi/poses'
import { MichiFrame } from './michi/MichiFrame'

/*
  Dibuja un frame del catalogo.

  Los SVG de workout-guide vienen con fill="#fff": puestos en un <img> se ven
  en el tema oscuro y desaparecen en el claro. Por eso se usan como mascara
  CSS y el color lo pone el fondo del div, que sale de los tokens del tema.
  Asi el mismo archivo sirve en los dos temas.

  Con la Vista Michi prendida, los ejercicios que tienen version michi se
  dibujan con el gato; el resto sigue con la ilustracion del catalogo.
  `frameCount` hace falta para repartir la pose: sin `index` se muestra la
  pose mas representativa (para las miniaturas).
*/
export const ExerciseFrame = ({ slug, index, frameCount = 3, size = 64, className = '', tone = 'ink' }) => {
    const michi = useVistaMichi()
    if (michi && tieneMichi(slug)) {
        return <MichiFrame slug={slug} index={index} frameCount={frameCount} size={size} tone={tone} className={className} />
    }

    const url = frameUrl(slug, index ?? 1)

    // Sin ilustracion: una mancuerna en vez de un cuadrado vacio.
    if (!url) {
        return (
            <div
                className={`shrink-0 rounded-lg bg-sunken border border-line flex items-center justify-center ${className}`}
                style={{ width: size, height: size }}
                aria-hidden="true"
            >
                <Dumbbell size={Math.round(size * 0.45)} strokeWidth={1.8}
                    className={tone === 'accent' ? 'text-accent' : 'text-ink-faint'} />
            </div>
        )
    }

    const color = tone === 'accent' ? 'var(--color-accent)' : 'var(--color-ink)'

    return (
        <div
            className={`shrink-0 ${className}`}
            style={{
                width: size,
                height: size,
                backgroundColor: color,
                WebkitMaskImage: `url("${url}")`,
                maskImage: `url("${url}")`,
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
            }}
            role="img"
            aria-label={`Ilustración del ejercicio, pose ${index ?? 1}`}
        />
    )
}
