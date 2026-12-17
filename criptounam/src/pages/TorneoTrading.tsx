import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValueEvent,
  type MotionValue,
} from 'framer-motion'
import SEOHead from '../components/SEOHead'
import { BITGET_REFERIDO } from '../data/bitget'
import '../styles/torneo-trading.css'

/**
 * Landing del Torneo de Trading CriptoUNAM × Bitget (trading.criptounam.xyz).
 *
 * Todo lo que cambia entre ediciones vive en TORNEO: fechas, premios y reglas.
 * Lo que dice "Por anunciar" todavía no está confirmado con Bitget.
 */
const TORNEO = {
  nombre: 'Torneo de Trading',
  edicion: 'Edición 2027',
  /** Inscripción oficial a la competencia de Bitget dentro del equipo CriptoUNAM. */
  linkCompetencia:
    'https://www.bitget.com/es/activity/competitionNew/f81cc854704753a88164042c970fe69d?teamId=1530&name=BGUSER-8N38YYRS&clacCode=8N38YYRS',
  codigoEquipo: '8N38YYRS',
  /** Link de afiliado de CriptoUNAM en Bitget. Sin él no se puede competir por premios. */
  linkReferido: BITGET_REFERIDO.link,
  fechas: [
    { k: 'Registro', v: 'Abierto' },
    { k: 'Arranque', v: 'Por anunciar' },
    { k: 'Cierre', v: 'Por anunciar' },
    { k: 'Premiación', v: 'Por anunciar' },
  ],
  premios: [
    { lugar: '1.º', api: 'Por anunciar', manual: 'Por anunciar' },
    { lugar: '2.º', api: 'Por anunciar', manual: 'Por anunciar' },
    { lugar: '3.º', api: 'Por anunciar', manual: 'Por anunciar' },
  ],
}

const pasos = [
  {
    n: '01',
    t: 'Crea tu cuenta con el link de CriptoUNAM',
    d: 'Es el requisito para competir por premios: solo cuentan las cuentas registradas bajo nuestro link.',
  },
  { n: '02', t: 'Verifica tu cuenta', d: 'Completa el KYC y activa 2FA en Bitget. Sin verificación no hay premio.' },
  { n: '03', t: 'Inscríbete con tu Bitget UID', d: 'Lo encuentras en tu perfil de Bitget. Elige tu track: API o manual.' },
  { n: '04', t: 'Opera y sube en el ranking', d: 'Medimos tu rendimiento durante el torneo directo desde Bitget.' },
]

const faqs = [
  {
    q: '¿Qué es el Bitget UID?',
    a: 'Es el número de identificación de tu cuenta. En la app: toca tu foto de perfil y aparece debajo de tu nombre. Es público: no da acceso a tu cuenta.',
  },
  {
    q: 'Ya tengo cuenta en Bitget, ¿puedo participar?',
    a: 'Puedes inscribirte y operar, pero para competir por premios tu cuenta debe estar registrada bajo el link de CriptoUNAM. Si tu cuenta es anterior, crea una nueva con nuestro link.',
  },
  {
    q: '¿Cómo miden mi rendimiento?',
    a: 'Con las herramientas de afiliados de Bitget verificamos que tu UID esté bajo el link de CriptoUNAM y seguimos tu saldo, depósitos y volumen durante el torneo. Nunca te pedimos contraseñas ni llaves con permiso de retiro.',
  },
  {
    q: '¿Puedo estar en los dos tracks?',
    a: 'No. Cada UID compite en un solo track. Si automatizas parte de tu operación, inscríbete en el track API.',
  },
  {
    q: '¿Necesito saber programar?',
    a: 'Solo para el track API. Si nunca has hecho un bot, el repo del taller de CriptoUNAM te deja uno corriendo en cinco pasos.',
  },
  {
    q: '¿Tengo que arriesgar dinero?',
    a: 'Operar implica riesgo de pérdida. Opera solo lo que estés dispuesto a perder: esto es una competencia educativa, no asesoría financiera.',
  },
]

/* ─── datos de velas ─────────────────────────────────────────────────────── */

type Vela = { o: number; h: number; l: number; c: number }

