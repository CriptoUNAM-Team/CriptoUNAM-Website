import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Maximize2, X } from 'lucide-react'
import { CAPITULOS_GOYA, fotoGoyaGrande, fotoGoyaMedia } from '../../../data/fotosGoya'
import FotoPixel from '../../goya/FotoPixel'
import Reveal from '../../Reveal'
import Seccion from '../../goya/Seccion'

const TODAS = CAPITULOS_GOYA.flatMap((c) => c.fotos.map((f) => ({ ...f, capitulo: c.titulo })))

const BOTON_VISOR =
  'goya-cut flex shrink-0 items-center justify-center border border-goya-amber/50 bg-goya-void/80 text-goya-paper transition-colors duration-300 hover:border-goya-amber hover:text-goya-amber'
const estiloBoton = { ['--cut' as string]: '7px', width: 44, height: 44, padding: 0 }

/**
 * Visor a pantalla completa. Usa `<dialog>` nativo: el foco atrapado, Escape y
 * la capa superior los pone el navegador. Las flechas pasan por todas las
 * fotos, también las de otros capítulos.
 */
const Visor: React.FC<{ indice: number; ir: (k: number) => void; cerrar: () => void }> = ({ indice, ir, cerrar }) => {
  const ref = useRef<HTMLDialogElement>(null)
  const inicioX = useRef<number | null>(null)
  const f = TODAS[indice]
  const mover = (d: number) => ir((indice + d + TODAS.length) % TODAS.length)

  useEffect(() => {
    ref.current?.showModal()
    const previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previo
    }
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label="Fotos de Goya Hack"
      onClose={cerrar}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') mover(-1)
        if (e.key === 'ArrowRight') mover(1)
      }}
      onTouchStart={(e) => {
        inicioX.current = e.touches[0].clientX
      }}
      onTouchEnd={(e) => {
        if (inicioX.current === null) return
        const d = e.changedTouches[0].clientX - inicioX.current
        inicioX.current = null
        if (Math.abs(d) > 50) mover(d > 0 ? -1 : 1)
      }}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none border-0 bg-[#010004]/95 p-0 text-goya-paper backdrop:bg-transparent"
    >
      <div className="pointer-events-none flex h-full flex-col gap-4 p-4 sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <p className="m-0 font-mono text-[11px] uppercase tracking-label text-goya-amber">
            {f.capitulo} · {String(indice + 1).padStart(2, '0')} / {TODAS.length}
          </p>
          <button
            type="button"
            aria-label="Cerrar"
            onClick={() => ref.current?.close()}
            className={`${BOTON_VISOR} pointer-events-auto`}
            style={estiloBoton}
          >
            <X size={18} />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 items-center justify-center">
          <img
            key={f.id}
            src={fotoGoyaGrande(f.id)}
            alt={f.pie}
            className="goya-foto-in pointer-events-auto max-h-full max-w-full object-contain"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <button type="button" aria-label="Foto anterior" onClick={() => mover(-1)} className={`${BOTON_VISOR} pointer-events-auto`} style={estiloBoton}>
            <ArrowLeft size={18} />
          </button>
          <p aria-live="polite" className="m-0 text-center text-sm text-slate-300">{f.pie}</p>
          <button type="button" aria-label="Foto siguiente" onClick={() => mover(1)} className={`${BOTON_VISOR} pointer-events-auto`} style={estiloBoton}>
            <ArrowRight size={18} />
          </button>
        </div>
      </div>
    </dialog>
  )
}

/** Memoria en fotos de GOYA HACK: cinco capítulos, mosaico y visor. */
const Memoria: React.FC = () => {
  const [cap, setCap] = useState(0)
  const [abierta, setAbierta] = useState<number | null>(null)
  const c = CAPITULOS_GOYA[cap]

  return (
    <Seccion
      id="memoria"
      rotulo="Memoria · edición 2026"
      titulo="Así se vivió"
      intro="Del primer curioso en el stand a la foto con los premios. Toca cualquier foto para verla completa."
    >
      <Reveal as="div" delay={100} className="overflow-x-auto pb-2">
        <div role="group" aria-label="Capítulos" className="flex min-w-max gap-2 lg:grid lg:min-w-0 lg:grid-cols-5">
          {CAPITULOS_GOYA.map((x, k) => {
            const activo = k === cap
            return (
              <button
                key={x.id}
                type="button"
                aria-pressed={activo}
                onClick={() => setCap(k)}
                className={`goya-cut flex items-baseline gap-3 border px-5 py-4 text-left transition-colors duration-300 ${
                  activo
                    ? 'border-goya-amber bg-goya-amber text-goya-void'
                    : 'border-goya-amber/30 bg-goya-void/60 text-goya-paper hover:border-goya-amber/70 hover:text-goya-amber'
                }`}
                style={{ ['--cut' as string]: '10px' }}
              >
                <span className={`font-mono text-[11px] ${activo ? 'text-goya-void' : 'text-goya-amber'}`}>{String(k + 1).padStart(2, '0')}</span>
                <span className={`whitespace-nowrap font-display text-lg uppercase leading-none tracking-wide ${activo ? 'text-goya-void' : ''}`}>{x.titulo}</span>
              </button>
            )
          })}
        </div>
      </Reveal>

      <p aria-live="polite" className="mb-0 mt-6 max-w-2xl text-sm leading-relaxed text-slate-300 md:text-base">{c.bajada}</p>

      <ul key={c.id} className="m-0 mt-6 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-4 md:gap-4">
        {c.fotos.map((f, k) => (
          <li key={f.id} className={k === 0 ? 'col-span-2 md:row-span-2' : ''}>
            <button
              type="button"
              aria-label={`Ampliar: ${f.pie}`}
              onClick={() => setAbierta(TODAS.findIndex((t) => t.id === f.id))}
              className={`goya-cut group relative block w-full overflow-hidden bg-goya-navy ${
                k === 0 ? 'aspect-[3/2] md:aspect-auto md:h-full' : 'aspect-[4/3]'
              }`}
              style={{ ['--cut' as string]: k === 0 ? '22px' : '12px', padding: 0, border: 0, borderRadius: 0 }}
            >
              <FotoPixel
                src={k === 0 ? fotoGoyaGrande(f.id) : fotoGoyaMedia(f.id)}
                alt=""
                foco={f.foco}
                delay={k * 90}
                className="transition-transform duration-700 group-hover:scale-105"
              />
              <span className="pointer-events-none absolute inset-0 bg-goya-amber opacity-0 mix-blend-multiply transition-opacity duration-300 group-hover:opacity-40" />
              <span
                className="goya-cut absolute bottom-3 right-3 hidden h-9 w-9 items-center justify-center bg-goya-amber text-goya-void opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 md:flex"
                style={{ ['--cut' as string]: '6px' }}
              >
                <Maximize2 size={15} />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {abierta !== null && <Visor indice={abierta} ir={setAbierta} cerrar={() => setAbierta(null)} />}

      <style>{`
        .goya-foto-in { animation: goyaFotoIn 320ms cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes goyaFotoIn { from { opacity: 0; transform: scale(0.98); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .goya-foto-in { animation: none; } }
      `}</style>
    </Seccion>
  )
}

export default Memoria
