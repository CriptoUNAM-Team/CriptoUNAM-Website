import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useSearchParams } from 'react-router-dom'
import { useWallet } from '../context/WalletContext'
import { useAdmin } from '../hooks/useAdmin'
import { rifaService, RIFA_TALLER, type AdminRifa, type SorteoRifa, type CorreosRifa } from '../services/rifa.service'
import { RIFAS_SITIO } from '../data/rifas'
import LogoCriptoUNAM from '../components/goya/LogoCriptoUNAM'
import { ArbolCriptoUNAM, Guirnalda, Nieve } from '../components/navidad/AdornosNavidad'
import '../styles/rifa.css'

/**
 * /rifa/tombola — la ruleta para el proyector (solo organizadores).
 *
 * El servidor elige al ganador (crypto.randomInt) y devuelve la tómbola exacta
 * con la que sorteó; la ruleta pinta esa tómbola y gira hasta su gajo. Así lo
 * que se ve en pantalla y lo que queda guardado son lo mismo.
 *
 * Teclas: espacio sortea · 1/2 cambia de premio · P abre participantes.
 * Qué rifa se sortea va en la URL (?rifa=<slug>); sin ella, la del taller.
 */

const COLORES = ['#1F8A4C', '#C8323C', '#13603A', '#E9AF3C', '#0E6B78', '#8E1F2A']
const GIRO_MS = 6500
const corta = (w: string) => (w ? `${w.slice(0, 6)}…${w.slice(-4)}` : '')

type Gajo = { id: number; nombre: string }

/** Ruleta en SVG: N gajos, el 0 empieza arriba y avanzan en sentido horario. */
const Ruleta: React.FC<{ gajos: Gajo[]; giro: number; girando: boolean }> = ({ gajos, giro, girando }) => {
  const n = Math.max(1, gajos.length)
  const R = 500
  const conNombres = gajos.length > 0 && gajos.length <= 72
  const fuente = Math.max(11, Math.min(34, 900 / n))
  const maxLetras = Math.max(8, Math.round(26 - n / 6))

  const punto = (ang: number, r: number) => {
    const rad = ((ang - 90) * Math.PI) / 180
    return [R + r * Math.cos(rad), R + r * Math.sin(rad)]
  }

  return (
    <div className="rf-ruleta">
      <svg
        viewBox={`0 0 ${R * 2} ${R * 2}`}
        className="rf-ruleta-disco"
        style={{
          transform: `rotate(${giro}deg)`,
          transition: girando ? `transform ${GIRO_MS}ms cubic-bezier(0.12, 0.75, 0.12, 1)` : 'none',
        }}
        aria-hidden="true"
      >
        <circle cx={R} cy={R} r={R} fill="#0b1a33" />
        {gajos.length === 0 && <circle cx={R} cy={R} r={R - 8} fill="#13603A" />}
        {gajos.length === 1 && <circle cx={R} cy={R} r={R - 8} fill={COLORES[0]} />}
        {gajos.length > 1 &&
          gajos.map((g, i) => {
            const a0 = (i * 360) / n
            const a1 = ((i + 1) * 360) / n
            const [x0, y0] = punto(a0, R - 8)
            const [x1, y1] = punto(a1, R - 8)
            const color = COLORES[(i + (n % COLORES.length === 1 && i === n - 1 ? 1 : 0)) % COLORES.length]
            return (
              <path
                key={g.id}
                d={`M${R},${R} L${x0},${y0} A${R - 8},${R - 8} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1} Z`}
                fill={color}
                stroke="#06101f"
                strokeWidth={n > 120 ? 0.5 : 2}
              />
            )
          })}
        {conNombres &&
          gajos.map((g, i) => {
            const centro = ((i + 0.5) * 360) / n
            const nombre = g.nombre.length > maxLetras ? g.nombre.slice(0, maxLetras - 1) + '…' : g.nombre
            return (
              <text
                key={`t${g.id}`}
                x={R}
                y={R}
                transform={`rotate(${centro - 90} ${R} ${R}) translate(${R - 30} 0)`}
                textAnchor="end"
                dominantBaseline="middle"
                fontSize={fuente}
                fontWeight={700}
                fill="#ECF7FF"
                fontFamily="Archivo, system-ui, sans-serif"
              >
                {nombre}
              </text>
            )
          })}
        {/* Foquitos del borde */}
        {Array.from({ length: 36 }, (_, i) => {
          const [x, y] = punto(i * 10, R - 4)
          return <rect key={`f${i}`} x={x - 7} y={y - 7} width={14} height={14} fill={['#FF5A5F', '#FFD36B', '#00F0FF', '#FFFFFF'][i % 4]} className="nv-luz" style={{ ['--k' as string]: i }} />
        })}
      </svg>
      {/* Centro: el emblema, fijo */}
      <div className="rf-ruleta-centro">
        <img src="/images/emblema-criptounam.png" alt="" width={292} height={292} />
      </div>
      {/* Aguja en cuadritos */}
      <svg viewBox="0 0 50 60" className="rf-aguja" aria-hidden="true" shapeRendering="crispEdges">
        {[
          [0, 0, 50], [5, 10, 40], [10, 20, 30], [15, 30, 20], [20, 40, 10],
        ].map(([x, y, w]) => (
          <rect key={y} x={x} y={y} width={w} height={10} fill={y === 0 ? '#ECF7FF' : '#E9AF3C'} />
        ))}
      </svg>
    </div>
  )
}

