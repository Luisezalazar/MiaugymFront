import React from 'react'

/*
  El gato de la marca, que cierra los ojos mientras se escribe la contrasena.
  Los parpados son un dibujo encima de la imagen, en sus mismas medidas (420).
*/
export const GatoQueMira = ({ ojosCerrados, className = '' }) => (
    <div className={`gato-asoma pointer-events-none select-none ${className}`} data-ojos={ojosCerrados ? 'cerrados' : 'abiertos'}>
        <img src="/home-gato.webp" alt="" width="420" height="420" className="w-full h-auto" />
        <svg viewBox="0 0 420 420" aria-hidden="true" className="absolute inset-0 w-full h-full">
            <g className="gato-parpado" fill="#000">
                <ellipse cx="147" cy="228" rx="50" ry="44" />
                <ellipse cx="273" cy="228" rx="50" ry="44" />
            </g>
            <g className="gato-pestana" fill="none" stroke="#40e0d0" strokeWidth="7" strokeLinecap="round">
                <path d="M118 226 Q146 252 174 236" />
                <path d="M246 236 Q274 252 302 226" />
            </g>
        </svg>
    </div>
)
