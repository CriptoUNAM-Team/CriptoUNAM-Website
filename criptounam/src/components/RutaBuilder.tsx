import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useMotionValue, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Reveal from './Reveal'
import { CONTRATOS_ACTIVOS } from '../config/contratos'
import { Rotulo } from './goya/adornos'
import EscenaCubos, { type Encuadre } from './hub/EscenaCubos'
import { CHARLA, CODIGO, COHETE, CREDENCIAL, LETRA_G, type Forma } from './hub/formas'
import { Pixel } from './hub/Pixel'
import { Placa } from './hub/Recorrido'

/**
 * La ruta de quien llega a CriptoUNAM: cinco etapas y una figura de cubos por
 * cada una, que se deshace y se vuelve la siguiente con el scroll. Es la misma
 * escena del Hub y de Goya Hack.
 *
 * En escritorio la sección se queda fija mientras se recorre; en móvil, las
 * etapas van como tarjetas (una sección fija en un teléfono estorba).
 */

interface EtapaRuta {
  verbo: string
  titulo: string
  cuerpo: string
  etiqueta: string
  to: string
  cta: string
}

const ETAPAS_RUTA: EtapaRuta[] = [
  {
    verbo: 'Aprende',
    titulo: 'Cursos',
    cuerpo: 'Blockchain, Solidity, DeFi y NFTs desde cero. A tu ritmo y hechos por la comunidad.',
    etiqueta: 'Cursos · desde cero',
    to: '/cursos',
    cta: 'Ver cursos',
  },
  {
    verbo: 'Conecta',
    titulo: 'Eventos y talleres',
    cuerpo: 'Meetups, workshops y sesiones presenciales en Ciudad Universitaria durante todo el año.',
    etiqueta: 'Comunidad · CU',
    to: '/eventos',
    cta: 'Ver eventos',
  },
  {
    verbo: 'Compite',
    titulo: 'Hackathones',
    cuerpo: 'Competimos y ganamos. En Goya Hack, nuestro hackathon, se entregaron 21 proyectos.',
    etiqueta: 'Goya Hack · 2026',
    to: '/hackathon/2026#ganadores',
    cta: 'Ver ganadores',
  },
  CONTRATOS_ACTIVOS
    ? {
        verbo: 'Gana',
        titulo: 'Recompensas $PUMA',
        cuerpo: 'Misiones, sesiones y hackathones pagan en $PUMA. Canjéalo por cursos premium y acceso a eventos.',
        etiqueta: '$PUMA · Avalanche',
        to: '/recompensas',
        cta: 'Gana $PUMA',
      }
    : {
        verbo: 'Avanza',
        titulo: 'Tu perfil',
        cuerpo: 'Tus cursos, tus eventos y tu equipo de hackathon, en un solo lugar.',
        etiqueta: 'Perfil · tu avance',
        to: '/perfil',
        cta: 'Ver mi perfil',
      },
  {
    verbo: 'Lanza',
    titulo: 'Tu startup',
    cuerpo: 'De los hackathones salen proyectos que siguen vivos. SEYF y UTONOMA son nuestros proyectos insignia.',
    etiqueta: 'Startups · insignia',
    to: '/proyectos',
    cta: 'Ver proyectos',
  },
]

/** Una figura de cubos por etapa, en el orden de `ETAPAS_RUTA`. */
const FIGURAS: Forma[] = [CODIGO, CHARLA, LETRA_G, CREDENCIAL, COHETE]
const ENCUADRES: Encuadre[] = FIGURAS.map(() => [0.5, 0.46, 0.76])
/** En laptops chicas la escena mide menos de 900 px y usa la escala de celular: se compensa. */
const ENCUADRES_CHICA: Encuadre[] = FIGURAS.map(() => [0.5, 0.46, 1.28])
/** Los bordes del piso se pierden en el fondo de la página. */
const DIFUMINADO = 'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent), linear-gradient(transparent, #000 8%, #000 80%, transparent)'

const menosMovimiento = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* -------------------------------------------------------------- sección */

