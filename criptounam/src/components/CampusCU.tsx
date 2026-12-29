import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import Reveal from './Reveal'
import Seccion from './goya/Seccion'

const WORKSPACE = 'https://criptounam-workspace.vercel.app'

/** Con `false` el botón dice "Muy pronto" y nada enlaza al workspace. */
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

/** Ciudad Universitaria en pixel art y la puerta al workspace de la comunidad. */
const CampusCU: React.FC = () => (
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
      {WORKSPACE_ABIERTO ? (
        <a
          href={WORKSPACE}
          target="_blank"
          rel="noopener noreferrer"
          className="goya-cut inline-flex items-center gap-2 bg-goya-amber px-7 py-3.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void no-underline transition-colors duration-300 hover:bg-goya-paper"
          style={{ ['--cut' as string]: '9px' }}
        >
          Entrar al workspace <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      ) : (
        <span
          className="goya-cut inline-flex items-center border border-goya-amber/50 px-7 py-3.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber"
          style={{ ['--cut' as string]: '9px' }}
        >
          Workspace · muy pronto
        </span>
      )}
    </div>
    <Reveal as="div" variante="scale" delay={100} className="mt-10">
      {WORKSPACE_ABIERTO ? (
        <a href={WORKSPACE} target="_blank" rel="noopener noreferrer" aria-label="Entrar al workspace de CriptoUNAM" className="block">
          {IMAGEN}
        </a>
      ) : (
        IMAGEN
      )}
    </Reveal>
  </Seccion>
)

export default CampusCU
