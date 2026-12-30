import React, { useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import EscenaCubos, { type Encuadre } from './EscenaCubos'
import { Pixel } from './Pixel'
import type { Forma } from './formas'

export type Parada = { id: string; nombre: string; lema: string; texto: string; entregas: string[]; iconos: string[][] }

const ANCHO: Encuadre[] = [[0.75, 0.5, 0.56], [0.72, 0.5, 0.62], [0.28, 0.5, 0.66], [0.72, 0.5, 0.64]]
const CELULAR: Encuadre[] = [[0.5, 0.275, 0.5], [0.5, 0.28, 0.52], [0.5, 0.285, 0.52], [0.5, 0.28, 0.52]]
/** La portada y tres paradas: los encuadres de arriba van en ese orden. */
const PASOS = 3

/** Placa ámbar achaflanada, la misma del manifiesto de la portada. */
export const Placa: React.FC<{ className?: string; children: React.ReactNode }> = ({ className = '', children }) => (
  <span className={`goya-cut inline-block bg-goya-amber px-[0.6em] pb-[0.28em] pt-[0.32em] font-display font-semibold uppercase leading-[1.05] !text-goya-void ${className}`} style={{ ['--cut' as string]: '9px' }}>
    {children}
  </span>
)

const Letra: React.FC<{ i: number; n: number; p: MotionValue<number>; children: string }> = ({ i, n, p, children }) => {
  const y = useTransform(p, [i - 0.44 + n * 0.012, i - 0.3 + n * 0.012], ['110%', '0%'])
  const color = useTransform(p, [i - 0.3 + n * 0.012, i - 0.2 + n * 0.012], ['#E9AF3C', '#EAF1FB'])
  return <motion.span style={{ y, color }} className="inline-block">{children}</motion.span>
}

/** Nombre de la escuela: llena el ancho de su columna y sube letra por letra. */
const Titulo: React.FC<{ i: number; p: MotionValue<number>; texto: string }> = ({ i, p, texto }) => (
  <h2
    aria-label={texto}
    className="m-0 overflow-hidden whitespace-nowrap font-display font-bold uppercase leading-[0.9] tracking-[-0.03em] [font-size:min(calc(88vw/var(--em)),72px)] lg:[font-size:min(calc(40vw/var(--em)),calc(600px/var(--em)))]"
    style={{ ['--em' as string]: texto.length * 0.68 }}
  >
    {[...texto].map((l, n) => <Letra key={n} i={i} n={n} p={p}>{l === ' ' ? '\u00a0' : l}</Letra>)}
  </h2>
)

const Entrega: React.FC<{ i: number; n: number; p: MotionValue<number>; icono: string[]; texto: string }> = ({ i, n, p, icono, texto }) => {
  const x = useTransform(p, [i - 0.4 + n * 0.05, i - 0.24 + n * 0.05], [-60, 0])
  const opacity = useTransform(p, [i - 0.4 + n * 0.05, i - 0.24 + n * 0.05], [0, 1])
  return (
    <motion.li style={{ x, opacity }} className="flex items-center gap-4 border-t border-goya-amber/30 py-2 lg:gap-5 lg:py-3 lg:[@media(max-height:720px)]:py-1">
      <span className="grid h-9 w-9 shrink-0 place-items-center bg-[#0a1424] ring-1 ring-goya-amber/50 lg:h-12 lg:w-12">
        <Pixel mapa={icono} className="w-[22px] lg:w-[30px]" />
      </span>
      <span className="font-display text-base font-medium uppercase leading-tight !text-goya-paper lg:text-xl">{texto}</span>
    </motion.li>
  )
}

/** Texto que solo se ve (y solo se puede tocar) mientras su figura está armada. */
const Panel: React.FC<{ i: number; p: MotionValue<number>; className: string; children: React.ReactNode }> = ({ i, p, className, children }) => {
  const paradas = [i - 0.46, i - 0.24, i + 0.24, i + 0.46]
  const opacity = useTransform(p, paradas, i === 0 ? [1, 1, 1, 0] : i === PASOS ? [0, 1, 1, 1] : [0, 1, 1, 0])
  const y = useTransform(p, paradas, i === 0 ? [0, 0, 0, -70] : i === PASOS ? [70, 0, 0, 0] : [70, 0, 0, -70])
  const visibility = useTransform(opacity, (o) => (o < 0.02 ? 'hidden' : 'visible'))
  return (
    <motion.div style={{ opacity, y, visibility }} className={`absolute inset-x-5 bottom-28 sm:inset-x-8 md:inset-x-12 lg:bottom-auto lg:top-1/2 ${className}`}>
      <div className="lg:-translate-y-1/2">{children}</div>
    </motion.div>
  )
}

const Boton: React.FC<{ i: number; p: MotionValue<number>; nombre: string; ir: () => void }> = ({ i, p, nombre, ir }) => {
  const lleno = useTransform(p, [i - 1, i], [0, 1])
  return (
    <button type="button" onClick={ir} className="cursor-pointer border-0 bg-transparent p-0 text-left font-sans text-sm normal-case tracking-normal text-slate-200 hover:text-goya-amber">
      <span className="mb-2 block h-1 w-28 bg-white/15">
        <motion.span style={{ scaleX: lleno }} className="block h-full origin-left bg-goya-amber" />
      </span>
      {nombre}
    </button>
  )
}

type Props = {
  portada: React.ReactNode
  /** Una figura para la portada y una por parada. Constante de módulo: si cambia, la escena se rearma. */
  formas: Forma[]
  paradas: Parada[]
  /** Dónde y de qué tamaño va cada figura en pantalla ancha. También constante. */
  ancho?: Encuadre[]
}

/**
 * Portada con scroll del Hub y de Goya Hack: la escena se queda fija y los
 * cubos pasan de una figura a la siguiente mientras bajas.
 */
const Recorrido: React.FC<Props> = ({ portada, formas, paradas, ancho = ANCHO }) => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const p = useTransform(scrollYProgress, [0, 1], [0, PASOS])

  const ir = (i: number) => {
    const s = ref.current
    if (!s) return
    const arriba = s.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: arriba + (i / PASOS) * (s.offsetHeight - window.innerHeight), behavior: 'smooth' })
  }

  return (
    <section ref={ref} className="relative -mt-[70px] h-[470svh]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_60%_at_60%_42%,rgba(62,118,214,.34),transparent_72%)]" />
        <EscenaCubos formas={formas} progreso={p} ancho={ancho} celular={CELULAR} className="absolute inset-0" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#060d1a] via-[#060d1a]/85 to-transparent lg:hidden" />
        <div className="relative mx-auto h-full max-w-[1500px]">
          <Panel i={0} p={p} className="lg:right-[42%]">{portada}</Panel>
          {paradas.map((e, i) => (
            <Panel key={e.id} i={i + 1} p={p} className={i === 1 ? 'lg:left-[56%]' : 'lg:right-[56%]'}>
              <Titulo i={i + 1} p={p} texto={e.nombre} />
              <Placa className="mt-4 text-[17px] lg:mt-5 lg:text-[22px]">{e.lema}</Placa>
              <p className="m-0 mt-4 max-w-xl text-[15px] leading-relaxed text-slate-100 lg:mt-6 lg:text-lg">{e.texto}</p>
              <ul className="m-0 mt-4 max-w-xl list-none p-0 lg:mt-7 max-lg:[@media(max-height:680px)]:hidden">
                {e.entregas.map((x, n) => <Entrega key={x} i={i + 1} n={n} p={p} icono={e.iconos[n]} texto={x} />)}
              </ul>
            </Panel>
          ))}
          <div className="absolute bottom-10 left-12 hidden gap-6 lg:flex">
            {paradas.map((e, i) => <Boton key={e.id} i={i + 1} p={p} nombre={e.nombre} ir={() => ir(i + 1)} />)}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Recorrido