/** Caminata aleatoria con semilla: las mismas velas en cada carga. */
function generarVelas(n: number, semilla: number, tendencia = 0.15): Vela[] {
  let s = semilla
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const out: Vela[] = []
  let c = 100
  for (let i = 0; i < n; i++) {
    const o = c
    c = o + (rnd() - 0.5 + tendencia * 0.1) * 6
    out.push({ o, c, h: Math.max(o, c) + rnd() * 2.5, l: Math.min(o, c) - rnd() * 2.5 })
  }
  return out
}

const Velas: React.FC<{ velas: Vela[]; visibles?: number; className?: string; ancho?: number; alto?: number }> = ({
  velas,
  visibles = velas.length,
  className,
  ancho = 1000,
  alto = 400,
}) => {
  const min = Math.min(...velas.map((v) => v.l))
  const max = Math.max(...velas.map((v) => v.h))
  const y = (p: number) => alto - ((p - min) / (max - min)) * alto
  const w = ancho / velas.length
  return (
    <svg viewBox={`0 0 ${ancho} ${alto}`} preserveAspectRatio="none" className={className} aria-hidden>
      {velas.slice(0, visibles).map((v, i) => {
        const sube = v.c >= v.o
        const x = i * w + w / 2
        return (
          <g key={i} className={sube ? 'tt-up' : 'tt-down'}>
            <line x1={x} x2={x} y1={y(v.h)} y2={y(v.l)} strokeWidth={Math.max(1, w * 0.08)} />
            <rect x={x - w * 0.32} width={w * 0.64} y={y(Math.max(v.o, v.c))} height={Math.max(1.5, Math.abs(y(v.o) - y(v.c)))} rx={1} />
          </g>
        )
      })}
    </svg>
  )
}

/* ─── piezas ─────────────────────────────────────────────────────────────── */

const Logos: React.FC<{ grande?: boolean }> = ({ grande }) => (
  <div className={`tt-logos ${grande ? 'tt-logos--xl' : ''}`}>
    <img src="/images/logo-criptounam-marca.png" alt="CriptoUNAM" className="tt-logo-cu" />
    <span className="tt-x">×</span>
    <img src="/images/trading/bitget-logo.svg" alt="Bitget" className="tt-logo-bg" />
  </div>
)

type Ticker = { s: string; p: number; c: number }
const TICKERS_RESPALDO: Ticker[] = ['BTC', 'ETH', 'SOL', 'BGB', 'XRP', 'DOGE', 'BNB', 'ADA'].map((s) => ({ s, p: NaN, c: NaN }))

function formatoPrecio(p: number) {
  if (!Number.isFinite(p)) return '—'
  return p >= 100 ? p.toLocaleString('en-US', { maximumFractionDigits: 2 }) : p.toLocaleString('en-US', { maximumFractionDigits: 4 })
}

const Cinta: React.FC = () => {
  const [datos, setDatos] = useState<Ticker[]>(TICKERS_RESPALDO)
  useEffect(() => {
    let vivo = true
    const cargar = () =>
      fetch('/api/trading?action=tickers')
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => vivo && j?.data?.length && setDatos(j.data))
        .catch(() => {})
    cargar()
    const t = window.setInterval(cargar, 20000)
    return () => {
      vivo = false
      window.clearInterval(t)
    }
  }, [])
  const fila = [...datos, ...datos]
  return (
    <div className="tt-cinta" aria-label="Precios de futuros en Bitget">
      <div className="tt-cinta-pista">
        {fila.map((t, i) => (
          <span key={i} className="tt-cinta-item">
            <b>{t.s}/USDT</b>
            <span>{formatoPrecio(t.p)}</span>
            {Number.isFinite(t.c) && (
              <span className={t.c >= 0 ? 'tt-verde' : 'tt-rojo'}>
                {t.c >= 0 ? '▲' : '▼'} {Math.abs(t.c).toFixed(2)}%
              </span>
            )}
          </span>
        ))}
      </div>
    </div>
  )
}

