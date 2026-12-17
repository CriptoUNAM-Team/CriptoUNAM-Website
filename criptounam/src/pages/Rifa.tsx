import React, { useCallback, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useWallet } from '../context/WalletContext'
import { rifaService, RIFA_TALLER, type EstadoRifa, type MiRifa } from '../services/rifa.service'
import { RIFAS_SITIO } from '../data/rifas'
import LogoCriptoUNAM from '../components/goya/LogoCriptoUNAM'
import { ArbolCriptoUNAM, Guirnalda, Nieve } from '../components/navidad/AdornosNavidad'
import { useAnimacionActiva } from '../hooks/useAnimacionActiva'
import '../styles/rifa.css'

/**
 * /rifa y /activacion — inscripción a una rifa desde el celular. Cada ruta
 * pasa su `slug`; los textos salen de src/data/rifas.ts.
 *
 * Dos pasos: entrar con Privy (correo o wallet) y escribir el UID de Bitget.
 * La wallet de la cuenta y el UID son el boleto: uno por persona.
 * El sorteo lo hace un organizador en /rifa/tombola y esta página se entera
 * sola (consulta el estado cada pocos segundos) para avisarte si ganaste.
 */
const corta = (w: string) => (w ? `${w.slice(0, 6)}…${w.slice(-4)}` : '')

