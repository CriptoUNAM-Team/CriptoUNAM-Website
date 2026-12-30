import React, { useMemo, useRef } from 'react'
import { useScroll, useTransform } from 'framer-motion'
import EscenaCubos, { type Encuadre } from './EscenaCubos'
import { LETRAS, POLVO, type Forma } from './formas'

const ANCHO: Encuadre[] = [[0.5, 0.36, 0.8], [0.5, 0.4, 0.72]]
const CELULAR: Encuadre[] = [[0.5, 0.34, 0.7], [0.5, 0.36, 0.5]]

/** El polvo de cubos se junta y forma unas letras (HUB, si no se dicen otras) al llegar al final. */
const Cierre: React.FC<{ letras?: Forma; children: React.ReactNode }> = ({ letras = LETRAS, children }) => {
  const formas = useMemo(() => [POLVO, letras], [letras])
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end end'] })
  const p = useTransform(scrollYProgress, [0, 0.85], [0, 1])
  return (
    <section ref={ref} className="relative h-[190svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <EscenaCubos formas={formas} progreso={p} ancho={ANCHO} celular={CELULAR} className="absolute inset-0" />
        <div className="absolute inset-x-5 bottom-28 text-center lg:bottom-16">{children}</div>
      </div>
    </section>
  )
}

export default Cierre
