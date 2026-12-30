import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { PASOS_CAPITULO } from '../../data/hub'

const Paso: React.FC<{ i: number; p: MotionValue<number>; fijo: boolean }> = ({ i, p, fijo }) => {
  const paso = PASOS_CAPITULO[i]
  const en = i / PASOS_CAPITULO.length
  const opacity = useTransform(p, [en, en + 0.1], [0.3, 1])
  const lleno = useTransform(p, [en, en + 0.06], [0, 1])
  const tinta = useTransform(lleno, [0, 1], ['#EAF1FB', '#0B0B0B'])
  return (
    <motion.li style={fijo ? undefined : { opacity }} className="relative flex gap-7 pb-16 last:pb-0">
      <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center border-2 border-goya-amber bg-[#0a1424]">
        <motion.span aria-hidden="true" style={fijo ? undefined : { scale: lleno }} className="absolute inset-0 bg-goya-amber" />
        <motion.span style={{ color: fijo ? '#0B0B0B' : tinta }} className="relative font-display text-xl font-semibold">{i + 1}</motion.span>
      </span>
      <span className="pt-1.5">
        <span className="block font-display text-2xl uppercase leading-tight text-goya-paper sm:text-3xl">{paso.titulo}</span>
        <span className="mt-2 block max-w-md text-base leading-relaxed text-slate-200">{paso.texto}</span>
      </span>
    </motion.li>
  )
}

/** Los pasos para abrir capítulo, con una línea que se dibuja al bajar. */
const PasosCapitulo: React.FC = () => {
  const ref = useRef<HTMLOListElement>(null)
  const fijo = !!useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.6'] })
  return (
    <ol ref={ref} className="relative m-0 list-none p-0">
      <li aria-hidden="true" className="absolute bottom-10 left-[23px] top-4 w-0.5 bg-goya-amber/20">
        <motion.span style={fijo ? undefined : { scaleY: scrollYProgress }} className="block h-full w-full origin-top bg-goya-amber" />
      </li>
      {PASOS_CAPITULO.map((p, i) => <Paso key={p.titulo} i={i} p={scrollYProgress} fijo={fijo} />)}
    </ol>
  )
}

export default PasosCapitulo
