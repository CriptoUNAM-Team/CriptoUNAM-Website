import React, { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { RANGOS } from '../../data/hub'
import { PERSONA } from './persona'
import { Pixel } from './Pixel'

/** Bloques por columna: cada rango pide más que el anterior. */
const ALTOS = [2, 4, 7, 11]
const TOTAL = ALTOS.reduce((a, b) => a + b, 0)
const PASO = 24

const Bloque: React.FC<{ n: number; p: MotionValue<number>; fijo: boolean }> = ({ n, p, fijo }) => {
  const opacity = useTransform(p, [n / TOTAL, (n + 1) / TOTAL], [0.1, 1])
  return <motion.span style={{ opacity: fijo ? 1 : opacity, height: PASO - 4 }} className="block bg-goya-amber" />
}

/** La escalera se prende bloque por bloque y alguien la va subiendo. */
const Rangos: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const fijo = !!useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.55'] })

  // Llega a la cima de cada columna cuando se prende su último bloque.
  const fin = ALTOS.map((_, i) => ALTOS.slice(0, i + 1).reduce((a, b) => a + b, 0) / TOTAL)
  const t = [0, fin[0], fin[0] + 0.03, fin[1], fin[1] + 0.03, fin[2], fin[2] + 0.03, fin[3]]
  const left = useTransform(p, t, [12.5, 12.5, 37.5, 37.5, 62.5, 62.5, 87.5, 87.5].map((x) => `${x}%`))
  const bottom = useTransform(p, t, ALTOS.flatMap((a) => [0, a * PASO]))

  return (
    <div>
      <div ref={ref} className="relative grid h-[350px] grid-cols-4 items-end gap-2 sm:gap-4" aria-hidden="true">
        {ALTOS.map((alto, i) => {
          const base = ALTOS.slice(0, i).reduce((a, b) => a + b, 0)
          return (
            <span key={i} className="flex flex-col-reverse gap-1">
              {Array.from({ length: alto }, (_, n) => <Bloque key={n} n={base + n} p={p} fijo={fijo} />)}
            </span>
          )
        })}
        <motion.span style={fijo ? { left: '87.5%', bottom: ALTOS[3] * PASO } : { left, bottom }} className="absolute -ml-[21px] w-[42px]">
          <Pixel mapa={PERSONA} className="w-full" />
        </motion.span>
      </div>
      <ol className="m-0 mt-8 grid list-none gap-x-4 gap-y-10 p-0 sm:grid-cols-2 lg:grid-cols-4">
        {RANGOS.map((r) => (
          <li key={r.nombre}>
            <span className="block font-display text-2xl uppercase text-goya-paper xl:text-3xl">{r.nombre}</span>
            <span className="mt-1 block text-base font-semibold text-goya-amber">{r.xp}</span>
            <span className="mt-4 block text-[15px] leading-relaxed text-slate-200">{r.requisito}</span>
            <span className="mt-3 block text-[15px] leading-relaxed text-slate-300"><b className="text-goya-paper">Abre:</b> {r.abre}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export default Rangos