const Contador: React.FC<{ hasta: number; sufijo?: string }> = ({ hasta, sufijo = '' }) => {
  const ref = useRef<HTMLSpanElement>(null)
  const visto = useInView(ref, { once: true, margin: '-20% 0px' })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!visto) return
    let raf = 0
    const t0 = performance.now()
    const paso = (t: number) => {
      const k = Math.min(1, (t - t0) / 1400)
      setV(Math.round(hasta * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(paso)
    }
    raf = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(raf)
  }, [visto, hasta])
  return (
    <span ref={ref}>
      {v.toLocaleString('es-MX')}
      {sufijo}
    </span>
  )
}

const Aparece: React.FC<{ children: React.ReactNode; className?: string; desde?: 'abajo' | 'izq' | 'der'; retraso?: number }> = ({
  children,
  className,
  desde = 'abajo',
  retraso = 0,
}) => {
  const inicial = desde === 'izq' ? { x: -60 } : desde === 'der' ? { x: 60 } : { y: 40 }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...inicial }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.7, delay: retraso, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ─── secciones ──────────────────────────────────────────────────────────── */

const Hero: React.FC = () => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yVelas = useTransform(scrollYProgress, [0, 1], ['0%', '35%'])
  const escala = useTransform(scrollYProgress, [0, 1], [1, 0.86])
  const opacidad = useTransform(scrollYProgress, [0, 0.75], [1, 0])
  const velas = useMemo(() => generarVelas(70, 7, 0.4), [])
  return (
    <section ref={ref} className="tt-hero">
      <motion.div className="tt-hero-velas" style={{ y: yVelas }}>
        <Velas velas={velas} />
      </motion.div>
      <div className="tt-hero-grid" />
      <motion.div className="tt-hero-texto" style={{ scale: escala, opacity: opacidad }}>
        <Logos grande />
        <p className="tt-eyebrow">{TORNEO.edicion} · Convocatoria abierta</p>
        <h1>
          {TORNEO.nombre}
          <span className="tt-h1-sub">Algoritmos vs. instinto</span>
        </h1>
        <p className="tt-lead">
          Dos tracks, un ranking en vivo. Programa tu bot con la API de Bitget o demuestra tu lectura del mercado operando a mano.
        </p>
        <div className="tt-ctas">
          <a href={TORNEO.linkCompetencia} target="_blank" rel="noopener noreferrer" className="tt-btn tt-btn--primario">
            Inscríbete en Bitget
          </a>
          <a href="#registro" className="tt-btn">QR y código de equipo</a>
          <a href="#tracks" className="tt-btn">Ver tracks</a>
        </div>
      </motion.div>
      <div className="tt-scroll-hint" aria-hidden>
        <span />
      </div>
    </section>
  )
}

const Tracks: React.FC = () => (
  <section id="tracks" className="tt-seccion">
    <Aparece>
      <p className="tt-eyebrow">Dos formas de ganar</p>
      <h2>Elige tu track</h2>
    </Aparece>
    <div className="tt-tracks">
      <Aparece desde="izq" className="tt-track tt-track--api">
        <div className="tt-track-tag">Track 01 · API</div>
        <h3>API de Bitget y automatizaciones</h3>
        <p>Bots, scripts y estrategias automatizadas que operan con la API de Bitget. Gana quien mejor combine rendimiento y control de riesgo.</p>
        <pre className="tt-code">
          <span className="tt-c-k">def</span> <span className="tt-c-f">senal</span>(velas, p, pos):{'\n'}
          {'    '}rapida = ema(cierres, p[<span className="tt-c-s">"rapida"</span>]){'\n'}
          {'    '}lenta  = ema(cierres, p[<span className="tt-c-s">"lenta"</span>]){'\n'}
          {'    '}<span className="tt-c-k">return</span> <span className="tt-c-n">1</span> <span className="tt-c-k">if</span> rapida {'>'} lenta <span className="tt-c-k">else</span> <span className="tt-c-n">-1</span>
          <span className="tt-cursor" />
        </pre>
        <ul>
          <li>Python, JS o lo que quieras</li>
          <li>Repo base del taller CriptoUNAM × Bitget</li>
          <li>Ideal para ingeniería y desarrollo</li>
        </ul>
      </Aparece>
      <Aparece desde="der" className="tt-track tt-track--manual" retraso={0.1}>
        <div className="tt-track-tag">Track 02 · Manual</div>
        <h3>Trading manual</h3>
        <p>Tú lees el mercado y tú das clic. Spot o futuros, con tu análisis y tu disciplina como única ventaja.</p>
        <div className="tt-orden">
          <div className="tt-orden-tabs">
            <span className="tt-orden-buy">Comprar / Long</span>
            <span className="tt-orden-sell">Vender / Short</span>
          </div>
          <div className="tt-orden-fila"><span>Precio</span><b>Mercado</b></div>
          <div className="tt-orden-fila"><span>Cantidad</span><b>0.010 BTC</b></div>
          <div className="tt-orden-fila"><span>Stop loss</span><b>−2.0 %</b></div>
          <div className="tt-orden-barra"><span /></div>
        </div>
        <ul>
          <li>Desde la app o la web de Bitget</li>
          <li>Análisis técnico, fundamental o on-chain</li>
          <li>Abierto a toda la comunidad</li>
        </ul>
      </Aparece>
    </div>
  </section>
)

