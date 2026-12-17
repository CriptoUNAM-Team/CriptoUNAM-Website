import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import LogoCriptoUNAM from '../goya/LogoCriptoUNAM'
import PixelColor from './PixelColor'
import ActivacionNavidad from './ActivacionNavidad'
import { BITMAP_ARBOL, PALETA_ARBOL } from './bitmapsNavidad'
import { useAnimacionActiva } from '../../hooks/useAnimacionActiva'
import { rifaService, type EstadoRifa } from '../../services/rifa.service'
import '../../styles/navidad.css'

/**
 * Taller CriptoUNAM × Bitget y posada de 4 años (15 de diciembre de 2026).
 *
 * Los datos salen de la presentación del taller. Pasado el día, la sección
 * cambia el rótulo a "gracias" y quita "Cómo llegar"; para la siguiente
 * temporada basta con editar EVENTO.
 */
const EVENTO = {
  fecha: 'Martes 15 de diciembre',
  /** Medianoche del 16 en CDMX (UTC−6). */
  termina: Date.parse('2026-12-16T06:00:00Z'),
  lugar: 'Comunal Insurgentes',
  direccion: 'Av. Insurgentes Sur 1458, CDMX',
  mapa:
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent('Comunal Insurgentes, Av. Insurgentes Sur 1458, Ciudad de México'),
  bloques: [
    {
      hora: '14:00 – 17:00',
      titulo: 'Taller de trading algorítmico',
      detalle:
        'Tu API key de Bitget, un bot en 5 pasos y estrategias diseñadas con Claude. Trae tu laptop.',
      extra: 'Rifa: 4 × 20 USD en Bitget y 4 membresías de Claude',
    },
    {
      hora: '18:00',
      titulo: 'Posadita y 4.º aniversario',
      detalle: 'Cerramos el año juntos en la cafetería de Comunal: cuatro años de comunidad Web3 en la UNAM.',
      extra: 'Abierto a toda la comunidad',
    },
  ],
}

/** Torneo de trading de Bitget: inscripción en el equipo CriptoUNAM. */
/** La rifa del taller: 4 + 4 premios (los mismos que `RIFAS` en api/_lib/rifa.ts). */
const RIFA_PREMIOS = [
  { id: 'claude', label: 'Membresías de 1 mes de Claude', nota: 'Un mes de Claude para ti' },
  { id: 'bitget', label: '20 USD en Bitget', nota: 'Directo a tu UID de Bitget' },
]

const TORNEO_BITGET = {
  link: 'https://www.bitget.com/es/activity/competitionNew/f81cc854704753a88164042c970fe69d?teamId=1530&name=BGUSER-8N38YYRS&clacCode=8N38YYRS',
  codigo: '8N38YYRS',
  qr: '/images/trading/qr-torneo-bitget.svg',
}

/** Copos fijos (sin azar en el render): posición, tamaño, duración y desfase. */
const COPOS = Array.from({ length: 34 }, (_, i) => ({
  izq: (i * 37) % 100,
  lado: 2 + (i % 3) * 2,
  dur: 9 + ((i * 7) % 8),
  retraso: -((i * 1.9) % 14),
  deriva: ((i % 5) - 2) * 14,
}))

/** Guirnalda de foquitos que cuelga del borde superior. */
const FOCOS = Array.from({ length: 28 }, (_, i) => i)

