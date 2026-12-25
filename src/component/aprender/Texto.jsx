import React from 'react'

/* "<b>texto</b>" del contenido a negrita, sin innerHTML. */
export const Texto = ({ children }) => (
    <>
        {String(children).split(/(<b>.*?<\/b>)/g).map((parte, i) => (parte.startsWith('<b>')
            ? <strong key={i} className="font-semibold text-ink">{parte.slice(3, -4)}</strong>
            : <React.Fragment key={i}>{parte}</React.Fragment>))}
    </>
)
