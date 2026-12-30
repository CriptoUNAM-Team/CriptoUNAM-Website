import React from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import SEOHead from '../../components/SEOHead'
import Avisame from '../../components/Avisame'
import Reveal from '../../components/Reveal'
import FotoPixel from '../../components/goya/FotoPixel'
import Seccion from '../../components/goya/Seccion'
import Cierre from '../../components/hub/Cierre'
import { ANIO_2027, CODIGO, COPA, EQUIPO, LETRA_G } from '../../components/hub/formas'
import { BOTON, BOTON_LINEA, CORTE } from '../../components/hub/piezas'
import { Pixel } from '../../components/hub/Pixel'
import type { Encuadre } from '../../components/hub/EscenaCubos'
import Recorrido, { Placa } from '../../components/hub/Recorrido'
import { EVENTOS_LUMA } from '../../data/eventosLuma'
import { CAPITULOS_GOYA, fotoGoyaGrande, fotoGoyaMedia } from '../../data/fotosGoya'
import { PODIOS_GOYA, RESUMEN_GOYA } from '../../data/ganadoresGoya'
import { GOYA_2027, PARADAS_GOYA } from '../../data/goya2027'
import { HACKATHON_INFO } from '../../data/hackathonInfo'
import { GRUPOS } from '../../data/hub'

const ENCUADRES: Encuadre[] = [[0.75, 0.5, 0.56], [0.75, 0.5, 0.52], [0.28, 0.5, 0.66], [0.74, 0.5, 0.6]]
const FORMAS = [LETRA_G, EQUIPO, CODIGO, COPA]

/** Anclas que vivían en /hackathon cuando era la página de 2026. */
const ANCLAS_2026 = ['ganadores', 'memoria', 'premios', 'tracks', 'tangem', 'talleres', 'stands', 'timeline', 'donde', 'sedes', 'patrocinadores', 'actualizaciones', 'faq']

const TABLERO = [
  { dato: 'Fecha', valor: GOYA_2027.fecha },
  { dato: 'Sede', valor: GOYA_2027.sede },
  { dato: 'Retos y premios', valor: GOYA_2027.retos },
  { dato: 'Registro', valor: GOYA_2027.registro },
]

const CIFRAS_2026 = [
  { valor: HACKATHON_INFO.horas, texto: 'horas para construir' },
  { valor: RESUMEN_GOYA.proyectosEntregados, texto: 'proyectos entregados' },
  { valor: EVENTOS_LUMA.filter((e) => e.serie === 'goya-2026').length, texto: 'talleres y mentorías' },
  { valor: PODIOS_GOYA.length, texto: 'podios' },
]

const FOTOS_2026 = ['auditorio-1', 'construir-1', 'stand-1', 'premiacion-1', 'construir-2'].map(
  (id) => CAPITULOS_GOYA.flatMap((c) => c.fotos).find((f) => f.id === id)!,
)

const SUMARSE: { titulo: string; texto: string; boton: string; to?: string; href?: string }[] = [
  { titulo: 'Propón un reto', texto: '¿Qué problema te gustaría ver resuelto? Publícalo en el tablero de ideas y que la comunidad vote.', boton: 'Ir a las ideas', to: '/hub#ideas' },
  { titulo: 'Encuentra equipo', texto: 'En los grupos hay gente de muchas carreras. Preséntate y empieza a platicar desde ahora.', boton: 'Entrar a WhatsApp', href: GRUPOS.whatsapp },
  { titulo: 'Súmate como aliado', texto: 'Empresas, protocolos y comunidades: escríbenos si quieres llevar un reto, un taller o mentores.', boton: 'Escribir por Telegram', href: GRUPOS.telegram },
]

const ENTRADA = 'Ya estamos preparando el siguiente. Deja tu correo y te avisamos en cuanto haya fecha y se abra el registro.'