/** Pasos con una gráfica fija que se va dibujando con el scroll. */
const ComoParticipar: React.FC = () => {
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const progreso = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  const velas = useMemo(() => generarVelas(48, 42, 0.9), [])
  const [visibles, setVisibles] = useState(6)
  const [activo, setActivo] = useState(0)
  useMotionValueEvent(progreso, 'change', (v) => {
    setVisibles(Math.max(6, Math.round(v * velas.length)))
    setActivo(Math.min(pasos.length - 1, Math.floor(v * pasos.length * 0.999)))
  })
  const ultima = velas[Math.min(visibles, velas.length) - 1]
  const rendimiento = ((ultima.c / velas[0].o - 1) * 100).toFixed(1)
  return (
    <section ref={ref} className="tt-sticky-wrap" id="como">
      <div className="tt-sticky">
        <div className="tt-sticky-texto">
          <p className="tt-eyebrow">Cómo participar</p>
          <h2>Cuatro pasos para entrar al ranking</h2>
          <ol className="tt-pasos">
            {pasos.map((p, i) => (
              <li key={p.n} className={i === activo ? 'is-activo' : i < activo ? 'is-hecho' : ''}>
                <span className="tt-paso-n">{p.n}</span>
                <div>
                  <b>{p.t}</b>
                  <p>{p.d}</p>
                </div>
              </li>
            ))}
          </ol>
          {TORNEO.linkReferido ? (
            <a className="tt-btn tt-btn--primario" href={TORNEO.linkReferido} target="_blank" rel="noopener noreferrer">
              Crear cuenta con el link de CriptoUNAM
            </a>
          ) : (
            <a className="tt-btn tt-btn--primario" href={TORNEO.linkCompetencia} target="_blank" rel="noopener noreferrer">
              Inscribirme en Bitget con el equipo CriptoUNAM
            </a>
          )}
        </div>
        <div className="tt-chart">
          <div className="tt-chart-head">
            <span>BTC/USDT · 1H</span>
            <span className={Number(rendimiento) >= 0 ? 'tt-verde' : 'tt-rojo'}>
              {Number(rendimiento) >= 0 ? '+' : ''}
              {rendimiento}%
            </span>
          </div>
          <Velas velas={velas} visibles={visibles} className="tt-chart-svg" ancho={800} alto={420} />
          <BarraProgreso valor={progreso} />
        </div>
      </div>
    </section>
  )
}

const BarraProgreso: React.FC<{ valor: MotionValue<number> }> = ({ valor }) => (
  <div className="tt-chart-progreso">
    <motion.span style={{ scaleX: valor }} />
  </div>
)

