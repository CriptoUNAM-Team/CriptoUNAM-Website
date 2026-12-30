import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import SEOHead from '../components/SEOHead'
import Reveal from '../components/Reveal'
import Cierre from '../components/hub/Cierre'
import Manifiesto from '../components/hub/Manifiesto'
import PasosCapitulo from '../components/hub/PasosCapitulo'
import Rangos from '../components/hub/Rangos'
import Recorrido, { Placa } from '../components/hub/Recorrido'
import Seccion from '../components/goya/Seccion'
import { CAMPUS, CHARLA, CODIGO, COHETE } from '../components/hub/formas'
import { ICONOS } from '../components/hub/Pixel'
import Propuestas from '../components/hub/Propuestas'
import { BOTON, BOTON_LINEA, CORTE } from '../components/hub/piezas'
import { useMiHub } from '../hooks/useMiHub'
import { hubApi, type EstadoHub } from '../services/hub.service'
import { capitulo, ESCUELAS, MINIMO_CAPITULO } from '../data/hub'

const FORMAS = [CAMPUS, CODIGO, COHETE, CHARLA]
const PARADAS = ESCUELAS.map((e) => ({ ...e, iconos: ICONOS[e.id] }))

/** Avance de una universidad hacia su capítulo: un cuadro por persona. */
const Capitulo: React.FC<{ id: string; miembros: number }> = ({ id, miembros }) => {
  const fundador = id === 'unam'
  const abierto = id === 'otra'
  const faltan = MINIMO_CAPITULO - miembros
  return (
    <li className="flex items-center gap-5 border-t border-goya-amber/20 py-5">
      <span className="min-w-0 flex-1">
        <span className="block font-display text-xl uppercase text-goya-paper">{capitulo(id)}</span>
        <span className="mt-1 block text-sm text-slate-300">
          {fundador
            ? 'Capítulo fundador'
            : abierto
              ? 'En línea, para quien aún no tiene capítulo'
              : faltan > 0
                ? `Falta${faltan === 1 ? '' : 'n'} ${faltan} para pedir su capítulo`
                : 'Ya puede pedir su capítulo'}
        </span>
      </span>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length: MINIMO_CAPITULO }, (_, i) => (
          <span key={i} className={`h-5 w-5 ${i < miembros ? 'bg-goya-amber' : 'bg-goya-amber/15'}`} />
        ))}
      </span>
      <span className="w-10 text-right font-display text-xl text-goya-amber">{miembros}</span>
    </li>
  )
}

const ENTRADA =
  'Nacimos en Ciudad Universitaria, pero no somos de un campus. Somos de quien construye. Entra con tu carrera, tu semestre y tu idea.'

