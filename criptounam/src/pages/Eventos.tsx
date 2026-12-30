import React, { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion, useScroll } from 'framer-motion'
import { ArrowRight, ArrowUpRight, MapPin } from 'lucide-react'
import SEOHead from '../components/SEOHead'
import Avisame from '../components/Avisame'
import ComunidadPageContent from '../components/ComunidadPageContent'
import Reveal from '../components/Reveal'
import FotoPixel from '../components/goya/FotoPixel'
import Seccion from '../components/goya/Seccion'
import EscenaCubos, { type Encuadre } from '../components/hub/EscenaCubos'
import { CALENDARIO, POLVO } from '../components/hub/formas'
import { BOTON, BOTON_LINEA, CORTE } from '../components/hub/piezas'
import { Pixel } from '../components/hub/Pixel'
import { Placa } from '../components/hub/Recorrido'
import { hackathonsData } from '../data/eventosData'
import { EVENTOS_LUMA, LUMA_CRIPTOUNAM, ZONAS, type EventoLuma, type ZonaEvento } from '../data/eventosLuma'

const FORMAS = [CALENDARIO, POLVO]
const ANCHO: Encuadre[] = [[0.75, 0.5, 0.66], [0.6, 0.45, 0.9]]
const CELULAR: Encuadre[] = [[0.5, 0.25, 0.5], [0.5, 0.3, 0.8]]

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
const partes = (f: string) => f.split('-').map(Number)

/** "22 al 25 de septiembre", "7 de mayo · 13:00 h" */
const cuando = (e: EventoLuma) => {
  const [, m, d] = partes(e.fecha)
  if (!e.hasta) return `${d} de ${MESES[m - 1]} · ${e.hora} h`
  const [, m2, d2] = partes(e.hasta)
  return m === m2 ? `${d} al ${d2} de ${MESES[m - 1]}` : `${d} de ${MESES[m - 1]} al ${d2} de ${MESES[m2 - 1]}`
}

/** Los eventos llegan del más nuevo al más viejo; se agrupan sin reordenar. */
const porMes = (lista: EventoLuma[]) => {
  const grupos: { clave: string; mes: string; anio: number; eventos: EventoLuma[] }[] = []
  for (const e of lista) {
    const clave = e.fecha.slice(0, 7)
    if (grupos[grupos.length - 1]?.clave !== clave) {
      const [anio, m] = partes(e.fecha)
      grupos.push({ clave, mes: MESES[m - 1], anio, eventos: [] })
    }
    grupos[grupos.length - 1].eventos.push(e)
  }
  return grupos
}

const Tarjeta: React.FC<{ e: EventoLuma; k: number }> = ({ e, k }) => (
  <li>
    <a href={`https://luma.com/${e.url}`} target="_blank" rel="noopener noreferrer" className="group block no-underline">
      <span className="goya-cut relative block aspect-square overflow-hidden bg-[#0a1424]" style={{ ['--cut' as string]: '16px' }}>
        <FotoPixel src={`/images/eventos/${e.imagen}.webp`} alt="" delay={(k % 4) * 80} className="transition-transform duration-500 group-hover:scale-[1.04]" />
        <span className="absolute left-0 top-0 bg-[#060d1a]/90 px-3 py-1.5 text-[13px] font-semibold !text-goya-amber">{e.tipo}</span>
      </span>
      <span className="mt-4 block text-[13px] font-semibold !text-goya-amber">{cuando(e)}</span>
      <span className="mt-1.5 block font-display text-lg uppercase leading-[1.15] !text-goya-paper transition-colors duration-200 group-hover:!text-goya-amber">
        {e.nombre} <ArrowUpRight size={15} className="inline-block align-[-1px]" aria-label="(abre Luma)" />
      </span>
      <span className="mt-2 flex items-start gap-2 text-sm leading-snug !text-slate-300">
        <MapPin size={15} className="mt-0.5 shrink-0 text-goya-amber" aria-hidden="true" />
        <span className="!text-slate-300">{e.sede ? `${e.sede}. ${e.ciudad}` : e.ciudad}</span>
      </span>
    </a>
  </li>
)

