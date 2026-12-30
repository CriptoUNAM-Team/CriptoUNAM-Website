import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import Reveal from './Reveal'
import Seccion from './goya/Seccion'

const WORKSPACE = 'https://criptounam-workspace.vercel.app'

/** Con `false` solo se ve la imagen de CU; con `true`, el título y la entrada al workspace. */
const WORKSPACE_ABIERTO: boolean = false

const IMAGEN = (
  <img
    src="/images/campus/cu-campus.webp"
    alt="Ciudad Universitaria en pixel art: Biblioteca Central, Rectoría, Las Islas y las facultades"
    width={1600}
    height={832}
    loading="lazy"
    className="mx-auto block h-auto w-full max-w-[1280px]"
  />
)

/** Ciudad Universitaria en pixel art y, cuando esté abierto, la puerta al workspace. */
const CampusCU: React.FC = () => {
  if (!WORKSPACE_ABIERTO)
    return (
      <section id="campus" className="goya-anchor mx-auto w-full max-w-[1500px] px-5 py-16 sm:px-8 md:px-12 md:py-24">
        <Reveal as="div" variante="scale" delay={100}>
          {IMAGEN}
        </Reveal>
      </section>
    )

  return (
    <Seccion
      id="campus"
      centrado
      rotulo="Workspace"
      titulo={
        <>
          CU también <span className="text-goya-amber">vive aquí</span>
        </>
      }
      intro="Camina con tu avatar, platica con quien tengas cerca y entra a los eventos de la comunidad."
    >
      <div className="-mt-6 flex justify-center md:-mt-12">
        <a
          href={WORKSPACE}
          target="_blank"
          rel="noopener noreferrer"
          className="goya-cut inline-flex items-center gap-2 bg-goya-amber px-7 py-3.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void no-underline transition-colors duration-300 hover:bg-goya-paper"
          style={{ ['--cut' as string]: '9px' }}
        >
          Entrar al workspace <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      <Reveal as="div" variante="scale" delay={100} className="mt-10">
        <a href={WORKSPACE} target="_blank" rel="noopener noreferrer" aria-label="Entrar al workspace de CriptoUNAM" className="block">
          {IMAGEN}
        </a>
      </Reveal>
    </Seccion>
  )
}

export default CampusCU
