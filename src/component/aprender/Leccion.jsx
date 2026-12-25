import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, ChevronDown, ExternalLink, Lightbulb, TriangleAlert, X } from 'lucide-react'
import { DE_LECCION, FUENTES } from '../../contenido/fuentes'
import { useLang } from '../../context/language'
import { useLeidas } from './leidas'
import { Texto } from './Texto'

/*
  Una leccion de las guias. El contenido son datos (src/contenido): una lista
  de bloques, y cada uno trae una sola clave que dice como se dibuja:

    h, p, lista, pasos [[titulo, texto]], tabla { head, rows }, dato, cuidado,
    comparar [[titulo, [items]]], ideas [[grupo, [items]]],
    pregunta { q, opciones, ok, por }, ir [direccion, texto],
    vivo: nombre de un componente que pasa la pantalla (con tus numeros).
*/

const Tabla = ({ head, rows }) => (
    <>
        <div className="hidden sm:block rounded-2xl border border-line overflow-hidden">
            <table className="w-full text-sm">
                <thead className="bg-sunken text-left">
                    <tr>{head.map(h => <th key={h} className="px-4 py-2.5 font-semibold">{h}</th>)}</tr>
                </thead>
                <tbody className="bg-raised divide-y divide-line">
                    {rows.map(fila => (
                        <tr key={fila[0]}>
                            {fila.map((c, i) => <td key={i} className={`px-4 py-2.5 align-top ${i ? 'text-ink-muted' : 'font-medium'}`}>{c}</td>)}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
        {/* En el celular cada fila es un bloque: columnas angostas no se leen. */}
        <ul className="sm:hidden rounded-2xl border border-line bg-raised divide-y divide-line">
            {rows.map(fila => (
                <li key={fila[0]} className="px-4 py-3">
                    <p className="font-semibold">{fila[0]}</p>
                    {fila.slice(1).map((c, i) => (
                        <p key={i} className="text-sm text-ink-muted mt-0.5">
                            {fila.length > 2 && <span className="text-ink">{head[i + 1]}: </span>}{c}
                        </p>
                    ))}
                </li>
            ))}
        </ul>
    </>
)

/* Una pregunta para fijar la idea. No suma puntos ni guarda nada. */
const Pregunta = ({ q, opciones, ok, por }) => {
    const { t } = useLang()
    const [elegida, setElegida] = useState(null)
    const respondida = elegida !== null
    return (
        <div className="rounded-2xl border border-line bg-raised p-4 sm:p-5">
            <p className="text-sm text-accent font-semibold">{t('learn.quiz')}</p>
            <p className="font-display text-lg leading-snug mt-0.5 mb-3">{q}</p>
            <div className="grid gap-2">
                {opciones.map((o, i) => {
                    const bien = respondida && i === ok
                    const mal = respondida && i === elegida && i !== ok
                    return (
                        <button key={o} type="button" onClick={() => setElegida(i)} disabled={respondida}
                            className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border text-left transition
                                ${bien ? 'border-success bg-success-soft' : mal ? 'border-danger bg-danger-soft' : 'border-line-strong enabled:hover:border-accent'}`}>
                            {o} {bien && <Check size={18} className="shrink-0 text-success" />}{mal && <X size={18} className="shrink-0 text-danger" />}
                        </button>
                    )
                })}
            </div>
            <div role="status">
                {respondida && <p className="mt-3 text-ink-muted"><b className="text-ink">{t(elegida === ok ? 'learn.right' : 'learn.wrong')}</b> {por}</p>}
            </div>
        </div>
    )
}

const Bloque = ({ b, vivos }) => {
    if (b.h) return <h2 className="font-display text-xl sm:text-2xl leading-tight pt-4">{b.h}</h2>
    if (b.p) return <p className="text-ink-muted leading-relaxed"><Texto>{b.p}</Texto></p>
    if (b.lista) return (
        <ul className="space-y-2 list-disc pl-5 marker:text-accent text-ink-muted leading-relaxed">
            {b.lista.map(x => <li key={x}><Texto>{x}</Texto></li>)}
        </ul>
    )
    if (b.pasos) return (
        <ol className="space-y-4">
            {b.pasos.map(([titulo, texto], i) => (
                <li key={titulo} className="flex gap-3">
                    <span aria-hidden="true" className="shrink-0 w-8 h-8 grid place-items-center rounded-full bg-accent-soft text-accent font-display">{i + 1}</span>
                    <div className="min-w-0 pt-0.5">
                        <p className="font-semibold">{titulo}</p>
                        <p className="text-ink-muted leading-relaxed"><Texto>{texto}</Texto></p>
                    </div>
                </li>
            ))}
        </ol>
    )
    if (b.tabla) return <Tabla {...b.tabla} />
    if (b.dato || b.cuidado) {
        const Icono = b.dato ? Lightbulb : TriangleAlert
        return (
            <p className={`flex gap-3 p-4 rounded-2xl leading-relaxed ${b.dato ? 'bg-accent-soft' : 'bg-warning-soft'}`}>
                <Icono size={20} className={`shrink-0 mt-0.5 ${b.dato ? 'text-accent' : 'text-warning'}`} />
                <span className="min-w-0"><Texto>{b.dato || b.cuidado}</Texto></span>
            </p>
        )
    }
    if (b.comparar) return (
        <div className="grid sm:grid-cols-2 gap-3">
            {b.comparar.map(([titulo, items], i) => (
                <div key={titulo} className="rounded-2xl border border-line bg-raised p-4">
                    <h3 className="font-semibold mb-2">{titulo}</h3>
                    <ul className="space-y-1.5 text-sm text-ink-muted">
                        {items.map(x => (
                            <li key={x} className="flex gap-2">
                                {i === 0 ? <Check size={16} className="shrink-0 mt-0.5 text-success" /> : <X size={16} className="shrink-0 mt-0.5 text-danger" />}
                                <span>{x}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    )
    if (b.ideas) return (
        <div className="grid sm:grid-cols-2 gap-3">
            {b.ideas.map(([grupo, items]) => (
                <div key={grupo} className="rounded-2xl border border-line bg-raised p-4">
                    <h3 className="font-semibold mb-2">{grupo}</h3>
                    <ul className="space-y-1.5 text-sm text-ink-muted list-disc pl-4 marker:text-accent">{items.map(x => <li key={x}>{x}</li>)}</ul>
                </div>
            ))}
        </div>
    )
    if (b.pregunta) return <Pregunta {...b.pregunta} />
    if (b.ir) return <Link to={b.ir[0]} className="btn btn-secondary w-full sm:w-auto">{b.ir[1]} <ArrowRight size={17} /></Link>
    if (b.vivo) { const Vivo = vivos[b.vivo]; return <Vivo {...b} /> }
    return null
}

/* Los estudios y guias oficiales que respaldan la leccion, cerrados: el que quiera, los abre. */
const Fuentes = ({ id }) => {
    const { t, lang } = useLang()
    const ids = DE_LECCION[id]
    if (!ids) return null
    return (
        <details className="group mt-8 rounded-2xl border border-line bg-raised">
            <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-3 p-4 font-semibold rounded-2xl">
                {t('learn.sources')} <ChevronDown size={18} className="shrink-0 text-ink-muted transition group-open:rotate-180" />
            </summary>
            <ul className="px-4 pb-3">
                {ids.map(f => {
                    const [es, en, url] = FUENTES[f]
                    return (
                        <li key={f} className="border-t border-line">
                            <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 py-3 text-sm text-accent hover:underline underline-offset-4">
                                <span className="flex-1 min-w-0">{lang === 'es' ? es : en}</span>
                                <ExternalLink size={15} className="shrink-0 mt-0.5" aria-label={t('learn.newTab')} />
                            </a>
                        </li>
                    )
                })}
            </ul>
        </details>
    )
}

export const Leccion = ({ leccion, siguiente, base, prefijo, volver, nota, vivos = {} }) => {
    const { t } = useLang()
    const navigate = useNavigate()
    const { leidas, marcar } = useLeidas()
    const id = `${prefijo}:${leccion.id}`

    const seguir = () => {
        marcar(id)
        navigate(siguiente ? `${base}/${siguiente.id}` : volver.a)
    }

    return (
        <article className="max-w-2xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-10">
            <Link to={volver.a} className="inline-flex items-center gap-1.5 py-1 -ml-1 text-sm font-semibold text-accent hover:underline underline-offset-4">
                <ArrowLeft size={17} /> {volver.texto}
            </Link>
            <h1 className="font-display text-3xl sm:text-4xl leading-tight mt-2">{leccion.titulo}</h1>
            <p className="text-lg text-ink-muted mt-1 mb-6">{leccion.bajada}</p>

            <div className="space-y-4">
                {leccion.bloques.map((b, i) => <Bloque key={i} b={b} vivos={vivos} />)}
            </div>

            <Fuentes id={id} />
            {nota && <p className="mt-6 text-sm text-ink-muted">{nota}</p>}

            <button type="button" onClick={seguir} className="btn btn-primary btn-lg w-full mt-6">
                {siguiente ? <>{t('learn.next', { n: siguiente.titulo })} <ArrowRight size={18} /></>
                    : <><Check size={18} /> {t(leidas.includes(id) ? 'learn.back' : 'learn.done')}</>}
            </button>
        </article>
    )
}
