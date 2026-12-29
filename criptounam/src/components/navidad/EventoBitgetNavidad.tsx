import React, { useState } from 'react'
import ActivacionNavidad, { ACTIVACION } from './ActivacionNavidad'
import { useAnimacionActiva } from '../../hooks/useAnimacionActiva'
import '../../styles/navidad.css'

/** Copos fijos (sin azar en el render): posición, tamaño, duración y desfase. */
const COPOS = Array.from({ length: 18 }, (_, i) => ({
  izq: (i * 37) % 100,
  lado: 2 + (i % 3) * 2,
  dur: 9 + ((i * 7) % 8),
  retraso: -((i * 1.9) % 14),
  deriva: ((i % 5) - 2) * 14,
}))

/**
 * Franja de los kits de merch de Bitget. Es lo único que queda del bloque
 * navideño: el taller y la posada ya pasaron. Desaparece sola en
 * `ACTIVACION.ocultar`.
 */
const EventoBitgetNavidad: React.FC = () => {
  const { activa, ref } = useAnimacionActiva<HTMLElement>()
  const [oculta] = useState(() => Date.now() >= ACTIVACION.ocultar)
  if (oculta) return null

  return (
    <section
      ref={ref}
      id="bitget-navidad"
      aria-labelledby="bitget-navidad-titulo"
      className={`nv-escena goya-anchor relative overflow-hidden ${activa ? '' : 'nv-quieto'}`}
    >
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
      <div className="relative mx-auto w-full max-w-[1500px] px-5 py-12 sm:px-8 md:px-12 md:py-16">
        <ActivacionNavidad activa={activa} />
      </div>
    </section>
  )
}

export default EventoBitgetNavidad