const Medicion: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 40%'] })
  const curva = useSpring(scrollYProgress, { stiffness: 90, damping: 25 })
  return (
    <section className="tt-seccion" id="ranking">
      <Aparece>
        <p className="tt-eyebrow">Ranking</p>
        <h2>Cómo medimos</h2>
      </Aparece>
      <div className="tt-medicion" ref={ref}>
        <div className="tt-equity">
          <svg viewBox="0 0 600 260" aria-hidden>
            <defs>
              <linearGradient id="tt-g" x1="0" x2="1">
                <stop offset="0" stopColor="#E9AF3C" />
                <stop offset="1" stopColor="#00F0FF" />
              </linearGradient>
            </defs>
            {[50, 110, 170, 230].map((y) => (
              <line key={y} x1="0" x2="600" y1={y} y2={y} className="tt-equity-grid" />
            ))}
            <motion.path
              d="M0 220 C40 214 60 200 90 205 S150 170 180 178 S240 140 270 150 S320 110 350 122 S410 80 440 92 S500 50 530 58 S580 30 600 24"
              fill="none"
              stroke="url(#tt-g)"
              strokeWidth="4"
              strokeLinecap="round"
              style={{ pathLength: curva }}
            />
          </svg>
          <span className="tt-equity-label">Curva de capital</span>
        </div>
        <div className="tt-metricas">
          {[
            ['ROI %', 'Rendimiento sobre tu saldo durante el torneo, descontando depósitos.'],
            ['Riesgo', 'La caída máxima pesa: no gana quien apuesta todo a una vela.'],
            ['Volumen mínimo', 'Hay que operar de verdad para entrar al ranking.'],
            ['Juego limpio', 'Una cuenta por persona, registrada bajo el link de CriptoUNAM.'],
          ].map(([t, d], i) => (
            <Aparece key={t} retraso={i * 0.08} className="tt-metrica">
              <b>{t}</b>
              <p>{d}</p>
            </Aparece>
          ))}
        </div>
      </div>
      <p className="tt-nota">Reglas finales y criterios de desempate se publican antes del arranque.</p>
    </section>
  )
}

const Premios: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 90%', 'start 35%'] })
  const alturas = [
    useTransform(scrollYProgress, [0, 1], ['6%', '72%']),
    useTransform(scrollYProgress, [0, 1], ['6%', '52%']),
    useTransform(scrollYProgress, [0, 1], ['6%', '38%']),
  ]
  const orden = [1, 0, 2]
  return (
    <section className="tt-seccion" id="premios">
      <Aparece>
        <p className="tt-eyebrow">Premios</p>
        <h2>Un podio por track</h2>
      </Aparece>
      <div className="tt-podio" ref={ref}>
        {orden.map((i) => {
          const p = TORNEO.premios[i]
          return (
            <div key={p.lugar} className={`tt-podio-col tt-podio-${i + 1}`}>
              <div className="tt-podio-info">
                <span className="tt-podio-lugar">{p.lugar}</span>
                <span>API · {p.api}</span>
                <span>Manual · {p.manual}</span>
              </div>
              <motion.div className="tt-podio-barra" style={{ height: alturas[i] }} />
            </div>
          )
        })}
      </div>
      <p className="tt-nota">Para recibir premio tu cuenta debe estar registrada con el link de CriptoUNAM y verificada (KYC).</p>
    </section>
  )
}

const Cifras: React.FC = () => {
  const [st, setSt] = useState<{ api: number; manual: number } | null>(null)
  useEffect(() => {
    fetch('/api/trading?action=stats')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => j && setSt(j))
      .catch(() => {})
  }, [])
  const items: [React.ReactNode, string][] = [
    [<Contador key="a" hasta={2} />, 'tracks'],
    [<Contador key="b" hasta={24} sufijo="/7" />, 'el mercado no cierra'],
    [st ? <Contador key="c" hasta={st.api + st.manual} /> : '—', 'inscritos'],
    [<Contador key="d" hasta={4} />, 'años de CriptoUNAM'],
  ]
  return (
    <section className="tt-cifras">
      {items.map(([n, t], i) => (
        <div key={i}>
          <b>{n}</b>
          <span>{t}</span>
        </div>
      ))}
    </section>
  )
}

