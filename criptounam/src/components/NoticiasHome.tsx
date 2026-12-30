import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import type { NewsletterEntryItem } from '../data/newsletterData'
import Reveal from './Reveal'

const fechaLarga = (f: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(f)
    ? new Date(`${f}T12:00:00`).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' })
    : f

/** Foto con el tratamiento de la casa: tinte marino, retícula y esquinas de píxel. */
const Foto: React.FC<{ src: string; alt?: string; className?: string; ancho: number; alto: number }> = ({ src, alt = '', className = '', ancho, alto }) => (
  <span className={`relative block overflow-hidden bg-[#112441] ${className}`}>
    <img src={src} alt={alt} width={ancho} height={alto} loading="lazy" decoding="async" className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]" />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
      style={{
        backgroundImage:
          'repeating-linear-gradient(to right,rgba(142,194,255,.16) 0 1px,transparent 1px 28px),repeating-linear-gradient(to bottom,rgba(142,194,255,.16) 0 1px,transparent 1px 28px),linear-gradient(200deg,rgba(32,68,121,.12),rgba(13,28,52,.62))',
      }}
    />
    <span
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 left-0 h-7 w-7 bg-goya-amber"
      style={{ clipPath: 'polygon(0 0,33% 0,33% 33%,66% 33%,66% 66%,100% 66%,100% 100%,0 100%)' }}
    />
  </span>
)

/** La edición más reciente en grande, con sus noticias, y las dos anteriores. */
const NoticiasHome: React.FC<{ noticias: NewsletterEntryItem[] }> = ({ noticias }) => {
  const [principal, ...resto] = noticias
  if (!principal) return null
  const url = `/newsletter/${principal.id}`
  const destacadas = principal.destacadas ?? []
  const creditos = [principal.credito, ...destacadas.map((d) => d.credito)].filter((c): c is NonNullable<typeof c> => !!c)

  return (
    <div>
      <Reveal as="article" delay={160} className="goya-panel goya-panel-lit" style={{ ['--cut' as string]: '22px' }}>
        <div className={destacadas.length ? 'grid lg:grid-cols-[1.45fr_1fr]' : ''}>
          <Link to={url} className="group flex flex-col no-underline">
            <Foto src={principal.imagen} alt={principal.imagenAlt} ancho={1280} alto={800} className="aspect-[16/10] lg:aspect-auto lg:min-h-[400px] lg:flex-1" />
            <span className="block p-6 sm:p-9">
              <span className="block text-sm text-goya-amber">{fechaLarga(principal.fecha)}</span>
              <span className="mt-3 block font-display text-3xl uppercase leading-[1.02] text-goya-paper sm:text-4xl">{principal.titulo}</span>
              {principal.imagenPie && <span className="mt-4 block text-base leading-relaxed text-slate-200">{principal.imagenPie}</span>}
              <span className="mt-5 inline-flex items-center gap-2 text-[15px] font-semibold text-goya-amber">
                Leer la edición <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
              </span>
            </span>
          </Link>
          {destacadas.length > 0 && (
            <div className="border-t border-goya-amber/20 p-6 sm:p-9 lg:flex lg:flex-col lg:border-l lg:border-t-0">
              <h3 className="m-0 mb-2 font-display text-xl uppercase text-goya-paper">En esta edición</h3>
              {destacadas.map((d) => (
                <Link key={d.titulo} to={url} className="group flex items-center gap-5 border-t border-goya-amber/15 py-5 no-underline first-of-type:border-t-0 lg:flex-1">
                  <Foto src={d.imagen} alt={d.alt} ancho={480} alto={360} className="aspect-[4/3] w-32 shrink-0 sm:w-40" />
                  <span className="min-w-0">
                    <span className="block text-[13px] text-goya-amber">{d.lugar}</span>
                    <span className="mt-1 block text-[15px] font-semibold leading-snug text-goya-paper transition-colors duration-300 group-hover:text-goya-amber sm:text-base">{d.titulo}</span>
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </Reveal>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        {resto.map((n, i) => (
          <Reveal key={n.id} as="article" delay={160 + i * 100} className="h-full">
            <Link to={`/newsletter/${n.id}`} className="group grid h-full border border-goya-amber/20 bg-[#0a1424]/70 no-underline transition-colors duration-300 hover:border-goya-amber sm:grid-cols-[1fr_1.15fr]">
              <Foto src={n.imagen} alt={n.imagenAlt} ancho={1280} alto={720} className="aspect-[16/9] sm:aspect-auto sm:min-h-[200px]" />
              <span className="flex flex-col justify-center p-6">
                <span className="block text-[13px] text-goya-amber">{fechaLarga(n.fecha)}</span>
                <span className="mt-2 block text-base font-semibold leading-snug text-goya-paper transition-colors duration-300 group-hover:text-goya-amber">{n.titulo}</span>
              </span>
            </Link>
          </Reveal>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-10 gap-y-4">
        {creditos.length > 0 && (
          <p className="m-0 max-w-3xl text-xs leading-relaxed text-slate-400">
            Fotos, recortadas:{' '}
            {creditos.map((c, i) => (
              <React.Fragment key={c.url}>
                {i > 0 && ' · '}
                <a href={c.url} target="_blank" rel="noopener noreferrer" className="text-slate-300 underline underline-offset-2">{c.autor}</a>
                {c.licencia && (
                  <> (<a href={c.licenciaUrl} target="_blank" rel="noopener noreferrer" className="text-slate-300 underline underline-offset-2">{c.licencia}</a>)</>
                )}
              </React.Fragment>
            ))}
          </p>
        )}
        <Link to="/newsletter" className="inline-flex items-center gap-2 text-[15px] font-semibold text-goya-amber no-underline">
          Ver todas las noticias <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  )
}

export default NoticiasHome
