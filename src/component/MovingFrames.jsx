import React, { useEffect, useState } from 'react'
import { ExerciseFrame } from './ExerciseFrame'

/** Cicla los 3 frames para que se vea el movimiento, no una pose suelta. */
export const MovingFrames = ({ slug, frameCount = 3, size = 190, tone = 'accent' }) => {
    const [frame, setFrame] = useState(1)

    useEffect(() => {
        if (!slug) return
        // Respeta a quien pidio menos movimiento en el sistema.
        const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        if (quieto) return

        const id = setInterval(() => {
            setFrame(f => (f % frameCount) + 1)
        }, 750)
        return () => clearInterval(id)
    }, [slug, frameCount])

    if (!slug) return null
    return <ExerciseFrame slug={slug} index={frame} frameCount={frameCount} size={size} tone={tone} />
}