const Hub: React.FC = () => {
  const { mio, setMio } = useMiHub()
  const quieto = useReducedMotion()
  const [datos, setDatos] = useState<EstadoHub | null>(null)

  const cargar = useCallback(() => {
    hubApi.estado().then(setDatos).catch((e) => console.error('hub:', e))
  }, [])
  useEffect(cargar, [cargar])

  // UNAM es el capítulo fundador: aparece aunque todavía no haya fichas.
  const capitulos = datos
    ? [
        { universidad: 'unam', miembros: datos.capitulos.find((c) => c.universidad === 'unam')?.miembros ?? 0 },
        ...datos.capitulos.filter((c) => c.universidad !== 'unam'),
      ]
    : []

  const unirme = (
    <Link to="/perfil#hub" className={BOTON} style={CORTE}>
      {mio?.miembro ? 'Ir a mi perfil' : 'Unirme al Hub'} <ArrowRight size={13} aria-hidden="true" />
    </Link>
  )
  const botones = (
    <div className="flex flex-wrap gap-3">
      {unirme}
      <a href="#ideas" className={BOTON_LINEA} style={CORTE}>Ver ideas</a>
    </div>
  )
  const lema = (
    <p className="mx-auto mb-8 mt-0 max-w-4xl font-display text-2xl uppercase leading-tight text-goya-paper sm:text-4xl">
      Una generación funda. La siguiente hereda. <span className="text-goya-amber">Nosotros diseñamos para la tercera.</span>
    </p>
  )

  return (
    <>
      <SEOHead
        title="Hub universitario de tecnología · CriptoUNAM"
        description="Aprende a programar, lleva tu idea a startup o abre un capítulo en tu universidad. Un hub hecho por estudiantes."
        image="/images/hub/portada.webp"
        url="https://criptounam.xyz/hub"
        type="website"
      />

      {quieto ? (
        <>
          <header className="mx-auto w-full max-w-[1500px] px-5 pt-10 sm:px-8 md:px-12">
            <div className="goya-panel" style={{ ['--cut' as string]: '24px' }}>
              <img
                src="/images/hub/portada.webp"
                alt="Las escuelas del Hub en bloques de colores y la comunidad caminando hacia ellas"
                width={2000}
                height={800}
                className="block h-auto w-full"
              />
              <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:p-14">
                <h1 className="m-0 font-display text-4xl font-semibold uppercase leading-[0.98] text-goya-paper sm:text-5xl lg:text-6xl">
                  El hub universitario <span className="block text-goya-amber">de tecnología</span>
                </h1>
                <div>
                  <p className="m-0 text-base leading-relaxed text-slate-200">
                    {ENTRADA}
                  </p>
                  <div className="mt-6">{botones}</div>
                </div>
              </div>
            </div>
          </header>

          <Seccion centrado rotulo="Tres escuelas" titulo="Elige por dónde entrar" intro="Son las mismas en todas las universidades. Puedes estar en más de una.">
            <div className="grid gap-5 md:grid-cols-3">
              {ESCUELAS.map((e, i) => (
                <Reveal key={e.id} as="article" delay={140 + i * 100} className="goya-panel h-full">
                  <img src={e.imagen} alt="" width={960} height={540} loading="lazy" className="block h-auto w-full" />
                  <div className="p-6 sm:p-7">
                    <h3 className="m-0 font-display text-2xl uppercase text-goya-paper">{e.nombre}</h3>
                    <p className="m-0 mt-1 text-sm font-semibold text-goya-amber">{e.lema}</p>
                    <p className="m-0 mt-4 text-sm leading-relaxed text-slate-300">{e.texto}</p>
                    <ul className="m-0 mt-5 grid list-none gap-2 p-0 text-sm text-slate-200">
                      {e.entregas.map((x) => (
                        <li key={x} className="flex items-baseline gap-3">
                          <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-goya-amber" /> {x}
                        </li>
                      ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </Seccion>
        </>
      ) : (
        <Recorrido
          formas={FORMAS}
          paradas={PARADAS}
          portada={
            <>
              <h1 className="m-0 font-display text-[clamp(2.7rem,5.6vw,6rem)] font-bold uppercase leading-[0.9] tracking-[-0.03em] text-goya-paper">
                <span className="block !text-goya-paper">El hub</span>
                <span className="block !text-goya-paper">universitario</span>
                <Placa className="mt-[0.14em] !text-[0.86em] tracking-[-0.02em]">de tecnología</Placa>
              </h1>
              <p className="m-0 mt-6 max-w-xl text-base leading-relaxed text-slate-100 lg:mt-8 lg:text-xl lg:leading-relaxed max-lg:[@media(max-height:680px)]:hidden">{ENTRADA}</p>
              <div className="mt-7">{botones}</div>
            </>
          }
        />
      )}

      <Seccion id="ideas" centrado rotulo="Lo decide la comunidad" titulo="Ideas y votos" intro="Los miembros proponen talleres, proyectos y eventos. Los votos ayudan a decidir qué hacemos primero." className="!pb-12">
        <Propuestas lista={datos?.propuestas ?? []} mio={mio} setMio={setMio} recargar={cargar} />
      </Seccion>

      <Seccion centrado rotulo="Capítulos" titulo="Lleva el Hub a tu universidad" intro="Con cinco personas ya puedes empezar. Mientras se juntan, entras al Capítulo Abierto, en línea.">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <PasosCapitulo />
          <Reveal className="self-start lg:sticky lg:top-28">
            <img src="/images/campus/cu-campus.webp" alt="Ciudad Universitaria en pixel art" width={1600} height={832} loading="lazy" className="mb-6 block h-auto w-full" />
            <ul className="m-0 list-none p-0">{capitulos.map((c) => <Capitulo key={c.universidad} id={c.universidad} miembros={c.miembros} />)}</ul>
          </Reveal>
        </div>
      </Seccion>

      <Seccion centrado rotulo="Rangos" titulo="El rango se gana" intro="Antes éramos un programa de embajadores. Ahora embajador es un rango al que cualquiera puede llegar con trabajo.">
        <Rangos />
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-relaxed text-slate-300">
          Los puntos de experiencia (XP) salen de lo que entregas, no de asistir. Esta es la primera versión: la
          comunidad la ajusta durante la Temporada 1, de enero a mayo de 2027.
        </p>
      </Seccion>

      <Seccion centrado rotulo="Manifiesto" titulo="En qué creemos">
        <Manifiesto />
      </Seccion>

      {quieto ? <div className="px-5 text-center">{lema}{unirme}</div> : <Cierre>{lema}{unirme}</Cierre>}
      <p className="mx-auto mb-0 mt-10 max-w-2xl px-5 pb-16 text-center text-[13px] leading-relaxed text-slate-400">
        CriptoUNAM es una comunidad estudiantil independiente. No es una dependencia de la UNAM ni un programa oficial de
        ninguna de las universidades que aparecen aquí.
      </p>
    </>
  )
}

export default Hub