const Goya2027: React.FC = () => {
  const { hash } = useLocation()
  const quieto = useReducedMotion()

  // Los correos y publicaciones de 2026 enlazan a /hackathon#ganadores y demás.
  if (ANCLAS_2026.includes(hash.slice(1))) return <Navigate to={`/hackathon/2026${hash}`} replace />

  const portada = (
    <>
      <h1 className="m-0 font-display text-[clamp(3.4rem,8.6vw,9rem)] font-bold uppercase leading-[0.86] tracking-[-0.04em] text-goya-paper">
        <span className="block !text-goya-paper">Goya</span>
        <span className="block !text-goya-paper">Hack</span>
        <Placa className="mt-[0.16em] !text-[0.7em] tracking-[-0.02em]">2027</Placa>
      </h1>
      <p className="m-0 mt-6 max-w-lg text-base leading-relaxed text-slate-100 lg:mt-8 lg:text-xl lg:leading-relaxed max-lg:[@media(max-height:680px)]:hidden">{ENTRADA}</p>
      <div className="mt-7 flex flex-wrap gap-3">
        <a href="#avisame" className={BOTON} style={CORTE}>Avísame <ArrowRight size={13} aria-hidden="true" /></a>
        <Link to="/hackathon/2026" className={BOTON_LINEA} style={CORTE}>Ver la edición 2026</Link>
      </div>
    </>
  )

  return (
    <>
      <SEOHead
        title="GOYA HACK 2027 · Hackathon universitario de CriptoUNAM"
        description="La próxima edición del hackathon universitario de CriptoUNAM. Deja tu correo y te avisamos cuando haya fecha y registro."
        image="/images/goya-hack/auditorio-1.webp"
        url="https://criptounam.xyz/hackathon"
        type="website"
      />

      {quieto ? (
        <>
          <header className="mx-auto grid w-full max-w-[1500px] items-center gap-10 px-5 pt-16 sm:px-8 md:px-12 lg:grid-cols-2">
            <div>{portada}</div>
            <Pixel mapa={LETRA_G} className="mx-auto w-48 lg:w-72" />
          </header>
          <Seccion centrado rotulo="Cómo se vive" titulo="De la idea al escenario">
            <div className="grid gap-5 md:grid-cols-3">
              {PARADAS_GOYA.map((p, i) => (
                <article key={p.id} className="goya-panel h-full">
                  <div className="p-6 sm:p-7">
                    <Pixel mapa={FORMAS[i + 1]} className="h-24" />
                    <h3 className="m-0 mt-6 font-display text-2xl uppercase text-goya-paper">{p.nombre}</h3>
                    <p className="m-0 mt-1 text-sm font-semibold !text-goya-amber">{p.lema}</p>
                    <p className="m-0 mt-4 text-base leading-relaxed !text-slate-200">{p.texto}</p>
                  </div>
                </article>
              ))}
            </div>
          </Seccion>
        </>
      ) : (
        <Recorrido ancho={ENCUADRES} formas={FORMAS} paradas={PARADAS_GOYA} portada={portada} />
      )}

      <section id="avisame" className="goya-anchor mx-auto w-full max-w-[1500px] px-5 py-24 sm:px-8 md:px-12 md:py-32">
        <div className="grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-20">
          <Reveal>
            <h2 className="m-0 font-display text-4xl font-semibold uppercase leading-[0.98] tracking-tight text-goya-paper sm:text-5xl md:text-6xl">Entérate primero</h2>
            <p className="m-0 mt-5 max-w-lg text-base leading-relaxed !text-slate-200 lg:text-lg">
              Te llega por el newsletter de CriptoUNAM: el anuncio de la fecha, los retos y el día que abra el registro.
            </p>
            <Avisame fuente="goya-2027" className="mt-8 max-w-xl" />
          </Reveal>
          <Reveal delay={160}>
            <dl className="m-0">
              {TABLERO.map((t) => (
                <div key={t.dato} className="flex items-center justify-between gap-6 border-t border-goya-amber/30 py-5 last:border-b">
                  <dt className="font-display text-xl uppercase text-goya-paper sm:text-2xl">{t.dato}</dt>
                  <dd className={`m-0 text-right text-base ${t.valor ? 'font-semibold text-goya-amber' : 'text-slate-300'}`}>
                    {t.valor ?? (
                      <span className="inline-flex items-center gap-3 !text-slate-300">
                        <span aria-hidden="true" className="goya-blink h-2.5 w-2.5 bg-goya-amber" /> Por anunciar
                      </span>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <Seccion centrado rotulo="Desde ahora" titulo="No esperes a la fecha" className="!pt-10">
        <ul className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
          {SUMARSE.map((s, i) => {
            const clase = `${BOTON_LINEA} mt-auto w-fit`
            return (
              <li key={s.titulo} className="goya-panel goya-panel-hover">
                <Reveal delay={100 + i * 90} className="flex h-full flex-col p-7 sm:p-8">
                  <h3 className="m-0 font-display text-2xl uppercase leading-tight text-goya-paper sm:text-3xl">{s.titulo}</h3>
                  <p className="m-0 mb-8 mt-4 text-base leading-relaxed !text-slate-200">{s.texto}</p>
                  {s.to ? (
                    <Link to={s.to} className={clase} style={CORTE}>{s.boton}</Link>
                  ) : (
                    <a href={s.href} target="_blank" rel="noopener noreferrer" className={clase} style={CORTE}>{s.boton}</a>
                  )}
                </Reveal>
              </li>
            )
          })}
        </ul>
      </Seccion>

      <Seccion centrado rotulo="Edición 2026" titulo="Así estuvo el anterior" intro="Del 22 al 25 de septiembre de 2026, en la Facultad de Ingeniería de la UNAM y en línea." className="!pt-10">
        <dl className="m-0 mb-10 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4">
          {CIFRAS_2026.map((c) => (
            <div key={c.texto} className="flex flex-col-reverse border-t-2 border-goya-amber pt-4">
              <dt className="mt-2 text-base text-slate-200">{c.texto}</dt>
              <dd className="m-0 font-display text-5xl font-bold leading-none text-goya-paper sm:text-7xl">{c.valor}</dd>
            </div>
          ))}
        </dl>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {FOTOS_2026.map((f, k) => (
            <div
              key={f.id}
              className={`goya-cut relative overflow-hidden bg-goya-navy ${k === 0 ? 'col-span-2 aspect-[3/2] md:row-span-2 md:aspect-auto' : 'aspect-[4/3]'}`}
              style={{ ['--cut' as string]: k === 0 ? '22px' : '12px' }}
            >
              <FotoPixel src={k === 0 ? fotoGoyaGrande(f.id) : fotoGoyaMedia(f.id)} alt={f.pie} foco={f.foco} delay={k * 90} />
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/hackathon/2026#ganadores" className={BOTON} style={CORTE}>Ver ganadores <ArrowRight size={13} aria-hidden="true" /></Link>
          <Link to="/hackathon/proyectos" className={BOTON_LINEA} style={CORTE}>Los {RESUMEN_GOYA.proyectosEntregados} proyectos</Link>
          <Link to="/hackathon/2026" className={BOTON_LINEA} style={CORTE}>Página de 2026</Link>
        </div>
      </Seccion>

      {!quieto && (
        <Cierre letras={ANIO_2027}>
          <p className="mx-auto mb-8 mt-0 max-w-3xl font-display text-2xl uppercase leading-tight text-goya-paper sm:text-4xl">
            El próximo proyecto ganador <span className="text-goya-amber">puede ser el tuyo</span>
          </p>
          <a href="#avisame" className={BOTON} style={CORTE}>Avísame</a>
        </Cierre>
      )}
    </>
  )
}

export default Goya2027