const EventoBitgetNavidad: React.FC = () => {
  const { activa, ref } = useAnimacionActiva<HTMLElement>()
  const finalizado = useMemo(() => Date.now() >= EVENTO.termina, [])
  // Inscritos y lugares sorteados, en vivo desde /api/rifa.
  const [rifa, setRifa] = useState<EstadoRifa | null>(null)
  useEffect(() => {
    if (!activa) return
    const cargar = () => rifaService.estado().then(setRifa).catch(() => {})
    cargar()
    const t = setInterval(cargar, 15000)
    return () => clearInterval(t)
  }, [activa])

  return (
    <section
      ref={ref}
      id="bitget-navidad"
      aria-labelledby="bitget-navidad-titulo"
      className={`nv-escena goya-anchor relative overflow-hidden ${activa ? '' : 'nv-quieto'}`}
    >
      {/* Nieve en cuadritos */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {COPOS.map((c, i) => (
          <span
            key={i}
            className="nv-copo"
            style={
              {
                left: `${c.izq}%`,
                width: c.lado,
                animationDuration: `${c.dur}s`,
                animationDelay: `${c.retraso}s`,
                '--deriva': `${c.deriva}px`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Guirnalda */}
      <div aria-hidden="true" className="nv-guirnalda">
        {FOCOS.map((i) => (
          <span key={i} className={`nv-foco nv-foco--${i % 4}`} style={{ animationDelay: `${(i % 4) * 0.4}s` }} />
        ))}
      </div>

      <div className="relative mx-auto grid w-full max-w-[1500px] items-center gap-12 px-5 pb-20 pt-24 sm:px-8 md:px-12 md:pb-28 md:pt-32 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        {/* ── Texto ─────────────────────────────────────────────── */}
        <div className="min-w-0">
          <Reveal as="p" delay={100} className="font-mono text-[11px] uppercase tracking-label text-goya-amber">
            {finalizado ? 'Gracias por venir · cerramos el año' : `${EVENTO.fecha} · ${EVENTO.lugar}`}
          </Reveal>

          <Reveal as="div" delay={160} className="mt-6 flex items-center gap-5">
            <LogoCriptoUNAM className="h-12 w-auto sm:h-14" />
            <span aria-hidden="true" className="font-mono text-lg text-goya-paper/40">×</span>
            <img
              src="/images/trading/bitget-logo.svg"
              alt="Bitget"
              width={376}
              height={112}
              loading="lazy"
              className="h-7 w-auto sm:h-8"
            />
          </Reveal>

          <h2 id="bitget-navidad-titulo" className="m-0 mt-7">
            <Reveal
              as="span"
              delay={220}
              className="block font-display text-4xl font-semibold uppercase leading-[0.98] tracking-tight text-goya-paper sm:text-5xl md:text-6xl"
            >
              Trading con Bitget <span className="text-goya-amber">y posada</span> de 4 años
            </Reveal>
          </h2>

          <Reveal as="p" delay={280} className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
            Una tarde para aprender a automatizar estrategias con la API de Bitget y, al terminar, celebrar
            cuatro años de CriptoUNAM con la comunidad.
          </Reveal>

          <ActivacionNavidad activa={activa} />

          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {EVENTO.bloques.map((b, i) => (
              <Reveal
                key={b.titulo}
                as="article"
                delay={340 + i * 110}
                className={`nv-tarjeta ${i === 1 ? 'nv-tarjeta--fiesta' : ''}`}
              >
                <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">{b.hora}</p>
                <h3 className="mt-2 font-display text-xl uppercase leading-tight tracking-wide text-goya-paper">
                  {b.titulo}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{b.detalle}</p>
                <p className="mt-3 font-mono text-[10px] uppercase tracking-label text-goya-paper/60">{b.extra}</p>
              </Reveal>
            ))}
          </div>

          <Reveal as="div" delay={480} className="nv-rifa mt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">
                Rifa navideña · 8 premios
              </p>
              {rifa && (
                <p className="font-mono text-[11px] uppercase tracking-label text-goya-paper/60">
                  {rifa.inscritos} en la tómbola
                </p>
              )}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {RIFA_PREMIOS.map((p) => {
                const sorteados = rifa?.premios.find((x) => x.id === p.id)?.ganadores.length ?? 0
                return (
                  <div key={p.id} className="nv-rifa-premio">
                    <p className="font-display text-4xl font-semibold leading-none text-goya-amber">4 ×</p>
                    <p className="mt-1 font-display text-lg uppercase leading-tight tracking-wide text-goya-paper">{p.label}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-label text-goya-paper/60">
                      {sorteados ? `${sorteados} de 4 sorteados` : p.nota}
                    </p>
                  </div>
                )
              })}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Entra con Privy, escribe tu UID de Bitget y ya estás dentro. Cantamos a los ganadores en vivo en el taller.
            </p>
            <Link
              to="/rifa"
              className="goya-cut mt-4 inline-flex items-center justify-center bg-[#c8323c] px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-paper no-underline transition-colors duration-300 hover:bg-goya-amber hover:text-goya-void"
              style={{ ['--cut' as string]: '9px' }}
            >
              {finalizado ? 'Ver ganadores' : 'Entrar a la rifa'}
            </Link>
          </Reveal>

          <Reveal as="div" delay={520} className="nv-torneo mt-6">
            <a
              href={TORNEO_BITGET.link}
              target="_blank"
              rel="noopener noreferrer"
              className="nv-torneo-qr"
              aria-label="Abrir la inscripción al torneo de trading de Bitget"
            >
              <img src={TORNEO_BITGET.qr} alt="QR para inscribirte al torneo de Bitget con el equipo CriptoUNAM" width={150} height={150} loading="lazy" />
            </a>
            <div className="min-w-0">
              <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">Torneo de trading Bitget</p>
              <h3 className="mt-2 font-display text-xl uppercase leading-tight tracking-wide text-goya-paper">
                Compite en el equipo CriptoUNAM
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                Escanea el QR o abre el link para inscribirte. Código de equipo{' '}
                <b className="font-mono tracking-wider text-goya-amber">{TORNEO_BITGET.codigo}</b>.
              </p>
              <a
                href={TORNEO_BITGET.link}
                target="_blank"
                rel="noopener noreferrer"
                className="goya-cut mt-4 inline-flex items-center justify-center bg-goya-amber px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void no-underline transition-colors duration-300 hover:bg-goya-paper"
                style={{ ['--cut' as string]: '9px' }}
              >
                Inscribirme al torneo
              </a>
            </div>
          </Reveal>

          <Reveal as="p" delay={560} className="mt-6 text-sm text-slate-300">
            <b className="text-goya-paper">{EVENTO.lugar}.</b> {EVENTO.direccion}
          </Reveal>

          <Reveal as="div" delay={620} className="mt-8 flex flex-col gap-3 sm:flex-row">
            {!finalizado && (
              <a
                href={EVENTO.mapa}
                target="_blank"
                rel="noopener noreferrer"
                className="goya-cut inline-flex items-center justify-center bg-goya-amber px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void no-underline transition-colors duration-300 hover:bg-goya-paper"
                style={{ ['--cut' as string]: '9px' }}
              >
                Cómo llegar
              </a>
            )}
            <Link
              to="/trading"
              className="goya-cut inline-flex items-center justify-center border border-goya-amber/40 px-6 py-3 font-mono text-[11px] uppercase tracking-label text-goya-paper no-underline transition-colors duration-300 hover:border-goya-amber hover:text-goya-amber"
              style={{ ['--cut' as string]: '9px' }}
            >
              Ver el torneo completo
            </Link>
          </Reveal>
        </div>

        {/* ── Árbol ─────────────────────────────────────────────── */}
        <div className="relative mx-auto w-full max-w-[460px]">
          <div aria-hidden="true" className="nv-halo" />
          <div className="relative">
            {/* El emblema es la estrella del árbol. */}
            <div className="nv-estrella">
              <img
                src="/images/emblema-criptounam.png"
                alt=""
                width={292}
                height={292}
                loading="lazy"
                className="h-full w-full"
              />
            </div>
            <PixelColor
              bitmap={BITMAP_ARBOL}
              paleta={PALETA_ARBOL}
              titulo="Árbol de Navidad en pixel art con el emblema de CriptoUNAM, luces y regalos"
              clases={{ '1': 'nv-luz', '2': 'nv-luz', '3': 'nv-luz', '4': 'nv-luz' }}
              className="relative -mt-[2%] block h-auto w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
            />
          </div>
          <p className="nv-sello font-display uppercase" aria-hidden="true">
            <span>4</span> años
          </p>
        </div>
      </div>
    </section>
  )
}

export default EventoBitgetNavidad