const Fechas: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] })
  return (
    <section className="tt-seccion" id="fechas">
      <Aparece>
        <p className="tt-eyebrow">Calendario</p>
        <h2>Fechas clave</h2>
      </Aparece>
      <div className="tt-linea" ref={ref}>
        <div className="tt-linea-base">
          <motion.span style={{ scaleX: scrollYProgress }} />
        </div>
        {TORNEO.fechas.map((f, i) => (
          <Aparece key={f.k} retraso={i * 0.1} className="tt-linea-item">
            <span className="tt-linea-punto" />
            <b>{f.k}</b>
            <span>{f.v}</span>
          </Aparece>
        ))}
      </div>
    </section>
  )
}

type Estado = { tipo: 'idle' | 'enviando' | 'ok' | 'error'; msg?: string; referido?: string }

const Registro: React.FC = () => {
  const [f, setF] = useState({ nombre: '', email: '', uid: '', track: 'api', usuario: '', universidad: '', acepta: false })
  const [estado, setEstado] = useState<Estado>({ tipo: 'idle' })
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF({ ...f, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value })

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setEstado({ tipo: 'enviando' })
    try {
      const r = await fetch('/api/trading?action=registro', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(f),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(j.error || 'No pudimos registrarte.')
      setEstado({ tipo: 'ok', referido: j.referido })
    } catch (err) {
      setEstado({ tipo: 'error', msg: err instanceof Error ? err.message : 'Error' })
    }
  }

  return (
    <section className="tt-seccion tt-registro" id="registro">
      <Aparece className="tt-bitget">
        <a className="tt-bitget-qr" href={TORNEO.linkCompetencia} target="_blank" rel="noopener noreferrer" aria-label="Abrir la inscripción al torneo en Bitget">
          <img src="/images/trading/qr-torneo-bitget.svg" alt="QR para inscribirte al torneo de Bitget con el equipo CriptoUNAM" width={220} height={220} loading="lazy" />
        </a>
        <div className="tt-bitget-texto">
          <p className="tt-eyebrow">Paso 1 · Inscripción en Bitget</p>
          <h2>Únete al equipo CriptoUNAM</h2>
          <p className="tt-lead">
            Escanea el QR con tu celular o abre el link: entras a la competencia de Bitget directo en el equipo de CriptoUNAM.
          </p>
          <div className="tt-bitget-codigo">
            <span>Código de equipo</span>
            <b>{TORNEO.codigoEquipo}</b>
          </div>
          <div className="tt-ctas">
            <a className="tt-btn tt-btn--primario" href={TORNEO.linkCompetencia} target="_blank" rel="noopener noreferrer">
              Inscribirme en Bitget →
            </a>
          </div>
          <p className="tt-nota">Después registra aquí abajo tu UID para aparecer en el ranking de CriptoUNAM.</p>
        </div>
      </Aparece>
      <div className="tt-registro-grid">
        <Aparece desde="izq">
          <p className="tt-eyebrow">Paso 2 · Ranking CriptoUNAM</p>
          <h2>Registra tu UID</h2>
          <p className="tt-lead">Solo necesitas tu Bitget UID. Nunca te pediremos contraseñas, códigos 2FA ni llaves de API.</p>
          <div className="tt-uid-ayuda">
            <b>¿Dónde está mi UID?</b>
            <span>App de Bitget → foto de perfil → el número debajo de tu nombre.</span>
          </div>
          {TORNEO.linkReferido && (
            <a className="tt-link" href={TORNEO.linkReferido} target="_blank" rel="noopener noreferrer">
              ¿Aún no tienes cuenta? Créala con el link de CriptoUNAM →
            </a>
          )}
        </Aparece>
        <Aparece desde="der">
          {estado.tipo === 'ok' ? (
            <div className="tt-form tt-form-ok">
              <h3>¡Estás dentro!</h3>
              {estado.referido === 'verificado' && <p>Tu UID está registrado bajo el link de CriptoUNAM. Compites por premios.</p>}
              {estado.referido === 'no_referido' && (
                <p>
                  Te inscribimos, pero tu UID no aparece bajo el link de CriptoUNAM: así no puedes recibir premios. Crea tu cuenta con nuestro link y vuelve a
                  registrarte con el nuevo UID.
                </p>
              )}
              {estado.referido === 'pendiente' && <p>Revisaremos que tu UID esté bajo el link de CriptoUNAM y te escribiremos al correo.</p>}
            </div>
          ) : (
            <form className="tt-form" onSubmit={enviar}>
              <div className="tt-track-switch" role="radiogroup" aria-label="Track">
                {[
                  ['api', 'API / Bots'],
                  ['manual', 'Manual'],
                ].map(([v, t]) => (
                  <label key={v} className={f.track === v ? 'is-on' : ''}>
                    <input type="radio" name="track" value={v} checked={f.track === v} onChange={set('track')} />
                    {t}
                  </label>
                ))}
              </div>
              <label>
                Bitget UID
                <input required inputMode="numeric" pattern="[0-9]{6,12}" placeholder="p. ej. 1234567890" value={f.uid} onChange={set('uid')} />
              </label>
              <label>
                Nombre
                <input required minLength={2} maxLength={80} value={f.nombre} onChange={set('nombre')} />
              </label>
              <label>
                Correo
                <input required type="email" maxLength={160} value={f.email} onChange={set('email')} />
              </label>
              <div className="tt-form-2">
                <label>
                  Usuario en X / Telegram <small>(opcional)</small>
                  <input maxLength={60} value={f.usuario} onChange={set('usuario')} />
                </label>
                <label>
                  Universidad <small>(opcional)</small>
                  <input maxLength={120} value={f.universidad} onChange={set('universidad')} />
                </label>
              </div>
              <label className="tt-check">
                <input type="checkbox" checked={f.acepta} onChange={set('acepta')} required />
                <span>Acepto las reglas del torneo y entiendo que operar tiene riesgo de pérdida.</span>
              </label>
              <button className="tt-btn tt-btn--primario" disabled={estado.tipo === 'enviando'}>
                {estado.tipo === 'enviando' ? 'Verificando UID…' : 'Inscribirme'}
              </button>
              {estado.tipo === 'error' && <p className="tt-error">{estado.msg}</p>}
            </form>
          )}
        </Aparece>
      </div>
    </section>
  )
}