/** Confeti en cuadritos, en canvas, solo al cantar un ganador. */
function useConfeti() {
  const ref = useRef<HTMLCanvasElement | null>(null)
  const lanzar = useCallback(() => {
    const cv = ref.current
    if (!cv || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const dpr = window.devicePixelRatio || 1
    cv.width = innerWidth * dpr
    cv.height = innerHeight * dpr
    const cx = cv.getContext('2d')!
    const cols = ['#FF5A5F', '#FFD36B', '#00F0FF', '#ECF7FF', '#3FC27A', '#E9AF3C']
    let ps = Array.from({ length: 240 }, (_, i) => ({
      x: cv.width * (0.2 + Math.random() * 0.6),
      y: cv.height * 0.45,
      vx: (Math.random() - 0.5) * 28 * dpr,
      vy: (-Math.random() * 26 - 8) * dpr,
      l: (6 + Math.random() * 8) * dpr,
      c: cols[i % cols.length],
      v: 1,
    }))
    const paso = () => {
      cx.clearRect(0, 0, cv.width, cv.height)
      ps = ps.filter((p) => p.v > 0 && p.y < cv.height + 40)
      for (const p of ps) {
        p.vy += 0.7 * dpr
        p.vx *= 0.99
        p.x += p.vx
        p.y += p.vy
        p.v -= 0.006
        cx.globalAlpha = Math.max(0, p.v)
        cx.fillStyle = p.c
        cx.fillRect(Math.round(p.x), Math.round(p.y), p.l, p.l)
      }
      if (ps.length) requestAnimationFrame(paso)
      else cx.clearRect(0, 0, cv.width, cv.height)
    }
    requestAnimationFrame(paso)
  }, [])
  return { ref, lanzar }
}

const RifaTombola: React.FC = () => {
  const { ready, isConnected, connectWallet } = useWallet()
  const { isAdmin, cargandoAdmin } = useAdmin()
  const [params, setParams] = useSearchParams()
  const slug = RIFAS_SITIO[params.get('rifa') ?? ''] ? (params.get('rifa') as string) : RIFA_TALLER
  const textos = RIFAS_SITIO[slug]

  const [datos, setDatos] = useState<AdminRifa | null>(null)
  const [premio, setPremio] = useState<string>('')
  const [gajos, setGajos] = useState<Gajo[]>([])
  const [giro, setGiro] = useState(0)
  const [girando, setGirando] = useState(false)
  const [cantado, setCantado] = useState<SorteoRifa | null>(null)
  const [panel, setPanel] = useState(false)
  const [filtro, setFiltro] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  /** Envío de correos: 'confirmar' pide un segundo clic antes de escribirle a los ganadores. */
  const [envio, setEnvio] = useState<'listo' | 'confirmar' | 'enviando'>('listo')
  /** Igual que `envio`, para el correo de agradecimiento a todos los inscritos. */
  const [gracias, setGracias] = useState<'listo' | 'confirmar' | 'enviando'>('listo')
  const [informe, setInforme] = useState<Extract<CorreosRifa, { prueba: false }>['resultados'] | null>(null)
  const { ref: confetiRef, lanzar } = useConfeti()

  const girandoRef = useRef(false)
  girandoRef.current = girando

  const avisar = (m: string) => {
    setAviso(m)
    window.setTimeout(() => setAviso((a) => (a === m ? null : a)), 2600)
  }

  const cargar = useCallback(() => {
    rifaService
      .admin(slug)
      .then((d) => {
        // Si cambiaron de rifa mientras llegaba la respuesta, se descarta.
        if (d.slug !== slug) return
        setDatos(d)
        setPremio((p) => (d.premios.some((x) => x.id === p) ? p : d.premios[0]?.id || ''))
      })
      .catch((e) => avisar(e?.message || 'No pudimos leer la rifa'))
  }, [slug])

  useEffect(() => {
    if (!isAdmin) return
    cargar()
    const t = setInterval(cargar, 5000)
    return () => clearInterval(t)
  }, [isAdmin, cargar])

  /** La tómbola: activos que no han ganado. Mientras gira, la ruleta no cambia. */
  const tombola = useMemo<Gajo[]>(
    () => (datos?.participantes ?? []).filter((p) => p.activo && !p.gano).map((p) => ({ id: p.id, nombre: p.nombre })),
    [datos],
  )
  useEffect(() => {
    if (!girandoRef.current && !cantado) setGajos(tombola)
  }, [tombola, cantado])

  const actual = datos?.premios.find((p) => p.id === premio)
  const lleno = actual ? actual.ganadores.length >= actual.lugares : true

  const sortear = useCallback(async () => {
    if (girandoRef.current || !actual || lleno) return
    if (tombola.length === 0) return avisar('No queda nadie en la tómbola')
    setCantado(null)
    setGirando(true)
    try {
      const r = await rifaService.sortear(actual.id, slug)
      const n = r.tombola.length
      const centro = ((r.indice + 0.5) * 360) / n
      // Un poco de juego dentro del gajo para que no caiga siempre al centro.
      const juego = (Math.random() - 0.5) * (300 / n)
      setGajos(r.tombola)
      // Dejar que pinte los gajos nuevos antes de girar.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          setGiro((g) => {
            const base = g - (((g % 360) + 360) % 360)
            return base + 360 * 7 + (360 - centro) + juego
          })
        }),
      )
      window.setTimeout(() => {
        setGirando(false)
        setCantado(r)
        lanzar()
        cargar()
      }, GIRO_MS + 150)
    } catch (e: any) {
      setGirando(false)
      avisar(e?.message || 'No se pudo sortear')
      cargar()
    }
  }, [actual, lleno, tombola.length, lanzar, cargar, slug])

  const siguiente = () => {
    setCantado(null)
    setGajos(tombola)
  }

  const noEsta = async (ganadorId: number, nombre: string) => {
    try {
      await rifaService.ausente(ganadorId, slug)
      if (cantado?.ganadorId === ganadorId) setCantado(null)
      avisar(`${nombre} no está: sortea otra vez ese lugar`)
      cargar()
    } catch (e: any) {
      avisar(e?.message || 'No se pudo')
    }
  }

  const alternar = async (id: number, activo: boolean) => {
    setDatos((d) => d && { ...d, participantes: d.participantes.map((p) => (p.id === id ? { ...p, activo } : p)) })
    try {
      await rifaService.activo(id, activo, slug)
    } catch (e: any) {
      avisar(e?.message || 'No se pudo')
      cargar()
    }
  }

  const csv = () => {
    if (!datos) return
    const premioDe = new Map<number, string>()
    datos.premios.forEach((p) => p.ganadores.forEach((g) => premioDe.set(g.participanteId, p.label)))
    const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const filas = [
      ['nombre', 'wallet', 'uid_bitget', 'participa', 'premio'],
      ...datos.participantes.map((p) => [p.nombre, p.wallet, p.uid ?? '', p.activo ? 'si' : 'no', premioDe.get(p.id) ?? '']),
    ]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['﻿' + filas.map((f) => f.map(q).join(',')).join('\n')], { type: 'text/csv' }))
    a.download = `rifa-${datos.slug}.csv`
    a.click()
  }

  const correos = async (prueba: boolean) => {
    if (!prueba && envio === 'listo') {
      setEnvio('confirmar')
      window.setTimeout(() => setEnvio((e) => (e === 'confirmar' ? 'listo' : e)), 5000)
      return
    }
    setEnvio('enviando')
    try {
      const r = await rifaService.correos(prueba, slug)
      if (!('resultados' in r)) avisar(`Prueba enviada a ${r.a}`)
      else {
        setInforme(r.resultados)
        const ok = r.resultados.filter((x) => x.estado === 'enviado').length
        avisar(`${ok} de ${r.resultados.length} correos enviados`)
      }
    } catch (e: any) {
      avisar(e?.message || 'No se pudieron enviar')
    } finally {
      setEnvio('listo')
    }
  }

  const agradecer = async (prueba: boolean) => {
    if (!prueba && gracias === 'listo') {
      setGracias('confirmar')
      window.setTimeout(() => setGracias((e) => (e === 'confirmar' ? 'listo' : e)), 5000)
      return
    }
    setGracias('enviando')
    try {
      const r = await rifaService.agradecer(prueba, slug)
      if (!('resultados' in r)) avisar(`Prueba de agradecimiento enviada a ${r.a}`)
      else {
        setInforme(r.resultados)
        const ok = r.resultados.filter((x) => x.estado === 'enviado').length
        avisar(`${ok} de ${r.resultados.length} agradecimientos enviados`)
      }
    } catch (e: any) {
      avisar(e?.message || 'No se pudieron enviar')
    } finally {
      setGracias('listo')
    }
  }

  const copiar = () => {
    if (!datos) return
    let t = `${datos.titulo} · ${new Date().toLocaleDateString('es-MX')}\n`
    for (const p of datos.premios) {
      t += `\n${p.label}\n`
      p.ganadores.forEach((g, i) => (t += `${i + 1}. ${g.nombre} · ${g.wallet}${g.uid ? ` · UID ${g.uid}` : ''}\n`))
    }
    navigator.clipboard.writeText(t).then(
      () => avisar('Ganadores copiados'),
      () => avisar('No se pudo copiar'),
    )
  }

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.code === 'Space') {
        e.preventDefault()
        if (panel) return
        if (cantado) siguiente()
        else sortear()
      }
      if (e.key === 'p' || e.key === 'P') setPanel((v) => !v)
      if (e.key === 'Escape') setPanel(false)
      const i = Number(e.key) - 1
      if (datos && i >= 0 && i < datos.premios.length && !girandoRef.current) {
        setPremio(datos.premios[i].id)
        siguiente()
      }
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  })

  // ── Puertas ─────────────────────────────────────────────────────────────
  const puerta = (contenido: React.ReactNode) => (
    <section className="nv-escena rf-pagina relative grid min-h-screen place-items-center overflow-hidden px-6">
      <Nieve />
      <Guirnalda />
      <div className="rf-boleto relative max-w-md text-center">{contenido}</div>
    </section>
  )
  if (!ready || (isConnected && cargandoAdmin)) return puerta(<p className="text-slate-300">Cargando…</p>)
  if (!isConnected)
    return puerta(
      <>
        <h1 className="font-display text-3xl uppercase text-goya-paper">Tómbola</h1>
        <p className="mt-2 text-sm text-slate-300">Solo organizadores. Entra con tu cuenta de CriptoUNAM.</p>
        <button type="button" onClick={connectWallet} className="rf-boton mt-5">
          Entrar
        </button>
      </>,
    )
  if (!isAdmin)
    return puerta(
      <>
        <h1 className="font-display text-3xl uppercase text-goya-paper">Acceso restringido</h1>
        <p className="mt-2 text-sm text-slate-300">
          Esta pantalla es para quien conduce la rifa. Para participar entra a <b>{textos.rutaCorta}</b>.
        </p>
      </>,
    )

  const visibles = (datos?.participantes ?? []).filter((p) =>
    `${p.nombre} ${p.wallet} ${p.uid ?? ''}`.toLowerCase().includes(filtro.toLowerCase()),
  )

  return (
    <section className="nv-escena rf-tombola relative overflow-hidden">
      <Helmet>
        <title>Tómbola · CriptoUNAM</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <Nieve />
      <Guirnalda />
      <canvas ref={confetiRef} className="rf-confeti" aria-hidden="true" />

      <header className="rf-cabeza">
        <LogoCriptoUNAM className="h-[5vh] w-auto" />
        <span className="font-mono text-[2.4vh] text-goya-paper/40">×</span>
        <img src="/images/trading/bitget-logo.svg" alt="Bitget" className="h-[3.4vh] w-auto" />
        <span className="flex-1" />
        <select
          value={slug}
          onChange={(e) => {
            setDatos(null)
            setPremio('')
            setCantado(null)
            setInforme(null)
            setParams({ rifa: e.target.value })
          }}
          className="rf-mini"
          aria-label="Rifa que se sortea"
          disabled={girando}
        >
          {Object.values(RIFAS_SITIO).map((r) => (
            <option key={r.slug} value={r.slug}>
              {r.nombre}
            </option>
          ))}
        </select>
        <button type="button" className="rf-mini" onClick={() => setPanel(true)}>
          Participantes (P)
        </button>
      </header>

      <div className="rf-escenario">
        {/* Premios + ruleta */}
        <div className="rf-centro">
          <div className="rf-premios">
            {datos?.premios.map((p, i) => (
              <button
                key={p.id}
                type="button"
                className={`rf-premio ${p.id === premio ? 'rf-premio--on' : ''} ${p.ganadores.length >= p.lugares ? 'rf-premio--listo' : ''}`}
                onClick={() => {
                  if (girando) return
                  setPremio(p.id)
                  siguiente()
                }}
              >
                <span className="font-mono text-[1.5vh] uppercase tracking-label text-goya-paper/60">Premio {i + 1}</span>
                <span className="font-display text-[3vh] uppercase leading-none">{p.label}</span>
                <span className="font-mono text-[1.5vh] text-goya-paper/60">
                  {p.ganadores.length} de {p.lugares} entregados
                </span>
              </button>
            ))}
          </div>

          <div className="rf-rueda-caja">
            <Ruleta gajos={gajos} giro={giro} girando={girando} />
            {cantado && (
              <div className="rf-cantado" role="status">
                <p className="font-mono text-[1.8vh] uppercase tracking-label text-goya-amber">
                  {datos?.premios.find((p) => p.id === cantado.premio)?.label}
                </p>
                <p className="rf-cantado-nombre font-display uppercase">{cantado.ganador.nombre}</p>
                <p className="font-mono text-[1.8vh] text-goya-paper/70">
                  {corta(cantado.ganador.wallet)}
                  {cantado.ganador.uid ? ` · UID ${cantado.ganador.uid}` : ''}
                </p>
                <div className="mt-[2vh] flex justify-center gap-3">
                  <button type="button" className="rf-boton" onClick={siguiente}>
                    Siguiente
                  </button>
                  <button type="button" className="rf-boton rf-boton--linea" onClick={() => noEsta(cantado.ganadorId, cantado.ganador.nombre)}>
                    No está
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="rf-acciones">
            <button type="button" className="rf-boton rf-boton--grande" onClick={sortear} disabled={girando || lleno || !!cantado || tombola.length === 0}>
              {girando ? 'Girando…' : lleno ? 'Premio completo' : 'Girar la ruleta'}
            </button>
            <p className="font-mono text-[1.6vh] text-goya-paper/60">
              {tombola.length} en la tómbola · espacio para girar · 1/2 cambia de premio
            </p>
          </div>
        </div>

        {/* Lateral: inscripción + ganadores */}
        <aside className="rf-lado">
          <div className="rf-qr">
            <div className="rf-qr-img">
              <img src={textos.qr} alt={`QR a ${textos.rutaCorta}`} />
            </div>
            <div>
              <p className="font-mono text-[1.5vh] uppercase tracking-label text-goya-amber">Inscríbete</p>
              <p className="font-display text-[2.8vh] uppercase leading-tight text-goya-paper">{textos.rutaCorta}</p>
              <p className="mt-[0.6vh] text-[1.6vh] text-slate-300">Entra con tu correo o wallet. Tu wallet es tu boleto.</p>
            </div>
          </div>

          {datos?.premios.map((p) => (
            <div key={p.id} className="rf-lista">
              <h3 className="font-display text-[2.2vh] uppercase tracking-wide text-goya-paper">{p.label}</h3>
              <ol className="mt-[0.8vh] grid gap-[0.6vh]">
                {Array.from({ length: p.lugares }, (_, i) => {
                  const g = p.ganadores[i]
                  return (
                    <li key={i} className={g ? 'rf-lugar rf-lugar--lleno' : 'rf-lugar'}>
                      <span className="font-mono text-[1.4vh] text-slate-400">{i + 1}</span>
                      <span className="min-w-0 truncate">
                        {g ? g.nombre : 'Por sortear'}
                        {g && (
                          <small className={`block font-mono text-[1.3vh] ${g.uid ? 'text-slate-400' : 'text-[#ff8a8f]'}`}>
                            {g.uid ? `UID ${g.uid}` : 'Sin UID de Bitget'}
                          </small>
                        )}
                      </span>
                      {g && (
                        <button type="button" className="rf-mini" onClick={() => noEsta(g.id, g.nombre)}>
                          No está
                        </button>
                      )}
                    </li>
                  )
                })}
              </ol>
            </div>
          ))}

          <div className="flex flex-wrap gap-2">
            <button type="button" className="rf-mini" onClick={copiar}>
              Copiar ganadores
            </button>
            <button type="button" className="rf-mini" onClick={csv}>
              Descargar CSV
            </button>
            <button type="button" className="rf-mini" onClick={() => correos(true)} disabled={envio === 'enviando'}>
              Enviarme prueba
            </button>
            <button
              type="button"
              className="rf-mini"
              onClick={() => correos(false)}
              disabled={envio === 'enviando' || !datos?.premios.some((p) => p.ganadores.length > 0)}
            >
              {envio === 'confirmar' ? '¿Seguro? Clic otra vez' : envio === 'enviando' ? 'Enviando…' : 'Avisar a ganadores'}
            </button>
          </div>
          {slug === RIFA_TALLER && (
            <div className="flex flex-wrap gap-2">
              <button type="button" className="rf-mini" onClick={() => agradecer(true)} disabled={gracias === 'enviando'}>
                Prueba de agradecimiento
              </button>
              <button
                type="button"
                className="rf-mini"
                onClick={() => agradecer(false)}
                disabled={gracias === 'enviando' || !datos?.participantes.length}
              >
                {gracias === 'confirmar'
                  ? '¿Seguro? Clic otra vez'
                  : gracias === 'enviando'
                    ? 'Enviando…'
                    : `Agradecer a los ${datos?.participantes.length ?? 0} inscritos`}
              </button>
            </div>
          )}

          {informe && (
            <ul className="grid gap-[0.4vh] font-mono text-[1.3vh]">
              {informe.map((x) => (
                <li key={x.ganadorId} className={x.estado === 'enviado' ? 'text-slate-400' : 'text-[#ff8a8f]'}>
                  {x.estado === 'enviado' ? '✓' : '✕'} {x.nombre} · {x.premio} ·{' '}
                  {x.estado === 'enviado' ? x.a : x.estado === 'sin-correo' ? 'sin correo (entró con wallet)' : `falló (${x.a})`}
                </li>
              ))}
            </ul>
          )}

          <ArbolCriptoUNAM className="rf-arbolito" />
        </aside>
      </div>

      {/* Panel de participantes */}
      {panel && (
        <div className="rf-panel" onClick={(e) => e.target === e.currentTarget && setPanel(false)}>
          <div className="rf-hoja">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="flex-1 font-display text-[3.4vh] uppercase text-goya-paper">Participantes</h2>
              <span className="font-mono text-[1.7vh] text-slate-300">
                {datos?.participantes.filter((p) => p.activo).length ?? 0} de {datos?.participantes.length ?? 0} participan
              </span>
              <button type="button" className="rf-mini" onClick={() => setPanel(false)}>
                Cerrar (Esc)
              </button>
            </div>
            <p className="text-[1.7vh] text-slate-300">
              Toca a alguien para sacarlo de la tómbola (no vino, es del staff o de Bitget); tócalo otra vez para regresarlo.
              En dorado: ya ganó.
            </p>
            <input className="rf-buscar" value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar por nombre, wallet o UID" />
            <div className="rf-chips">
              {visibles.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`rf-chip ${p.activo ? '' : 'rf-chip--fuera'} ${p.gano ? 'rf-chip--gano' : ''} ${p.uid ? '' : 'rf-chip--sinuid'}`}
                  onClick={() => (p.gano ? avisar('Ya ganó: usa «No está» en su lugar') : alternar(p.id, !p.activo))}
                  title={p.wallet}
                >
                  {p.nombre}
                  <small>{corta(p.wallet)}</small>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {aviso && <div className="rf-aviso">{aviso}</div>}
    </section>
  )
}

export default RifaTombola
