import React, { useEffect, useRef, useState } from 'react'
import { goyaReducedMotion } from '../../lib/goyaAnime'

type Props = {
  src: string
  alt: string
  /** `object-position`; el lienzo recorta igual que la imagen. */
  foco?: string
  /** Retraso antes de enfocar, para escalonar un mosaico. */
  delay?: number
  className?: string
}

/** Columnas de píxeles de cada paso, de bloques grandes a casi nítido. */
const PASOS = [8, 14, 24, 44, 80]
const MS_PASO = 110

/**
 * Una foto que se arma en píxeles, como la G del cartel: entra en bloques
 * grandes y se enfoca en cinco pasos. El lienzo solo tapa la imagen mientras
 * dura el efecto; con reduced-motion, o si algo falla, se ve la foto directa.
 * Ocupa todo su contenedor, que debe tener posición y tamaño.
 */
const FotoPixel: React.FC<Props> = ({ src, alt, foco = '50% 50%', delay = 0, className = '' }) => {
  const img = useRef<HTMLImageElement>(null)
  const lienzo = useRef<HTMLCanvasElement>(null)
  const [lista, setLista] = useState(goyaReducedMotion)

  useEffect(() => {
    const foto = img.current
    const c = lienzo.current
    const ctx = c?.getContext('2d')
    if (goyaReducedMotion() || !foto || !c || !ctx || !('IntersectionObserver' in window)) {
      setLista(true)
      return
    }
    setLista(false)
    let timer = 0

    const paso = (i: number) => {
      const { offsetWidth: w, offsetHeight: h } = foto
      const { naturalWidth: nw, naturalHeight: nh } = foto
      if (i >= PASOS.length || !w || !h || !nw) {
        setLista(true)
        return
      }
      // Mismo recorte que `object-fit: cover` con su `object-position`.
      const [fx, fy] = foco.split(' ').map((v) => parseFloat(v) / 100)
      const escala = Math.max(w / nw, h / nh)
      const [sw, sh] = [w / escala, h / escala]
      c.width = PASOS[i]
      c.height = Math.max(1, Math.round((PASOS[i] * h) / w))
      ctx.drawImage(foto, (nw - sw) * fx, (nh - sh) * fy, sw, sh, 0, 0, c.width, c.height)
      timer = window.setTimeout(() => paso(i + 1), MS_PASO)
    }

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        foto
          .decode()
          .then(() => {
            timer = window.setTimeout(() => paso(0), delay)
          })
          .catch(() => setLista(true))
      },
      { threshold: 0.15 }
    )
    io.observe(foto)
    return () => {
      io.disconnect()
      window.clearTimeout(timer)
    }
  }, [src, foco, delay])

  return (
    <>
      <img
        ref={img}
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={`absolute inset-0 h-full w-full object-cover ${className}`}
        style={{ objectPosition: foco, opacity: lista ? 1 : 0 }}
      />
      <canvas
        ref={lienzo}
        width={1}
        height={1}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ imageRendering: 'pixelated', display: lista ? 'none' : 'block' }}
      />
    </>
  )
}

export default FotoPixel