const Rifa: React.FC<{ slug?: string }> = ({ slug = RIFA_TALLER }) => {
  const t = RIFAS_SITIO[slug]
  const { ready, isConnected, walletAddress, email, connectWallet, disconnectWallet } = useWallet()
  const { activa, ref } = useAnimacionActiva<HTMLElement>()

  const [estado, setEstado] = useState<EstadoRifa | null>(null)
  const [yo, setYo] = useState<MiRifa | null>(null)
  const [editando, setEditando] = useState(false)
  const [nombre, setNombre] = useState('')
  const [uid, setUid] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const cargarEstado = useCallback(() => {
    rifaService.estado(slug).then(setEstado).catch(() => {})
  }, [slug])

  const cargarYo = useCallback(() => {
    if (!isConnected) return setYo(null)
    rifaService
      .yo(slug)
      .then((r) => {
        setYo(r)
        if (r.inscrito) {
          setNombre((n) => n || r.nombre || '')
          setUid((u) => u || r.uid)
        }
      })
      .catch(() => {})
  }, [isConnected, slug])

  useEffect(() => {
    cargarEstado()
    const t = setInterval(cargarEstado, 6000)
    return () => clearInterval(t)
  }, [cargarEstado])

  useEffect(() => {
    cargarYo()
    if (!isConnected) return
    const t = setInterval(cargarYo, 8000)
    return () => clearInterval(t)
  }, [cargarYo, isConnected])

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      await rifaService.registrar({ uid, nombre: nombre.trim() || undefined, wallet: walletAddress || undefined }, slug)
      setEditando(false)
      cargarYo()
      cargarEstado()
    } catch (err: any) {
      setError(err?.message || 'No pudimos inscribirte')
    } finally {
      setEnviando(false)
    }
  }

  const boleto = yo && yo.inscrito ? yo : null
  const inscrito = boleto !== null
  const gane = boleto?.gane ?? null
  const cerrada = estado !== null && !estado.abierta
  const mostrarFormulario = isConnected && yo !== null && !cerrada && (!inscrito || editando)

  return (
    <section ref={ref} className={`nv-escena rf-pagina relative overflow-hidden ${activa ? '' : 'nv-quieto'}`}>
      <Helmet>
        <title>{`${t.titulo.join(' ')} · CriptoUNAM`}</title>
        <meta name="description" content={t.intro} />
        {slug === RIFA_TALLER && <meta name="robots" content="noindex" />}
      </Helmet>
      <Nieve />
      <Guirnalda />

      <div className="relative mx-auto grid w-full max-w-[1200px] items-start gap-10 px-5 pb-20 pt-24 sm:px-8 md:pt-28 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
        <div className="min-w-0">
          <p className="font-mono text-[11px] uppercase tracking-label text-goya-amber">
            {t.antetitulo}
          </p>
          <div className="mt-5 flex items-center gap-4">
            <LogoCriptoUNAM className="h-11 w-auto sm:h-12" />
            <span aria-hidden="true" className="font-mono text-lg text-goya-paper/40">×</span>
            <img src="/images/trading/bitget-logo.svg" alt="Bitget" width={376} height={112} className="h-6 w-auto sm:h-7" />
          </div>
          <h1 className="m-0 mt-6 font-display text-4xl font-semibold uppercase leading-[0.98] tracking-tight text-goya-paper sm:text-5xl">
            {t.titulo[0]} <span className="text-goya-amber">{t.titulo[1]}</span>
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-slate-300 md:text-base">{t.intro}</p>

          {t.requisitos && (
            <ol className="mt-6 grid gap-3">
              {t.requisitos.map((r, i) => (
                <li key={r.t} className="rf-requisito">
                  <span className="font-mono text-[11px] font-bold text-goya-amber">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="font-display text-base uppercase tracking-wide text-goya-paper">{r.t}</p>
                    <p className="mt-1 text-sm text-slate-300">{r.d}</p>
                    {r.enlace && (
                      <a href={r.enlace.href} target="_blank" rel="noopener noreferrer" className="rf-enlace mt-2 inline-block">
                        {r.enlace.texto}
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}

          {/* Premios */}
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {(estado?.premios ?? []).map((p, i) => (
              <article key={p.id} className={`nv-tarjeta ${i === 1 ? 'nv-tarjeta--fiesta' : ''}`}>
                <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">
                  {p.lugares} ganadores
                </p>
                <h2 className="mt-1 font-display text-xl uppercase leading-tight tracking-wide text-goya-paper">{p.label}</h2>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-label text-goya-paper/60">
                  {p.ganadores.length} de {p.lugares} sorteados
                </p>
              </article>
            ))}
          </div>

          {/* Boleto */}
          <div className="rf-boleto mt-7">
            {!ready ? (
              <p className="text-sm text-slate-300">Cargando…</p>
            ) : cerrada && !inscrito ? (
              <>
                <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">Inscripciones cerradas</p>
                <h2 className="mt-1 font-display text-2xl uppercase text-goya-paper">Esta rifa ya no recibe boletos</h2>
                <p className="mt-2 text-sm text-slate-300">Mira a los ganadores aquí al lado. Síguenos para la próxima.</p>
              </>
            ) : !isConnected ? (
              <>
                <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">Paso 1</p>
                <h2 className="mt-1 font-display text-2xl uppercase text-goya-paper">Entra con Privy</h2>
                <p className="mt-2 text-sm text-slate-300">
                  Con tu correo te creamos una wallet al instante; si ya tienes una, conéctala.
                </p>
                <button type="button" onClick={connectWallet} className="rf-boton mt-5">
                  {t.botonEntrar ?? 'Entrar a la rifa'}
                </button>
              </>
            ) : yo === null ? (
              <p className="text-sm text-slate-300">Buscando tu boleto…</p>
            ) : mostrarFormulario ? (
              <form onSubmit={enviar}>
                <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">
                  {inscrito ? 'Editar mi boleto' : 'Paso 2'}
                </p>
                <h2 className="mt-1 font-display text-2xl uppercase text-goya-paper">Escribe tu UID de Bitget</h2>
                <label className="rf-campo mt-4">
                  <span>Tu UID de Bitget</span>
                  <input
                    value={uid}
                    onChange={(e) => setUid(e.target.value.replace(/\D/g, ''))}
                    placeholder="Ej. 4821937650"
                    inputMode="numeric"
                    pattern="[0-9]{6,12}"
                    minLength={6}
                    maxLength={12}
                    autoFocus
                    required
                  />
                  <small className="text-[12px] text-slate-400">
                    En la app de Bitget: toca tu foto de perfil y copia el número de UID.
                  </small>
                </label>
                <label className="rf-campo mt-3">
                  <span>¿Cómo te llamamos si ganas? (opcional)</span>
                  <input
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Nombre"
                    maxLength={60}
                    autoComplete="name"
                  />
                </label>
                <p className="mt-3 font-mono text-[11px] text-slate-400">
                  Wallet: <span className="text-goya-paper">{corta(walletAddress) || 'creándose…'}</span>
                  {email ? ` · ${email}` : ''}
                </p>
                {error && <p className="rf-error mt-3">{error}</p>}
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="submit" className="rf-boton" disabled={enviando || !walletAddress || uid.length < 6}>
                    {enviando ? 'Guardando…' : inscrito ? 'Guardar' : 'Entrar a la tómbola'}
                  </button>
                  {inscrito && (
                    <button type="button" className="rf-boton rf-boton--linea" onClick={() => setEditando(false)}>
                      Cancelar
                    </button>
                  )}
                </div>
              </form>
            ) : boleto ? (
              gane ? (
                <div className="rf-gane">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-label">¡Ganaste!</p>
                  <h2 className="mt-1 font-display text-3xl uppercase">{gane}</h2>
                  <p className="mt-2 text-sm">
                    {t.gane}, {boleto.etiqueta}.
                  </p>
                </div>
              ) : (
                <>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-label text-goya-amber">Estás dentro</p>
                  <h2 className="mt-1 font-display text-2xl uppercase text-goya-paper">{boleto.nombre ? `${boleto.nombre}, ya` : 'Ya'} tienes boleto</h2>
                  <p className="mt-2 text-sm text-slate-300">
                    Wallet {corta(boleto.wallet)}
                    {` · UID Bitget ${boleto.uid}`}. {t.espera}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    {!cerrada && (
                      <button type="button" className="rf-boton rf-boton--linea" onClick={() => setEditando(true)}>
                        Editar mis datos
                      </button>
                    )}
                    <button type="button" className="rf-boton rf-boton--linea" onClick={disconnectWallet}>
                      Salir
                    </button>
                  </div>
                </>
              )
            ) : null}
          </div>

          {t.notas && (
            <ul className="mt-5 grid gap-1.5 text-xs leading-relaxed text-slate-400">
              {t.notas.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="min-w-0">
          <ArbolCriptoUNAM
            className="max-w-[360px]"
            sello={
              <>
                <span>{estado?.inscritos ?? '–'}</span> en la tómbola
              </>
            }
          />

          {/* Ganadores en vivo */}
          <div className="mt-10 grid gap-4">
            {(estado?.premios ?? []).map((p) => (
              <div key={p.id} className="rf-lista">
                <h3 className="font-display text-lg uppercase tracking-wide text-goya-paper">{p.label}</h3>
                <ol className="mt-2 grid gap-1.5">
                  {Array.from({ length: p.lugares }, (_, i) => {
                    const g = p.ganadores[i]
                    return (
                      <li key={i} className={g ? 'rf-lugar rf-lugar--lleno' : 'rf-lugar'}>
                        <span className="font-mono text-[11px] text-slate-400">{i + 1}</span>
                        <span className="truncate">{g ? g.nombre : 'Por sortear'}</span>
                        <span className="font-mono text-[10px] text-slate-400">{g?.wallet}</span>
                      </li>
                    )
                  })}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Rifa
