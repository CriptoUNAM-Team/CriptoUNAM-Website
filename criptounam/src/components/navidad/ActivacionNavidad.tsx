import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../Reveal'
import LogoCriptoUNAM from '../goya/LogoCriptoUNAM'
import { BITGET_REFERIDO } from '../../data/bitget'
import { rifaService, type EstadoRifa } from '../../services/rifa.service'

/**
 * Activación navideña con Bitget (17–31 dic 2026): 3 kits de merch entre
 * quienes hagan su primer trade de al menos 20 USD con la cuenta abierta con
 * el link de CriptoUNAM. La inscripción y el sorteo viven en /activacion
 * (rifa `bitget-activacion-navidad-2026`); pasada la fecha el bloque se oculta.
 */
export const ACTIVACION = {
  slug: 'bitget-activacion-navidad-2026',
  /** Jueves 31 de diciembre, 23:59:59 en CDMX (UTC−6). */
  cierra: Date.parse('2026-12-31T23:59:59-06:00'),
  /** El bloque sigue unos días más para anunciar a los ganadores. */
  ocultar: Date.parse('2027-01-11T06:00:00Z'),
}

function faltan(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000))
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60) }
}

const ActivacionNavidad: React.FC<{ activa: boolean }> = ({ activa }) => {
  const [ahora, setAhora] = useState(() => Date.now())
  const [estado, setEstado] = useState<EstadoRifa | null>(null)

  useEffect(() => {
    if (!activa) return
    const t = setInterval(() => setAhora(Date.now()), 30_000)
    const cargar = () => rifaService.estado(ACTIVACION.slug).then(setEstado).catch(() => {})
    cargar()
    const u = setInterval(cargar, 30_000)
    return () => {
      clearInterval(t)
      clearInterval(u)
    }
  }, [activa])

  if (ahora >= ACTIVACION.ocultar) return null
  const abierta = ahora < ACTIVACION.cierra
  const f = faltan(ACTIVACION.cierra - ahora)

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-16">
      <div className="min-w-0">
        <Reveal as="div" delay={80} className="flex items-center gap-4">
          <LogoCriptoUNAM className="h-10 w-auto" />
          <span aria-hidden="true" className="font-mono text-goya-paper/40">×</span>
          <img src="/images/trading/bitget-logo.svg" alt="Bitget" width={512} height={155} loading="lazy" className="h-6 w-auto" />
        </Reveal>

        <h2 id="bitget-navidad-titulo" className="m-0 mt-6">
          <Reveal
            as="span"
            delay={150}
            className="block font-display text-3xl font-semibold uppercase leading-[1.02] tracking-tight text-goya-paper sm:text-4xl md:text-5xl"
          >
            Gana 1 de <span className="text-goya-amber">3 kits de merch</span> de Bitget
          </Reveal>
        </h2>

        <Reveal as="div" delay={220} className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          {abierta ? (
            <div className="nv-cuenta" aria-label={`Faltan ${f.d} días, ${f.h} horas y ${f.m} minutos`}>
              {[
                [f.d, 'días'],
                [f.h, 'horas'],
                [f.m, 'min'],
              ].map(([n, l]) => (
                <span key={l as string}>
                  <b className="font-display text-3xl leading-none text-goya-paper">{String(n).padStart(2, '0')}</b>
                  <small className="font-mono text-[10px] uppercase tracking-label text-goya-paper/60">{l}</small>
                </span>
              ))}
            </div>
          ) : (
            <p className="m-0 font-mono text-[11px] uppercase tracking-label text-goya-paper/70">
              Inscripciones cerradas · sorteo en enero
            </p>
          )}
          <p className="m-0 font-mono text-[11px] uppercase leading-relaxed tracking-label text-goya-paper/60">
            {abierta && <>Hasta el 31 de diciembre</>}
            {abierta && estado && estado.inscritos > 0 && <br />}
            {estado && estado.inscritos > 0 && <>{estado.inscritos} participando</>}
          </p>
        </Reveal>
      </div>

      <Reveal as="div" delay={280} className="nv-rifa nv-activacion">
      <ol className="m-0 grid list-none gap-1.5 p-0 text-sm leading-relaxed text-slate-300">
        <li>
          <b className="text-goya-paper">1.</b> Abre tu cuenta de Bitget con el link de CriptoUNAM (si la abriste en el taller, ya la tienes).
        </li>
        <li>
          <b className="text-goya-paper">2.</b> Haz tu primer trade de al menos <b className="text-goya-paper">20 USD</b> antes de que termine el jueves 31.
        </li>
        <li>
          <b className="text-goya-paper">3.</b> Registra tu UID en criptounam.xyz/activacion para entrar al sorteo.
        </li>
      </ol>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/activacion"
          className="goya-cut inline-flex items-center justify-center bg-[#c8323c] px-5 py-2.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-paper no-underline transition-colors duration-300 hover:bg-goya-amber hover:text-goya-void"
          style={{ ['--cut' as string]: '9px' }}
        >
          {abierta ? 'Registrar mi UID' : 'Ver ganadores'}
        </Link>
        {abierta && (
          <a
            href={BITGET_REFERIDO.link}
            target="_blank"
            rel="noopener noreferrer"
            className="goya-cut inline-flex items-center justify-center border border-goya-amber/40 px-5 py-2.5 font-mono text-[11px] uppercase tracking-label text-goya-paper no-underline transition-colors duration-300 hover:border-goya-amber hover:text-goya-amber"
            style={{ ['--cut' as string]: '9px' }}
          >
            Crear mi cuenta en Bitget
          </a>
        )}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
        Mayores de 18. Validamos con Bitget la cuenta y el trade. Operar implica riesgo de pérdida. Link de afiliado de CriptoUNAM.
      </p>
      </Reveal>
    </div>
  )
}

export default ActivacionNavidad
