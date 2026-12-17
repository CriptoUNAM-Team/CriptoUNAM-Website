import React from 'react'
import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import LogoCriptoUNAM from './goya/LogoCriptoUNAM'
import { BITGET_REFERIDO } from '../data/bitget'
import '../styles/cuenta-bitget.css'

/**
 * Alianza CriptoUNAM × Bitget 2027: abre tu cuenta con el link de afiliado.
 *
 * Con el link (o el QR) la cuenta queda bajo CriptoUNAM, que es lo que nos deja
 * verificar participantes del torneo y entregar premios de rifas y talleres.
 */
const PASOS = [
  { n: '01', t: 'Escanea o abre el link', d: 'Te lleva al registro de Bitget con el código de CriptoUNAM ya puesto.' },
  { n: '02', t: 'Verifica tu cuenta', d: 'Completa el KYC y activa 2FA. Sin verificación no hay premios.' },
  { n: '03', t: 'Guarda tu UID', d: 'Es el número bajo tu nombre en el perfil. Con él te inscribes al torneo y a las rifas.' },
]

const BENEFICIOS = ['Torneo de Trading 2027', 'Rifas en USDT', 'Talleres de trading con API']

const CuentaBitget: React.FC = () => (
  <section
    id="bitget"
    aria-labelledby="bitget-cuenta-titulo"
    className="bg-cuenta goya-anchor relative overflow-hidden"
  >
    {/* Dos lentes que se cruzan: la alianza. */}
    <div aria-hidden="true" className="bg-cuenta-lentes">
      <span />
      <span />
    </div>

    <div className="relative mx-auto grid w-full max-w-[1500px] items-center gap-12 px-5 py-20 sm:px-8 md:px-12 md:py-28 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
      {/* La imagen oficial de la alianza, a todo lo ancho. */}
      <Reveal as="div" delay={60} className="lg:col-span-2">
        <img
          src="/images/trading/alianza-criptounam-bitget-2027.jpg"
          alt="CriptoUNAM × Bitget, Alianza 2027: talleres, torneo de trading y comunidad UNAM"
          width={1600}
          height={900}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full rounded-lg border border-[#00F0FF]/25 shadow-[0_30px_80px_rgba(0,0,0,0.45)]"
        />
      </Reveal>

      <div className="min-w-0">
        <Reveal as="p" delay={100} className="font-mono text-[11px] uppercase tracking-label text-[#00F0FF]">
          Alianza 2027 · CriptoUNAM × Bitget
        </Reveal>

        <Reveal as="div" delay={160} className="mt-6 flex items-center gap-5">
          <LogoCriptoUNAM className="h-12 w-auto sm:h-14" />
          <span aria-hidden="true" className="font-mono text-lg text-goya-paper/40">×</span>
          <img
            src="/images/trading/bitget-logo.svg"
            alt="Bitget"
            width={512}
            height={155}
            loading="lazy"
            className="h-7 w-auto sm:h-8"
          />
        </Reveal>

        <h2 id="bitget-cuenta-titulo" className="m-0 mt-7">
          <Reveal
            as="span"
            delay={220}
            className="block font-display text-4xl font-semibold uppercase leading-[0.98] tracking-tight text-goya-paper sm:text-5xl md:text-6xl"
          >
            Abre tu cuenta de Bitget <span className="text-[#00F0FF]">con CriptoUNAM</span>
          </Reveal>
        </h2>

        <Reveal as="p" delay={280} className="mt-5 max-w-xl text-sm leading-relaxed text-slate-300 md:text-base">
          Regístrate con nuestro link y tu cuenta queda dentro de la comunidad: así podemos validar tu
          participación en el torneo y mandarte los premios de rifas y talleres directo a tu UID.
        </Reveal>

        <Reveal as="div" delay={320} className="mt-6 flex flex-wrap gap-2">
          {BENEFICIOS.map((b) => (
            <span
              key={b}
              className="border border-[#00F0FF]/35 bg-[#00F0FF]/[0.06] px-3 py-1.5 font-mono text-[10px] uppercase tracking-label text-goya-paper/85"
            >
              {b}
            </span>
          ))}
        </Reveal>

        <div className="mt-9 grid gap-4 sm:grid-cols-3">
          {PASOS.map((p, i) => (
            <Reveal key={p.n} as="article" delay={360 + i * 90} className="bg-cuenta-paso">
              <p className="font-mono text-[11px] font-bold uppercase tracking-label text-[#00F0FF]">{p.n}</p>
              <h3 className="mt-2 font-display text-lg uppercase leading-tight tracking-wide text-goya-paper">{p.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{p.d}</p>
            </Reveal>
          ))}
        </div>

        <Reveal as="div" delay={640} className="mt-9 flex flex-col gap-3 sm:flex-row">
          <a
            href={BITGET_REFERIDO.link}
            target="_blank"
            rel="noopener noreferrer"
            className="goya-cut inline-flex items-center justify-center bg-[#00F0FF] px-6 py-3 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void no-underline transition-colors duration-300 hover:bg-goya-paper"
            style={{ ['--cut' as string]: '9px' }}
          >
            Crear mi cuenta en Bitget
          </a>
          <Link
            to="/trading"
            className="goya-cut inline-flex items-center justify-center border border-[#00F0FF]/40 px-6 py-3 font-mono text-[11px] uppercase tracking-label text-goya-paper no-underline transition-colors duration-300 hover:border-[#00F0FF] hover:text-[#00F0FF]"
            style={{ ['--cut' as string]: '9px' }}
          >
            Ver el torneo de trading
          </Link>
        </Reveal>

        <Reveal as="p" delay={700} className="mt-6 max-w-xl text-xs leading-relaxed text-slate-400">
          Solo mayores de 18 años. Operar criptoactivos implica riesgo de pérdida. CriptoUNAM nunca te pedirá
          contraseñas, códigos 2FA ni llaves de API con permiso de retiro.
        </Reveal>
      </div>

      {/* ── QR ─────────────────────────────────────────────────── */}
      <Reveal as="div" delay={300} variante="scale" className="mx-auto w-full max-w-sm">
        <div className="bg-cuenta-tarjeta">
          <p className="font-mono text-[11px] font-bold uppercase tracking-label text-[#00F0FF]">Escanea con tu celular</p>
          <a
            href={BITGET_REFERIDO.link}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-cuenta-qr"
            aria-label="Abrir el registro de Bitget con el link de CriptoUNAM"
          >
            <img
              src={BITGET_REFERIDO.qr}
              alt="QR para crear tu cuenta de Bitget con el link de CriptoUNAM"
              width={260}
              height={260}
              loading="lazy"
            />
          </a>
          <p className="mt-4 font-mono text-[11px] uppercase tracking-label text-goya-paper/60">O abre el link</p>
          <a
            href={BITGET_REFERIDO.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 block break-all font-mono text-sm text-[#00F0FF] no-underline hover:underline"
          >
            {BITGET_REFERIDO.link.replace('https://', '')}
          </a>
        </div>
      </Reveal>
    </div>
  </section>
)

export default CuentaBitget
