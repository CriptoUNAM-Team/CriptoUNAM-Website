import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { cursosData, getLeccionesFlat, type Curso } from '../constants/cursosData'
import Reveal from './Reveal'
import Seccion from './goya/Seccion'

const DISPONIBLES = cursosData.filter((c) => getLeccionesFlat(c).length > 0)
const curso = (id: string) => DISPONIBLES.find((c) => c.id === id)

/** Los tres pasos, en orden: de cero a DeFi. */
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

const datos = (c: Curso) => `${c.nivel} · ${c.duracion} · ${getLeccionesFlat(c).length} lecciones`

const Portada: React.FC<{ c: Curso; className?: string }> = ({ c, className = '' }) => (
  <span className={`block overflow-hidden ${className}`}>
    <img
      src={c.imagen}
      alt=""
      width={1280}
      height={720}
      loading="lazy"
      decoding="async"
      className="block h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
    />
  </span>
)

const CursosHome: React.FC = () => (
  <Seccion
    centrado
    rotulo="Cursos"
    titulo="Empieza por aquí"
    intro="Una ruta de tres pasos para ir de cero a DeFi. Después, elige la red en la que quieres construir."
  >
    <ol className="m-0 grid list-none gap-6 p-0 lg:grid-cols-3 lg:gap-0">
      {RUTA.map((r, i) => (
        <li key={r.id} className="relative">
          <Reveal as="article" delay={140 + i * 110} className="h-full">
            <Link
              to={`/registro-curso/${r.c.id}`}
              className={`group flex h-full flex-col border border-goya-amber/25 no-underline transition-colors duration-300 hover:border-goya-amber ${
                i === 0 ? 'bg-goya-amber/10' : 'bg-[#0a1424]/70 lg:border-l-0'
              }`}
            >
              <Portada c={r.c} className="aspect-[16/9]" />
              <span className="flex flex-1 flex-col p-6 sm:p-8">
                <span className="flex items-center gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center bg-goya-amber font-display text-2xl text-goya-void">{i + 1}</span>
                  <span className="font-display text-3xl uppercase leading-none text-goya-paper">{r.paso}</span>
                </span>
                <span className="mt-6 block text-lg font-semibold leading-snug text-goya-paper">{r.c.titulo}</span>
                <span className="mt-3 block flex-1 text-sm leading-relaxed text-slate-300">{r.c.descripcion}</span>
                <span className="mt-6 block text-[13px] text-slate-400">{datos(r.c)}</span>
                <span className="mt-4 inline-flex items-center gap-2 text-[15px] font-semibold text-goya-amber">
                  {i === 0 ? 'Empezar aquí' : 'Ver el curso'}
                  <ArrowRight size={16} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </Reveal>
        </li>
      ))}
    </ol>

    <Reveal as="h3" delay={160} className="mb-8 mt-20 text-center font-display text-3xl uppercase leading-tight text-goya-paper sm:text-4xl">
      Elige tu red
    </Reveal>
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
      {REDES.map((c) => (
        <Link key={c.id} to={`/registro-curso/${c.id}`} className="group block no-underline">
          <Portada c={c} className="aspect-[16/10]" />
          <span className="mt-3 block text-[15px] font-semibold leading-snug text-goya-paper transition-colors duration-300 group-hover:text-goya-amber sm:text-base">
            {c.titulo}
          </span>
          <span className="mb-4 mt-1 block text-[13px] text-slate-400">{c.nivel} · {c.duracion}</span>
        </Link>
      ))}
    </div>

    <div className="mt-10 flex flex-col items-center justify-between gap-6 border-t border-goya-amber/20 pt-8 sm:flex-row">
      <p className="m-0 text-base text-slate-200">Avanza a tu ritmo: tu progreso queda guardado en tu perfil.</p>
      <Link
        to="/cursos"
        className="goya-cut inline-flex shrink-0 items-center gap-2 bg-goya-amber px-7 py-3.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void no-underline transition-colors duration-300 hover:bg-goya-paper"
        style={{ ['--cut' as string]: '9px' }}
      >
        Ver los {DISPONIBLES.length} cursos
      </Link>
    </div>
  </Seccion>
)

export default CursosHome
