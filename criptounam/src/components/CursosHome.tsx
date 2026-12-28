import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Clock, ListChecks } from 'lucide-react'
import { cursosData, getLeccionesFlat, type Curso } from '../constants/cursosData'
import Reveal from './Reveal'
import Seccion from './goya/Seccion'

const DISPONIBLES = cursosData.filter((c) => getLeccionesFlat(c).length > 0)
const curso = (id: string) => DISPONIBLES.find((c) => c.id === id)

/** Los tres pasos, en orden. El primero va grande. */
const RUTA = [
  { id: '1', paso: 'Entiende' },
  { id: '2', paso: 'Programa' },
  { id: '3', paso: 'Profundiza' },
].flatMap((r) => {
  const c = curso(r.id)
  return c ? [{ ...r, c }] : []
})

/** Después de la ruta: una red por curso. */
const REDES = DISPONIBLES.filter((c) => !RUTA.some((r) => r.id === c.id)).slice(0, 6)

const Datos: React.FC<{ c: Curso }> = ({ c }) => (
  <p className="m-0 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] uppercase tracking-label text-slate-400">
    <span className="inline-flex items-center gap-1.5">
      <Clock size={12} aria-hidden="true" /> {c.duracion}
    </span>
    <span className="inline-flex items-center gap-1.5">
      <ListChecks size={12} aria-hidden="true" /> {getLeccionesFlat(c).length} lecciones
    </span>
  </p>
)

const Paso: React.FC<{ n: number; paso: string; c: Curso; grande?: boolean }> = ({ n, paso, c, grande }) => (
  <Link to={`/registro-curso/${c.id}`} className="group relative flex h-full flex-col justify-end overflow-hidden no-underline">
    <img
      src={c.imagen}
      alt=""
      loading="lazy"
      className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
    <span
      aria-hidden="true"
      className="absolute inset-0"
      style={{ background: 'linear-gradient(to top, rgba(4,7,14,0.98) 22%, rgba(4,7,14,0.72) 55%, rgba(4,7,14,0.1) 100%)' }}
    />
    <span className={`relative flex flex-col gap-3 p-6 ${grande ? 'min-h-[400px] justify-end sm:p-9' : 'min-h-[240px] justify-end'}`}>
      <span className="font-mono text-[11px] uppercase tracking-label text-goya-amber">
        Paso {n} · {paso} · {c.nivel}
      </span>
      <span className={`font-display uppercase leading-[1.05] tracking-wide text-goya-paper ${grande ? 'text-3xl sm:text-4xl' : 'text-xl'}`}>
        {c.titulo}
      </span>
      {grande && <span className="max-w-xl text-sm leading-relaxed text-slate-300">{c.descripcion}</span>}
      <Datos c={c} />
      {grande && (
        <span
          className="goya-cut mt-3 inline-flex w-fit items-center gap-2 bg-goya-amber px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void transition-colors duration-300 group-hover:bg-goya-paper"
          style={{ ['--cut' as string]: '9px' }}
        >
          Empezar aquí <ArrowRight size={13} aria-hidden="true" />
        </span>
      )}
    </span>
  </Link>
)

const CursosHome: React.FC = () => (
  <Seccion
    centrado
    rotulo="Cursos"
    titulo="Empieza por aquí"
    intro="Una ruta de tres pasos para ir de cero a DeFi. Después, elige la red en la que quieres construir."
  >
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:grid-rows-2">
      {RUTA.map((r, i) => (
        <Reveal
          key={r.id}
          as="article"
          delay={160 + i * 110}
          className={`goya-panel goya-panel-hover h-full ${i === 0 ? 'goya-panel-lit lg:row-span-2' : ''}`}
        >
          <Paso n={i + 1} paso={r.paso} c={r.c} grande={i === 0} />
        </Reveal>
      ))}
    </div>

    <Reveal as="h3" delay={200} className="mb-5 mt-14 font-display text-xl uppercase tracking-wide text-goya-paper">
      Elige tu red
    </Reveal>
    <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
      {REDES.map((c) => (
        <Link
          key={c.id}
          to={`/registro-curso/${c.id}`}
          className="group flex items-center gap-4 border-t border-goya-amber/20 py-4 no-underline"
        >
          <img src={c.imagen} alt="" loading="lazy" className="h-14 w-20 shrink-0 object-cover" />
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold leading-snug text-goya-paper transition-colors duration-300 group-hover:text-goya-amber">
              {c.titulo}
            </span>
            <span className="mt-1 block text-xs text-slate-400">
              {c.nivel} · {c.duracion}
            </span>
          </span>
          <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-goya-amber transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      ))}
    </div>

    <div className="mt-10 flex flex-col items-center justify-between gap-6 border-t border-goya-amber/20 pt-8 sm:flex-row">
      <p className="m-0 inline-flex items-center gap-3 text-sm text-slate-300">
        <Award size={18} aria-hidden="true" className="shrink-0 text-goya-amber" />
        Avanza a tu ritmo: tu progreso queda guardado en tu perfil.
      </p>
      <Link
        to="/cursos"
        className="goya-cut inline-flex shrink-0 items-center gap-2 border border-goya-amber/40 px-6 py-3 font-mono text-[11px] uppercase tracking-label text-goya-paper no-underline transition-colors duration-300 hover:border-goya-amber hover:text-goya-amber"
        style={{ ['--cut' as string]: '9px' }}
      >
        Ver los {DISPONIBLES.length} cursos
      </Link>
    </div>
  </Seccion>
)

export default CursosHome
