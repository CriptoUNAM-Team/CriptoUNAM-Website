import React, { useEffect, useState } from 'react'
import { useMotionValue, useReducedMotion } from 'framer-motion'
import EscenaCubos, { type Encuadre } from './hub/EscenaCubos'
import { Pixel } from './hub/Pixel'
import type { Forma } from './hub/formas'

type Props = {
  /** Una figura por sección. Debe conservar la referencia: si cambia, la escena se rearma. */
  figuras: Forma[]
  secciones: { id: string; titulo: string }[]
}

/** Píxeles de scroll que tarda una figura en volverse la siguiente. */
const VIAJE = 420

/** Barra lateral de lectura: la figura de cubos y el índice siguen a la sección que se está leyendo. */
const IndiceCubos: React.FC<Props> = ({ figuras, secciones }) => {
  const p = useMotionValue(0)
  const quieto = useReducedMotion()
  const [activa, setActiva] = useState(0)
  const encuadre = React.useMemo<Encuadre[]>(() => figuras.map(() => [0.5, 0.48, 1.3]), [figuras])

  useEffect(() => {
    let cuadro = 0
    const medir = () => {
      const linea = window.innerHeight * 0.45
      let v = 0
      secciones.forEach((s, i) => {
        const nodo = i ? document.getElementById(s.id) : null
        if (nodo) v += Math.min(1, Math.max(0, (linea + VIAJE / 2 - nodo.getBoundingClientRect().top) / VIAJE))
      })
      p.set(v)
      setActiva(Math.round(v))
    }
    const alMover = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(medir)
    }
    medir()
    window.addEventListener('scroll', alMover, { passive: true })
    window.addEventListener('resize', alMover)
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', alMover)
      window.removeEventListener('resize', alMover)
    }
  }, [secciones, p])

  return (
    <div className="sticky top-24">
      <div aria-hidden="true" className="relative h-[min(320px,40vh)]">
        {quieto ? (
          <Pixel mapa={figuras[activa]} className="absolute left-1/2 top-1/2 h-2/3 -translate-x-1/2 -translate-y-1/2" />
        ) : (
          <EscenaCubos formas={figuras} progreso={p} ancho={encuadre} celular={encuadre} className="absolute inset-0" />
        )}
      </div>
      <nav aria-label="En esta edición" className="mt-4">
        <ol className="m-0 flex flex-col p-0">
          {secciones.map((s, i) => (
            <li key={s.id} className="m-0 list-none">
              <a
                href={`#${s.id}`}
                aria-current={i === activa ? 'location' : undefined}
                className={`block border-l-4 py-2 pl-4 text-[15px] leading-snug no-underline transition-colors duration-300 hover:text-goya-amber ${i === activa ? 'border-goya-amber font-semibold text-goya-paper' : 'border-white/10 text-slate-400'}`}
              >
                {s.titulo}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}

export default IndiceCubos
