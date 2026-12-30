import React from 'react'
import CodeBlock from './CodeBlock'
import FotoPixel from './goya/FotoPixel'
import Reveal from './Reveal'
import { escapeHtml, safeHref } from '../utils/html'
import type { Bloque } from '../utils/articulo'
import type { CreditoFoto, NewsletterEntryItem } from '../data/newsletterData'
import { Placa } from './hub/Recorrido'

type Destacada = NonNullable<NewsletterEntryItem['destacadas']>[number]

/** Negritas, cursivas, código y ligas dentro de una línea. */
export const Linea: React.FC<{ texto: string }> = ({ texto }) => {
  // Escapar ANTES de formatear: lo que sigue arma HTML a mano, así que
  // cualquier etiqueta que viniera en el contenido se ejecutaría tal cual.
  const html = escapeHtml(texto)
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/`(.*?)`/g, '<code>$1</code>')
    // El href pasa por safeHref para descartar javascript: y data:
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, etiqueta: string, href: string) => `<a href="${safeHref(href)}" target="_blank" rel="noopener noreferrer">${etiqueta}</a>`)
  return (
    <span
      className="!text-inherit [&_a]:text-goya-amber [&_a]:underline [&_a]:underline-offset-4 [&_code]:break-words [&_code]:bg-[#0a1424] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[0.88em] [&_code]:text-goya-amber [&_strong]:font-semibold [&_strong]:text-goya-paper"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export const Credito: React.FC<{ credito?: CreditoFoto; className?: string }> = ({ credito, className = '' }) =>
  credito ? (
    <p className={`m-0 text-xs leading-relaxed !text-slate-400 [&_a]:text-slate-300 [&_a]:underline ${className}`}>
      Foto, recortada: <a href={credito.url} target="_blank" rel="noopener noreferrer">{credito.autor}</a>
      {credito.licencia && <> ({credito.licenciaUrl ? <a href={credito.licenciaUrl} target="_blank" rel="noopener noreferrer">{credito.licencia}</a> : credito.licencia})</>}
    </p>
  ) : null

const TEXTO = 'text-[17px] leading-[1.75] !text-slate-300'

/** Una noticia numerada; lleva foto si la edición tiene una destacada con ese título o ese lugar. */
const Noticia: React.FC<{ n: string; texto: string; foto?: Destacada }> = ({ n, texto, foto }) => {
  const partes = texto.match(/^\*\*(.+?)\*\*\s*(.*)$/)
  return (
    <li className="m-0 list-none border-t border-goya-amber/25 py-7 first:border-t-0 first:pt-0">
      <Reveal as="div" className="grid grid-cols-[2.6rem_minmax(0,1fr)] gap-x-4 sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-x-6">
        <span aria-hidden="true" className="font-display text-4xl font-bold leading-[0.95] !text-goya-amber sm:text-6xl">{n}</span>
        <div className="min-w-0">
          {partes ? (
            <>
              <h3 className="m-0 font-display text-xl font-semibold uppercase leading-tight text-goya-paper sm:text-2xl">{partes[1].replace(/:$|(?<!\.[A-Z]+)\.$/, '')}</h3>
              {partes[2] && <p className={`m-0 mt-3 ${TEXTO}`}><Linea texto={partes[2]} /></p>}
            </>
          ) : (
            <p className={`m-0 ${TEXTO}`}><Linea texto={texto} /></p>
          )}
          {foto && (
            <figure className="m-0 mt-5">
              <div className="goya-cut relative aspect-[16/9] overflow-hidden" style={{ ['--cut' as string]: '18px' }}>
                <FotoPixel src={foto.imagen} alt={foto.alt} />
              </div>
              <Credito credito={foto.credito} className="mt-2" />
            </figure>
          )}
        </div>
      </Reveal>
    </li>
  )
}

/** Las piezas de una sección, con el estilo del sitio. */
const BlogContent: React.FC<{ bloques: Bloque[]; destacadas?: Destacada[] }> = ({ bloques, destacadas = [] }) => {
  const fotoDe = (texto: string) => destacadas.find((d) => texto.startsWith(`**${d.titulo}`) || texto.startsWith(`**${d.lugar} `))
  return (
    <div className="flex flex-col gap-6">
      {bloques.map((b, i) => {
        switch (b.tipo) {
          case 'subtitulo':
            return <h3 key={i} className="m-0 mt-4 font-display text-xl font-semibold uppercase leading-tight text-goya-paper sm:text-2xl">{b.texto}</h3>
          case 'cita':
            return (
              <blockquote key={i} className="m-0 my-2 border-l-4 border-goya-amber py-1 pl-6 font-display text-xl font-medium leading-snug text-goya-paper sm:text-2xl">
                <Linea texto={b.texto} />
              </blockquote>
            )
          case 'numeros':
            return <ol key={i} className="m-0 p-0">{b.items.map((x) => <Noticia key={x.n + x.texto} n={x.n} texto={x.texto} foto={fotoDe(x.texto)} />)}</ol>
          case 'lista':
            return (
              <ul key={i} className="m-0 flex flex-col gap-3 p-0">
                {b.items.map((x) => (
                  <li key={x} className={`relative m-0 list-none pl-7 ${TEXTO}`}>
                    <span aria-hidden="true" className="absolute left-0 top-[0.62em] h-2.5 w-2.5 bg-goya-amber" />
                    <Linea texto={x} />
                  </li>
                ))}
              </ul>
            )
          case 'aviso':
            return (
              <Reveal key={i} as="aside" className="goya-cut bg-[#0a1424] p-6 ring-1 ring-inset ring-goya-amber/40 sm:p-7" style={{ ['--cut' as string]: '18px' }}>
                <Placa className="text-base sm:text-lg">{b.etiqueta}</Placa>
                <p className="m-0 mt-4 text-lg leading-relaxed !text-goya-paper"><Linea texto={b.texto} /></p>
              </Reveal>
            )
          case 'fuentes':
            return (
              <div key={i} className="flex flex-wrap items-baseline gap-x-4 gap-y-2 text-sm">
                <span className="font-semibold !text-slate-200">{b.ligas.length === 1 ? 'Fuente' : 'Fuentes'}</span>
                {b.ligas.map((f) => (
                  <a key={f.url} href={safeHref(f.url)} target="_blank" rel="noopener noreferrer" className="text-slate-300 underline decoration-goya-amber/50 underline-offset-4 hover:text-goya-amber">{f.nombre}</a>
                ))}
              </div>
            )
          case 'codigo':
            return <CodeBlock key={i} code={b.codigo} language={b.lenguaje} showLineNumbers />
          case 'nota':
            return <p key={i} className="m-0 text-sm leading-relaxed !text-slate-400">{b.texto}</p>
          default: {
            const foto = fotoDe(b.texto)
            return (
              <React.Fragment key={i}>
                {foto && (
                  <figure className="m-0">
                    <div className="goya-cut relative aspect-[16/9] overflow-hidden" style={{ ['--cut' as string]: '18px' }}>
                      <FotoPixel src={foto.imagen} alt={foto.alt} />
                    </div>
                    <Credito credito={foto.credito} className="mt-2" />
                  </figure>
                )}
                <p className={`m-0 ${TEXTO}`}><Linea texto={b.texto} /></p>
              </React.Fragment>
            )
          }
        }
      })}
    </div>
  )
}

export default BlogContent