const Faq: React.FC = () => (
  <section className="tt-seccion" id="faq">
    <Aparece>
      <p className="tt-eyebrow">Preguntas</p>
      <h2>FAQ</h2>
    </Aparece>
    <div className="tt-faq">
      {faqs.map((x, i) => (
        <Aparece key={x.q} retraso={i * 0.04}>
          <details>
            <summary>{x.q}</summary>
            <p>{x.a}</p>
          </details>
        </Aparece>
      ))}
    </div>
  </section>
)

/* ─── página ─────────────────────────────────────────────────────────────── */

const TorneoTrading: React.FC = () => {
  const { scrollYProgress } = useScroll()
  const barra = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })
  return (
    <div className="tt">
      <SEOHead
        title="Torneo de Trading CriptoUNAM × Bitget"
        description="Convocatoria al Torneo de Trading de CriptoUNAM y Bitget: track de API y bots, y track de trading manual. Inscríbete con tu Bitget UID."
        url="https://trading.criptounam.xyz"
      />
      <motion.div className="tt-progreso" style={{ scaleX: barra }} />
      <header className="tt-nav">
        <Logos />
        <nav>
          <a href="#tracks">Tracks</a>
          <a href="#como">Cómo participar</a>
          <a href="#premios">Premios</a>
          <a href="#faq">FAQ</a>
          <a href="#registro" className="tt-btn tt-btn--chico">Inscríbete</a>
        </nav>
      </header>
      <Hero />
      <Cinta />
      <Tracks />
      <Cifras />
      <ComoParticipar />
      <Medicion />
      <Premios />
      <Fechas />
      <Registro />
      <Faq />
      <footer className="tt-footer">
        <Logos />
        <p>Material educativo, no asesoría financiera. Operar criptoactivos implica riesgo de pérdida.</p>
        <p>
          <a href="https://criptounam.xyz">criptounam.xyz</a> · <a href="https://x.com/Cripto_UNAM">@Cripto_UNAM</a>
        </p>
      </footer>
    </div>
  )
}

export default TorneoTrading