const RutaBuilder: React.FC = () => {
  const caja = useRef<HTMLElement>(null)
  // 0 = primera figura armada; los decimales son el camino a la siguiente.
  const avance = useMotionValue(0)
  const quieto = useReducedMotion()
  const [paso, setPaso] = useState(0)
  const n = ETAPAS_RUTA.length

  const medir = useCallback(() => {
    const nodo = caja.current
    if (!nodo || window.innerWidth < 1024) return
    const r = nodo.getBoundingClientRect()
    const recorrido = r.height - window.innerHeight
    if (recorrido <= 0) return
    const p = Math.min(Math.max(-r.top / recorrido, 0), 0.9999)
    avance.set(Math.max(0, p * n - 0.5))
    setPaso(Math.floor(p * n))
  }, [n, avance])

  useEffect(() => {
    let cuadro = 0
    const alMover = () => {
      cancelAnimationFrame(cuadro)
      cuadro = requestAnimationFrame(medir)
    }
    window.addEventListener('scroll', alMover, { passive: true })
    window.addEventListener('resize', alMover)
    medir()
    return () => {
      cancelAnimationFrame(cuadro)
      window.removeEventListener('scroll', alMover)
      window.removeEventListener('resize', alMover)
    }
  }, [medir])

  const irA = (k: number) => {
    const nodo = caja.current
    if (!nodo) return
    const r = nodo.getBoundingClientRect()
    const recorrido = r.height - window.innerHeight
    const destino = window.scrollY + r.top + ((k + 0.5) / n) * recorrido
    window.scrollTo({ top: destino, behavior: menosMovimiento() ? 'auto' : 'smooth' })
  }

  const cabecera = (
    <>
      <Rotulo>Qué hacemos · la ruta</Rotulo>
      <h2 className="goya-rule mt-4 w-fit max-w-full font-display text-3xl uppercase leading-[1.05] tracking-wide text-goya-paper sm:text-4xl xl:text-5xl">
        Aprende, construye, gana
      </h2>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
        Todo lo que ofrece CriptoUNAM es gratuito y abierto. No necesitas experiencia previa para empezar.
      </p>
    </>
  )

  return (
    <>
      {/* ---------- Escritorio ---------- */}
      <section
        ref={caja}
        id="ruta"
        className="goya-anchor relative hidden lg:block"
        style={{ height: `${n * 80 + 100}vh` }}
        aria-label="La ruta en CriptoUNAM"
      >
        <div className="sticky top-0 flex h-screen items-center">
          <div className="mx-auto grid w-full max-w-[1500px] grid-cols-[minmax(0,0.8fr)_minmax(0,1.45fr)] items-center gap-12 px-12">
            <div className="flex flex-col gap-8">
              <div>{cabecera}</div>

              <ol className="m-0 flex list-none flex-col p-0">
                {ETAPAS_RUTA.map((e, k) => {
                  const activo = k === paso
                  return (
                    <li key={e.verbo} className="m-0 list-none p-0">
                      <button
                        type="button"
                        onClick={() => irA(k)}
                        aria-current={activo ? 'step' : undefined}
                        className={`flex w-full items-baseline gap-3 border-l-2 pl-4 text-left transition-all duration-500 ${
                          activo ? 'border-goya-amber py-2' : 'border-goya-amber/15 py-1 hover:border-goya-amber/40'
                        }`}
                      >
                        <span
                          className={`font-display leading-none transition-all duration-500 ${
                            activo ? 'text-4xl text-goya-amber' : 'text-base text-slate-600'
                          }`}
                        >
                          {k + 1}
                        </span>
                        <span
                          className={`font-display uppercase tracking-wide transition-colors duration-500 ${
                            activo ? 'text-lg text-goya-paper' : 'text-sm text-slate-500'
                          }`}
                        >
                          {e.verbo}
                          <span className={activo ? 'text-goya-amber' : 'text-slate-600'}> · {e.titulo}</span>
                        </span>
                      </button>
                      <div
                        className="grid border-l-2 border-goya-amber pl-4 transition-[grid-template-rows,opacity] duration-500"
                        style={{ gridTemplateRows: activo ? '1fr' : '0fr', opacity: activo ? 1 : 0, borderColor: activo ? undefined : 'transparent' }}
                      >
                        <div className="overflow-hidden">
                          <p className="max-w-sm pb-2 pl-9 text-sm leading-relaxed text-slate-400">{e.cuerpo}</p>
                          <Link
                            to={e.to}
                            tabIndex={activo ? 0 : -1}
                            className="group mb-2 ml-9 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-label text-goya-amber no-underline transition-colors hover:text-goya-paper"
                          >
                            {e.cta}
                            <ArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
                          </Link>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </div>

            <div className="relative aspect-[5/4] max-h-[calc(100vh-110px)] w-full">
              {quieto ? (
                <Pixel mapa={FIGURAS[paso]} className="absolute left-1/2 top-1/2 h-1/2 -translate-x-1/2 -translate-y-1/2" />
              ) : (
                <div aria-hidden="true" className="absolute -inset-x-10 inset-y-0" style={{ maskImage: DIFUMINADO, WebkitMaskImage: DIFUMINADO, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' }}>
                  <EscenaCubos formas={FIGURAS} progreso={avance} ancho={ENCUADRES} celular={ENCUADRES_CHICA} className="absolute inset-0" />
                </div>
              )}
              <div key={paso} className="ruta-chip pointer-events-none absolute inset-x-0 bottom-[3%] text-center">
                <Placa className="text-lg xl:text-xl">{ETAPAS_RUTA[paso].etiqueta}</Placa>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          .ruta-chip { animation: rutaChip 520ms cubic-bezier(0.16, 1, 0.3, 1); }
          @keyframes rutaChip { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: none; } }
          @media (prefers-reduced-motion: reduce) { .ruta-chip { animation: none; } }
        `}</style>
      </section>

      {/* ---------- Móvil ---------- */}
      <section className="goya-anchor mx-auto w-full max-w-[1500px] px-5 py-20 sm:px-8 md:px-12 lg:hidden">
        <Reveal as="div" delay={100}>
          {cabecera}
        </Reveal>
        <ol className="m-0 mt-10 flex list-none flex-col gap-4 p-0">
          {ETAPAS_RUTA.map((e, k) => (
            <li key={e.verbo} className="m-0 list-none p-0">
            <Reveal as="div" delay={120 + k * 60} className="goya-panel">
              <div className="flex gap-4 p-5">
                <span className="font-display text-3xl leading-none text-goya-amber">{k + 1}</span>
                <div className="min-w-0">
                  <h3 className="font-display text-lg uppercase tracking-wide text-goya-paper">
                    {e.verbo} <span className="text-goya-amber">· {e.titulo}</span>
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{e.cuerpo}</p>
                  <Link
                    to={e.to}
                    className="mt-3 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-label text-goya-amber no-underline"
                  >
                    {e.cta}
                    <ArrowRight size={12} />
                  </Link>
                </div>
                <Pixel mapa={FIGURAS[k]} className="ml-auto h-16 shrink-0 self-center sm:h-20" />
              </div>
            </Reveal>
            </li>
          ))}
        </ol>
      </section>
    </>
  )
}

export default RutaBuilder
