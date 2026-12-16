import React from 'react'
import PixelColor from './PixelColor'
import { BITMAP_ARBOL, PALETA_ARBOL } from './bitmapsNavidad'
import '../../styles/navidad.css'

/**
 * Las piezas de la escena navideña de la portada (EventoBitgetNavidad) sueltas,
 * para reusarlas en la rifa: nieve en cuadritos, guirnalda y el árbol con el
 * emblema de estrella. Todas se pausan con `.nv-quieto` en un ancestro.
 */

const COPOS = Array.from({ length: 34 }, (_, i) => ({
  izq: (i * 37) % 100,
  lado: 2 + (i % 3) * 2,
  dur: 9 + ((i * 7) % 8),
  retraso: -((i * 1.9) % 14),
  deriva: ((i % 5) - 2) * 14,
}))

export const Nieve: React.FC = () => (
  <div aria-hidden="true" className="pointer-events-none absolute inset-0">
    {COPOS.map((c, i) => (
      <span
        key={i}
        className="nv-copo"
        style={
          {
            left: `${c.izq}%`,
            width: c.lado,
            animationDuration: `${c.dur}s`,
            animationDelay: `${c.retraso}s`,
            '--deriva': `${c.deriva}px`,
          } as React.CSSProperties
        }
      />
    ))}
  </div>
)

const FOCOS = Array.from({ length: 28 }, (_, i) => i)

export const Guirnalda: React.FC = () => (
  <div aria-hidden="true" className="nv-guirnalda">
    {FOCOS.map((i) => (
      <span key={i} className={`nv-foco nv-foco--${i % 4}`} style={{ animationDelay: `${(i % 4) * 0.4}s` }} />
    ))}
  </div>
)

export const ArbolCriptoUNAM: React.FC<{ className?: string; sello?: React.ReactNode }> = ({
  className = '',
  sello,
}) => (
  <div className={`relative mx-auto w-full ${className}`}>
    <div aria-hidden="true" className="nv-halo" />
    <div className="relative">
      <div className="nv-estrella">
        <img src="/images/emblema-criptounam.png" alt="" width={292} height={292} className="h-full w-full" />
      </div>
      <PixelColor
        bitmap={BITMAP_ARBOL}
        paleta={PALETA_ARBOL}
        titulo="Árbol de Navidad en pixel art con el emblema de CriptoUNAM"
        clases={{ '1': 'nv-luz', '2': 'nv-luz', '3': 'nv-luz', '4': 'nv-luz' }}
        className="relative -mt-[2%] block h-auto w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
      />
    </div>
    {sello && (
      <p className="nv-sello font-display uppercase" aria-hidden="true">
        {sello}
      </p>
    )}
  </div>
)
