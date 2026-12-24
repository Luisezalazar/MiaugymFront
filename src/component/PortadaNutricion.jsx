import React from 'react'

/*
  Encabezado de las tres pantallas de Nutricion: el mismo dibujo que las abre
  desde el inicio. En computadora va al lado del titulo, entero; a lo ancho
  habia que recortarlo y se perdia el plato.
*/
export const PortadaNutricion = ({ img, titulo, texto }) => (
    <header className="mb-6 sm:flex sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-6">
        <img src={img} alt="" width="960" height="720"
            className="w-full h-56 object-cover object-[50%_12%] rounded-3xl sm:w-64 sm:h-48 sm:shrink-0" />
        <div className="mt-5 sm:mt-0">
            <h1 className="font-display text-3xl sm:text-4xl leading-tight">{titulo}</h1>
            <p className="text-ink-muted mt-1 sm:mt-2">{texto}</p>
        </div>
    </header>
)
