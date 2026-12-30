import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import type { MiHackathon } from '../../hooks/useMiHackathon'
import { BOTON_LINEA, CORTE } from '../hub/piezas'
import PixelG from '../goya/PixelG'

/** Solo enlaces https: los escribe la persona al subir su proyecto. */
const seguro = (u?: string | null) => (u && /^https:\/\//i.test(u) ? u : null)

/** Lo que hiciste en el hackathon, como una pieza más del perfil. */
const ProyectoHackathon: React.FC<{ mio: MiHackathon }> = ({ mio: { equipo, proyecto } }) => {
  const imagen = seguro(proyecto?.cover_url) || seguro(proyecto?.logo_url)
  const enlaces = proyecto
    ? ([['Código', proyecto.repo_url], ['Demo', proyecto.demo_url], ['Video', proyecto.video_url], ['Presentación', proyecto.slides_url]] as const).filter(([, u]) => seguro(u))
    : []
  return (
    <div className="goya-panel">
      <div className="grid lg:grid-cols-[1fr_1.6fr]">
        <div className="relative grid min-h-[190px] place-items-center overflow-hidden bg-[#0a1424]">
          {imagen ? <img src={imagen} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover" /> : <PixelG className="w-24 text-goya-amber" />}
          <span className="absolute left-0 top-0 bg-goya-amber px-4 py-2 font-display text-sm uppercase !text-goya-void">Goya Hack 2026</span>
        </div>
        <div className="flex flex-col justify-center gap-4 p-6 sm:p-8">
          <h3 className="m-0 break-words font-display text-2xl uppercase leading-tight text-goya-paper sm:text-3xl">
            {proyecto?.title ?? 'Participaste en Goya Hack'}
          </h3>
          {proyecto?.tagline && <p className="m-0 text-base font-semibold !text-goya-amber">{proyecto.tagline}</p>}
          {proyecto?.description && <p className="m-0 line-clamp-3 max-w-2xl text-[15px] leading-relaxed !text-slate-200">{proyecto.description}</p>}
          <p className="m-0 text-sm !text-slate-300">
            {equipo ? <>Equipo <b className="text-goya-paper">{equipo.name}</b></> : 'Sin equipo'}
            {proyecto && (proyecto.status === 'submitted' ? ' · Proyecto entregado' : ' · Se quedó en borrador')}
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {proyecto?.status === 'submitted' && (
              <Link to={`/hackathon/proyectos/${proyecto.id}`} className={BOTON_LINEA} style={CORTE}>Ver proyecto <ArrowRight size={13} aria-hidden="true" /></Link>
            )}
            {!proyecto && <Link to="/hackathon" className={BOTON_LINEA} style={CORTE}>Goya Hack 2027 <ArrowRight size={13} aria-hidden="true" /></Link>}
            {enlaces.map(([t, u]) => (
              <a key={t} href={u!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-goya-amber underline underline-offset-4">
                {t} <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProyectoHackathon
