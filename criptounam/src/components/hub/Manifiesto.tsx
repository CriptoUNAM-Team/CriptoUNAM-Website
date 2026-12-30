import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { MANIFIESTO } from '../../data/hub'

const Linea: React.FC<{ titulo: string; texto: string; fijo: boolean }> = ({ titulo, texto, fijo }) => {
  const ref = useRef<HTMLLIElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.95', 'end 0.12'] })
  const opacity = useTransform(scrollYProgress, [0, 0.36, 0.7, 1], [0.12, 1, 1, 0.25])
  const x = useTransform(scrollYProgress, [0, 0.4], [60, 0])
  const color = useTransform(scrollYProgress, [0.36, 0.46, 0.6, 0.72], ['#EAF1FB', '#E9AF3C', '#E9AF3C', '#EAF1FB'])
  return (
    <motion.li ref={ref} style={fijo ? undefined : { opacity }} className="grid gap-3 border-t border-goya-amber/25 py-8 lg:grid-cols-[2.1fr_1fr] lg:items-center lg:gap-16 lg:py-10">
      <motion.span style={fijo ? { color: '#EAF1FB' } : { x, color }} className="block font-display text-[clamp(1.55rem,3.7vw,3.4rem)] font-semibold uppercase leading-[1.04]">
        {titulo}
      </motion.span>
      <span className="block max-w-md text-[15px] leading-relaxed text-slate-200 lg:text-base">{texto}</span>
    </motion.li>
  )
}

/** El manifiesto en grande: la línea que vas leyendo se enciende. */
const Manifiesto: React.FC = () => {
  const fijo = !!useReducedMotion()
  return <ol className="m-0 list-none overflow-x-clip p-0">{MANIFIESTO.map((m) => <Linea key={m.titulo} {...m} fijo={fijo} />)}</ol>
}

export default Manifiesto