const Eventos: React.FC = () => {
  const quieto = useReducedMotion()
  const portada = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: portada, offset: ['start start', 'end start'] })
  const [zona, setZona] = useState<ZonaEvento | null>(null)

  const grupos = useMemo(() => porMes(zona ? EVENTOS_LUMA.filter((e) => e.zona === zona) : EVENTOS_LUMA), [zona])
  const filtros = [
    { id: null, nombre: 'Todos', n: EVENTOS_LUMA.length },
    ...ZONAS.map((z) => ({ ...z, n: EVENTOS_LUMA.filter((e) => e.zona === z.id).length })),
  ]
  const otros = hackathonsData.filter((h) => h.id !== 'hack-unam-2026')

  return (
    <>
      <SEOHead
        title="Eventos · CriptoUNAM"
        description="Talleres, hackathones, charlas y giras de CriptoUNAM en Ciudad Universitaria y otras universidades, con fecha y lugar."
        image="/images/goya-hack/auditorio-1.webp"
        url="https://criptounam.xyz/eventos"
        type="website"
      />

      <section ref={portada} className="relative -mt-[70px] h-[100svh] min-h-[620px] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(55%_60%_at_68%_45%,rgba(62,118,214,.34),transparent_72%)]" />
        {quieto ? (
          <Pixel mapa={CALENDARIO} className="absolute left-1/2 top-24 w-40 -translate-x-1/2 lg:left-auto lg:right-40 lg:top-1/2 lg:w-80 lg:-translate-y-1/2 lg:translate-x-0" />
        ) : (
          <EscenaCubos formas={FORMAS} progreso={scrollYProgress} ancho={ANCHO} celular={CELULAR} className="absolute inset-0" />
        )}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-[#060d1a] via-[#060d1a]/85 to-transparent lg:hidden" />
        <div className="relative mx-auto flex h-full max-w-[1500px] flex-col justify-end px-5 pb-28 sm:px-8 md:px-12 lg:justify-center lg:pb-0">
          <h1 className="m-0 font-display text-[clamp(3.2rem,8vw,8.4rem)] font-bold uppercase leading-[0.88] tracking-[-0.04em] text-goya-paper">
            <span className="block !text-goya-paper">Eventos</span>
            <Placa className="mt-[0.18em] !text-[0.36em] tracking-[-0.01em]">Nos vemos en persona</Placa>
          </h1>
          <p className="m-0 mt-6 max-w-md text-base leading-relaxed !text-slate-100 lg:mt-8 lg:text-xl lg:leading-relaxed">
            Talleres, hackathones, charlas y giras. En Ciudad Universitaria y en otras universidades.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#hechos" className={BOTON} style={CORTE}>Ver los {EVENTOS_LUMA.length} eventos</a>
            <a href="#sigue" className={BOTON_LINEA} style={CORTE}>Lo que sigue</a>
          </div>
        </div>
      </section>

      <section id="sigue" className="goya-anchor mx-auto w-full max-w-[1500px] px-5 py-20 sm:px-8 md:px-12 md:py-28">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <Link to="/hackathon" className="group block no-underline">
              <span className="block text-base font-semibold !text-goya-amber">Lo que sigue</span>
              <span className="mt-3 block font-display text-5xl font-bold uppercase leading-[0.9] tracking-[-0.03em] !text-goya-paper sm:text-7xl">Goya Hack</span>
              <Placa className="mt-3 text-3xl sm:text-5xl">2027</Placa>
              <span className="mt-6 block max-w-md text-base leading-relaxed !text-slate-200 lg:text-lg">
                Fecha y sede por anunciar. Conoce cómo se vive y empieza a armar equipo.
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-base font-semibold !text-goya-amber">
                Ir a la página <ArrowRight size={17} className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          </Reveal>
          <Reveal delay={140} className="self-end">
            <h2 className="m-0 font-display text-2xl uppercase leading-tight text-goya-paper sm:text-3xl">Que no se te pase el próximo</h2>
            <p className="m-0 mt-3 max-w-md text-base leading-relaxed !text-slate-200">Los talleres y charlas se avisan en el newsletter y en Luma, donde te registras.</p>
            <Avisame fuente="eventos" className="mt-6 max-w-lg" />
            <a href={LUMA_CRIPTOUNAM} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-base font-semibold text-goya-amber no-underline hover:text-goya-paper">
              Perfil de CriptoUNAM en Luma <ArrowUpRight size={16} aria-hidden="true" />
            </a>
          </Reveal>
        </div>
      </section>

      <Seccion id="hechos" centrado rotulo="Desde abril de 2025" titulo="Lo que ya hicimos" intro="Cada evento con su cartel, su fecha y el lugar donde fue. Elige una sede para filtrar." className="!pt-10">
        <div role="group" aria-label="Filtrar por lugar" className="mb-14 flex flex-wrap justify-center gap-2.5">
          {filtros.map((f) => {
            const activo = f.id === zona
            return (
              <button
                key={f.nombre}
                type="button"
                aria-pressed={activo}
                onClick={() => setZona(f.id as ZonaEvento | null)}
                className={`goya-cut cursor-pointer border px-4 py-2.5 font-sans text-[15px] normal-case tracking-normal transition-colors duration-200 ${
                  activo ? 'border-goya-amber bg-goya-amber font-semibold text-goya-void' : 'border-goya-amber/35 bg-[#0a1424]/70 text-goya-paper hover:border-goya-amber'
                }`}
                style={{ ['--cut' as string]: '8px' }}
              >
                {f.nombre} <span className={activo ? '!text-goya-void' : '!text-goya-amber'}>{f.n}</span>
              </button>
            )
          })}
        </div>

        {grupos.map((g) => (
          <section key={g.clave} className="grid gap-6 border-t border-goya-amber/25 py-10 lg:grid-cols-[13rem_1fr] lg:gap-10 lg:py-14">
            <h3 className="m-0 flex items-baseline gap-3 self-start font-display uppercase lg:sticky lg:top-28 lg:block">
              <span className="block text-3xl font-bold leading-none tracking-[-0.02em] !text-goya-paper">{g.mes}</span>
              <span className="block text-xl !text-goya-amber lg:mt-2">{g.anio}</span>
            </h3>
            <ul className="m-0 grid list-none grid-cols-1 gap-x-6 gap-y-10 p-0 min-[430px]:grid-cols-2 xl:grid-cols-4 md:grid-cols-3">
              {g.eventos.map((e, k) => <Tarjeta key={e.url} e={e} k={k} />)}
            </ul>
          </section>
        ))}
      </Seccion>

      {otros.length > 0 && (
        <Seccion centrado rotulo="De otras organizaciones" titulo="Hackathones que compartimos" intro="Convocatorias de 2026 que difundimos en la comunidad. Ya cerraron." className="!pt-0">
          <ul className="m-0 list-none p-0">
            {otros.map((h) => (
              <li key={h.id} className="border-t border-goya-amber/25">
                <a href={h.url} target="_blank" rel="noopener noreferrer" className="group grid gap-1 py-5 no-underline md:grid-cols-[1.4fr_1fr_auto] md:items-baseline md:gap-8">
                  <span className="font-display text-lg uppercase leading-tight !text-goya-paper group-hover:!text-goya-amber">{h.name}</span>
                  <span className="text-[15px] !text-slate-300">{h.date}</span>
                  <span className="text-[15px] !text-slate-300">{h.location}</span>
                </a>
              </li>
            ))}
          </ul>
        </Seccion>
      )}

      <Seccion
        id="comunidad"
        centrado
        rotulo="Comunidad"
        titulo="Comunidad CriptoUNAM"
        intro="Red de estudiantes, desarrolladores y entusiastas del blockchain en la UNAM."
        className="!pt-0"
      >
        <ComunidadPageContent />
      </Seccion>
    </>
  )
}

export default Eventos
