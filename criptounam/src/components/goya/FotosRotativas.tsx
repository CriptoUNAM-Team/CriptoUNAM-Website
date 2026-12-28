import React, { useEffect, useRef, useState } from 'react'
import FotoPixel from './FotoPixel'
import { goyaReducedMotion } from '../../lib/goyaAnime'
import { fotoGoyaMedia, type FotoGoya } from '../../data/fotosGoya'

const DURACION = 4200

/**
 * Fotos que se relevan en píxeles: la nueva se arma encima de la anterior.
 * Solo avanza mientras se ve y sin el puntero encima; con reduced-motion se
 * cambia a mano con los cuadros de abajo.
 */
const FotosRotativas: React.FC<{ fotos: FotoGoya[]; className?: string }> = ({ fotos, className = '' }) => {
  const raiz = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const [previa, setPrevia] = useState<number | null>(null)
  const [enVista, setEnVista] = useState(false)
  const [pausa, setPausa] = useState(false)

  const ir = (k: number) => {
    if (k === i) return
    setPrevia(i)
    setI(k)
  }

  useEffect(() => {
    if (!raiz.current || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => setEnVista(e.isIntersecting), { threshold: 0.3 })
    io.observe(raiz.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!enVista || pausa || goyaReducedMotion()) return
    const sig = (i + 1) % fotos.length
    const precarga = new Image()
    precarga.src = fotoGoyaMedia(fotos[sig].id)
    const t = window.setTimeout(() => {
      setPrevia(i)
      setI(sig)
    }, DURACION)
    return () => window.clearTimeout(t)
  }, [i, enVista, pausa, fotos])

  const f = fotos[i]
  return (
    <div
      ref={raiz}
      className={`goya-cut relative overflow-hidden bg-goya-navy ${className}`}
      style={{ ['--cut' as string]: '20px' }}
      onMouseEnter={() => setPausa(true)}
      onMouseLeave={() => setPausa(false)}
      onFocus={() => setPausa(true)}
      onBlur={() => setPausa(false)}
    >
      {previa !== null && (
        <img
          src={fotoGoyaMedia(fotos[previa].id)}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: fotos[previa].foco }}
        />
      )}
      <FotoPixel key={f.id} src={fotoGoyaMedia(f.id)} alt={f.pie} foco={f.foco} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#010004]/85 via-transparent to-transparent" />
      <div className="absolute inset-x-5 bottom-3 flex items-center justify-between gap-4 sm:inset-x-7 sm:bottom-4">
        <p className="m-0 font-mono text-[10px] uppercase leading-relaxed tracking-label text-goya-paper sm:text-[11px]">{f.pie}</p>
        <div className="flex shrink-0">
          {fotos.map((x, k) => (
            <button
              key={x.id}
              type="button"
              aria-label={`Foto ${k + 1} de ${fotos.length}`}
              aria-current={k === i}
              onClick={() => ir(k)}
              className="flex items-center justify-center"
              style={{ width: 24, height: 32, padding: 0, background: 'none', border: 0 }}
            >
              <span className={`block h-2 w-2 transition-colors ${k === i ? 'bg-goya-amber' : 'bg-white/40'}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

export default FotosRotativas
