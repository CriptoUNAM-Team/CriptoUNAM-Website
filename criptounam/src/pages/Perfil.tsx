import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, Copy, Pencil } from 'lucide-react'
import SEOHead from '../components/SEOHead'
import EditarPerfil from '../components/perfil/EditarPerfil'
import ProyectoHackathon from '../components/perfil/ProyectoHackathon'
import Constancia from '../constancia/Constancia'
import AccionesConstancia from '../constancia/AccionesConstancia'
import type { DatosConstancia } from '../constancia/dibujo'
import AvatarPixel from '../components/perfil/AvatarPixel'
import FichaForm from '../components/hub/FichaForm'
import { BOTON, BOTON_LINEA, CORTE } from '../components/hub/piezas'
import { useWallet } from '../context/WalletContext'
import { useMiHub } from '../hooks/useMiHub'
import { useMiHackathon, type MiHackathon } from '../hooks/useMiHackathon'
import { apiFetch } from '../services/apiClient'
import { hackathonApi, type Participant } from '../services/hackathon.service'
import { CONTRATOS_ACTIVOS } from '../config/contratos'
import { guardarNombreCursos, obtenerInscripcionesUsuario, obtenerPuntos, type InscripcionResumen } from '../services/progresoCurso.service'
import { hubApi, mensajeDe, type MiHub } from '../services/hub.service'
import { cursosData, cursoBadgeRef, getLeccionesFlat, type Curso } from '../constants/cursosData'
import { capitulo, ESCUELAS, GRUPOS, MINIMO_CAPITULO, semestreTexto, XP_BUILDER } from '../data/hub'

const PerfilOnchain = React.lazy(() => import('../components/perfil/PerfilOnchain'))

const SEO = (
  <SEOHead
    title="Mi perfil · Hub de CriptoUNAM"
    description="Sigue tus cursos, mira tu avance y entra al Hub universitario de tecnología."
    image="/images/hub/portada.webp"
    url="https://criptounam.xyz/perfil"
    type="website"
  />
)

/** Lecciones como bloques: cada cuadro es una lección. */
const Bloques: React.FC<{ hechas: number; total: number }> = ({ hechas, total }) => (
  <div className="flex flex-wrap gap-1" role="img" aria-label={`${hechas} de ${total} lecciones`}>
    {Array.from({ length: total }, (_, i) => (
      <span key={i} className={`h-3 min-w-3 max-w-8 flex-1 ${i < hechas ? 'bg-goya-amber' : 'bg-white/15'}`} />
    ))}
  </div>
)

const Titulo: React.FC<{ children: React.ReactNode; lado?: React.ReactNode }> = ({ children, lado }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <h2 className="m-0 font-display text-2xl uppercase leading-tight text-goya-paper sm:text-3xl">{children}</h2>
    {lado}
  </div>
)

/** Se pide al servidor, no se arma aquí: lo que se ve es lo que se puede verificar. */
const MiConstancia: React.FC<{ id: string; wallet: string; cursoId: string; nombre: string }> = ({ id, wallet, cursoId, nombre }) => {
  const [datos, setDatos] = useState<DatosConstancia | null>(null)
  const [fallo, setFallo] = useState(false)
  useEffect(() => {
    let vivo = true
    setFallo(false)
    apiFetch<{ constancia: DatosConstancia }>('/courses/progress', { query: { constancia: id }, auth: false })
      .then((r) => vivo && setDatos(r.constancia))
      .catch(() => vivo && setFallo(true))
    return () => {
      vivo = false
    }
  }, [id, nombre])
  if (!datos) return <p className="m-0 text-sm !text-slate-300">{fallo ? 'No pudimos cargar esta constancia. Vuelve a cargar la página.' : 'Cargando tu constancia…'}</p>
  return (
    <>
      <Link to={`/constancia/${id}`} className="mb-5 block border border-goya-amber/20 transition-colors duration-300 hover:border-goya-amber">
        <Constancia datos={datos} />
      </Link>
      <AccionesConstancia id={id} correo={{ wallet, cursoId }} />
    </>
  )
}

type Avance = { curso: Curso; total: number; hechas: number; siguiente: string | null; constancia: string | null }

export type PerfilVistaProps = {
  cuenta: string
  wallet: string
  nombreCursos: string
  puntos: number
  avances: Avance[]
  cargando: boolean
  hub: { mio: MiHub | null; setMio: (m: MiHub) => void; cargando: boolean; error: string }
  /** Miembros por universidad; `null` si no se pudo leer. */
  miembros: Record<string, number> | null
  hackathon: MiHackathon | null
  onParticipante: (p: Participant) => void
  /** Guarda el nombre en el Hub, los cursos y el hackathon. */
  onNombre: (nombre: string) => Promise<void>
}

/** El perfil ya con sesión. Recibe todo por props: aquí no se pide nada. */
export const PerfilVista: React.FC<PerfilVistaProps> = ({ cuenta, wallet, nombreCursos, puntos, avances, cargando, hub, miembros, hackathon, onParticipante, onNombre }) => {
  const [editandoPerfil, setEditandoPerfil] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const [editando, setEditando] = useState(false)
  const [borrando, setBorrando] = useState(false)
  const [error, setError] = useState('')

  const ficha = hub.mio?.miembro ?? null
  const persona = hackathon?.participante ?? null
  const nombreCompleto = ficha?.nombre || persona?.full_name || nombreCursos
  const foto = persona?.avatar_url && /^https:\/\//i.test(persona.avatar_url) ? persona.avatar_url : null
  const completos = avances.filter((a) => a.total > 0 && a.hechas >= a.total)
  const enCurso = avances.filter((a) => a.hechas < a.total).sort((a, b) => b.hechas / b.total - a.hechas / a.total)
  const conConstancia = completos.filter((a) => a.constancia)
  const actual = enCurso[0]
  const lecciones = avances.reduce((s, a) => s + a.hechas, 0)

  // Sin cursos empezados se sugiere la ruta: el primero que falte.
  const inscritos = new Set(avances.map((a) => a.curso.id))
  const sugerido = ['1', '2', '3'].map((id) => cursosData.find((c) => c.id === id)).find((c): c is Curso => !!c && !inscritos.has(c.id))
  const principal = actual?.curso ?? sugerido

  const pasos = [
    { hecho: !!ficha, texto: 'Llena tu ficha del Hub', href: '#hub' },
    { hecho: avances.length > 0, texto: 'Inscríbete a un curso', to: '/cursos' },
    { hecho: lecciones > 0, texto: 'Termina tu primera lección', to: principal ? `/registro-curso/${principal.id}` : '/cursos' },
    { hecho: completos.length > 0, texto: 'Completa un curso', to: principal ? `/registro-curso/${principal.id}` : '/cursos' },
    { hecho: (hub.mio?.propuestas.length ?? 0) > 0, texto: 'Propón una idea al Hub', to: '/hub#ideas' },
  ]
  const hechos = pasos.filter((p) => p.hecho).length

  const salir = async () => {
    setError('')
    try {
      await hubApi.salir()
      hub.setMio({ miembro: null, propuestas: [], votos: [] })
      setBorrando(false)
      setEditando(false)
    } catch (e) {
      setError(mensajeDe(e))
    }
  }

  const copiar = () => {
    navigator.clipboard.writeText(wallet).then(() => {
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1800)
    }, () => {})
  }

  const enCapitulo = ficha && miembros ? miembros[ficha.universidad] ?? 1 : null
  const faltan = enCapitulo == null ? 0 : MINIMO_CAPITULO - enCapitulo

  return (
    <div className="mx-auto grid w-full max-w-[1240px] gap-16 px-5 pb-24 pt-8 sm:px-8">
      {/* Quién eres y cómo vas */}
      <header className="goya-panel" style={{ ['--cut' as string]: '22px' }}>
        <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_340px] lg:items-center">
          <div className="flex min-w-0 flex-col gap-6 sm:flex-row sm:items-center">
            {foto ? (
              <img src={foto} alt="" className="h-28 w-28 shrink-0 object-cover sm:h-36 sm:w-36" />
            ) : (
              <AvatarPixel semilla={cuenta} className="h-28 w-28 shrink-0 sm:h-36 sm:w-36" />
            )}
            <div className="min-w-0">
              <h1 className="m-0 break-words font-display text-3xl font-semibold uppercase leading-none text-goya-paper sm:text-4xl">
                {nombreCompleto || 'Hola'}
              </h1>
              <p className="m-0 mt-3 text-base leading-relaxed text-slate-200">
                {ficha
                  ? `${ficha.carrera} · ${ficha.otra || capitulo(ficha.universidad)} · ${semestreTexto(ficha.semestre)}`
                  : 'Este es tu lugar en el Hub universitario de tecnología.'}
              </p>
              {persona?.bio && <p className="m-0 mt-3 line-clamp-3 max-w-xl text-[15px] leading-relaxed !text-slate-300">{persona.bio}</p>}
              {!!persona?.skills?.length && (
                <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
                  {persona.skills.slice(0, 8).map((s) => <li key={s} className="border border-goya-amber/30 px-2.5 py-1 text-[13px] !text-goya-paper">{s}</li>)}
                </ul>
              )}
              <div className="mt-5 flex flex-wrap items-center gap-3">
              {nombreCompleto && !editandoPerfil && (
                <button type="button" onClick={() => setEditandoPerfil(true)} className={`${BOTON_LINEA} !px-4 !py-2.5`} style={CORTE}>
                  <Pencil size={13} aria-hidden="true" /> Editar perfil
                </button>
              )}
              {wallet && (
                <button
                  type="button"
                  onClick={copiar}
                  className="inline-flex cursor-pointer items-center gap-2 border border-goya-amber/30 bg-transparent px-3 py-2 font-mono text-[13px] normal-case tracking-normal text-slate-300 transition-colors hover:border-goya-amber hover:text-goya-paper"
                >
                  {wallet.slice(0, 6)}…{wallet.slice(-4)}
                  {copiado ? <Check size={14} className="text-emerald-300" aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span className="sr-only" aria-live="polite">{copiado ? 'Copiada' : 'Copiar mi dirección'}</span>
                </button>
              )}
              </div>
            </div>
          </div>

          <div>
            <p className="m-0 flex items-baseline justify-between gap-4">
              <span className="font-display text-xl uppercase text-goya-paper">Rumbo a Builder</span>
              <span className="text-sm text-slate-300">
                <b className="font-display text-2xl text-goya-amber">{puntos}</b> / {XP_BUILDER}
              </span>
            </p>
            <div className="mt-3 h-4 bg-white/10" role="progressbar" aria-label="Puntos rumbo a Builder" aria-valuemin={0} aria-valuemax={XP_BUILDER} aria-valuenow={Math.min(puntos, XP_BUILDER)}>
              <div className="h-full bg-goya-amber transition-[width] duration-700" style={{ width: `${Math.min(100, (puntos / XP_BUILDER) * 100)}%` }} />
            </div>
            <p className="m-0 mt-3 text-sm leading-relaxed text-slate-300">
              Cada lección suma 10 puntos y cada curso completo, 50 más.{' '}
              <Link to="/hub" className="text-goya-amber">Ver los rangos</Link>
            </p>
          </div>
        </div>
        {editandoPerfil && (
          <EditarPerfil
            cuenta={cuenta}
            nombre={nombreCompleto}
            participante={persona}
            onNombre={onNombre}
            onParticipante={onParticipante}
            onCerrar={() => setEditandoPerfil(false)}
          />
        )}
      </header>

      {/* Lo siguiente */}
      <section className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
        {principal && (
          <article className="goya-panel goya-panel-lit">
            <div className="flex h-full flex-col">
              <img src={principal.imagen} alt="" width={1280} height={720} className="block aspect-[16/9] h-auto w-full object-cover object-[50%_58%] sm:aspect-[16/7.4]" />
              <div className="flex flex-1 flex-col justify-center gap-5 p-6 sm:p-8">
                <h2 className="m-0 font-display text-2xl uppercase leading-tight text-goya-paper sm:text-3xl">
                  {actual ? 'Sigue donde te quedaste' : 'Empieza por aquí'}
                </h2>
                <div>
                  <p className="m-0 text-base font-semibold text-goya-paper">{principal.titulo}</p>
                  <p className="m-0 mt-2 text-sm leading-relaxed text-slate-300">
                    {actual?.siguiente ? `Sigue: ${actual.siguiente}` : `${principal.duracion} · ${getLeccionesFlat(principal).length} lecciones`}
                  </p>
                </div>
                {actual && <Bloques hechas={actual.hechas} total={actual.total} />}
                <Link to={`/registro-curso/${principal.id}`} className={`${BOTON} w-fit`} style={CORTE}>
                  {actual ? 'Continuar' : 'Empezar curso'} <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        )}
        <div className="border border-goya-amber/20 bg-[#0a1424]/70 p-6 sm:p-8">
          <h2 className="m-0 flex items-baseline justify-between font-display text-xl uppercase text-goya-paper">
            Primeros pasos <span className="text-goya-amber">{hechos}/{pasos.length}</span>
          </h2>
          <ul className="m-0 mt-4 list-none p-0">
            {pasos.map((p) => {
              const fila = (
                <>
                  <span className={`grid h-6 w-6 shrink-0 place-items-center border ${p.hecho ? 'border-goya-amber bg-goya-amber text-goya-void' : 'border-goya-amber/50'}`}>
                    {p.hecho && <Check size={14} strokeWidth={3} aria-label="Hecho" />}
                  </span>
                  <span className="flex-1 text-[15px]">{p.texto}</span>
                </>
              )
              const clase = 'flex items-center gap-4 border-t border-goya-amber/15 py-3 no-underline'
              if (p.hecho) return <li key={p.texto} className={`${clase} text-slate-400`}>{fila}</li>
              return (
                <li key={p.texto}>
                  <Link to={p.to ?? `/perfil${p.href}`} className={`${clase} text-goya-paper transition-colors hover:text-goya-amber`}>
                    {fila} <ArrowRight size={15} className="text-goya-amber" aria-hidden="true" />
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      {/* Hub universitario */}
      <section id="hub" className="goya-anchor">
        <Titulo lado={<Link to="/hub" className={BOTON_LINEA} style={CORTE}>Conocer el Hub</Link>}>
          {ficha && !editando ? `Hub · ${capitulo(ficha.universidad)}` : 'Únete al Hub universitario'}
        </Titulo>

        {hub.cargando ? (
          <p className="m-0 text-sm text-slate-300">Cargando tu ficha…</p>
        ) : !hub.mio ? (
          <p role="alert" className="m-0 border border-goya-amber/20 bg-[#0a1424]/70 p-6 text-sm text-slate-200">{hub.error}</p>
        ) : ficha && !editando ? (
          <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.6fr]">
            <div className="border border-goya-amber/20 bg-[#0a1424]/70 p-6 sm:p-8">
              <p className="m-0 text-sm text-slate-300">{ficha.plantel}</p>
              {enCapitulo != null && (
                <>
                  <p className="m-0 mt-4 font-display text-5xl leading-none text-goya-amber">{enCapitulo}</p>
                  <p className="m-0 mt-2 text-[15px] leading-relaxed text-goya-paper">
                    {enCapitulo === 1 ? 'miembro en tu capítulo.' : 'miembros en tu capítulo.'}{' '}
                    {ficha.universidad !== 'unam' && ficha.universidad !== 'otra' && faltan > 0 &&
                      `Con ${faltan} más, tu universidad puede pedir el suyo.`}
                  </p>
                </>
              )}
              {ficha.meta && (
                <p className="m-0 mt-5 border-t border-goya-amber/15 pt-5 text-sm leading-relaxed text-slate-300">
                  Quieres construir: <span className="text-goya-paper">{ficha.meta}</span>
                </p>
              )}
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
                <button type="button" onClick={() => setEditando(true)} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm normal-case tracking-normal text-goya-amber underline underline-offset-4">Editar mi ficha</button>
                {!borrando ? (
                  <button type="button" onClick={() => setBorrando(true)} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm normal-case tracking-normal text-slate-400 underline underline-offset-4">Salir del Hub</button>
                ) : (
                  <span className="flex flex-wrap items-center gap-4 text-slate-200">
                    Se borran tu ficha, tus ideas y tus votos.
                    <button type="button" onClick={salir} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm normal-case tracking-normal text-[#ff9c8a] underline underline-offset-4">Sí, borrar</button>
                    <button type="button" onClick={() => setBorrando(false)} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm normal-case tracking-normal text-goya-paper underline underline-offset-4">No</button>
                  </span>
                )}
              </div>
              {error && <p role="alert" className="m-0 mt-4 text-sm text-[#ff9c8a]">{error}</p>}
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {ESCUELAS.filter((e) => ficha.escuelas.includes(e.id)).map((e) => (
                <div key={e.id} className="border border-goya-amber/20 bg-[#0a1424]/70">
                  <img src={e.imagen} alt="" width={960} height={540} loading="lazy" className="block h-auto w-full" />
                  <p className="m-0 p-5">
                    <span className="block font-display text-lg uppercase text-goya-paper">{e.nombre}</span>
                    <span className="mt-1 block text-sm text-slate-300">{e.lema}</span>
                  </p>
                </div>
              ))}
              <Link to="/hub#ideas" className={`flex items-center justify-between gap-6 bg-goya-amber p-6 no-underline transition-colors duration-300 hover:bg-goya-paper ${ficha.escuelas.length === 2 ? 'sm:col-span-2' : ''}`}>
                <span className="font-display text-2xl uppercase leading-tight !text-goya-void">Propón y vota qué hacemos</span>
                <ArrowRight size={22} className="shrink-0 text-goya-void" aria-hidden="true" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="goya-panel">
            <div className="p-6 sm:p-9">
              {!ficha && (
                <p className="m-0 mb-7 max-w-2xl text-base leading-relaxed text-slate-200">
                  Cuéntanos de qué escuela eres. Con eso armamos el capítulo de tu universidad y los equipos por carrera.
                </p>
              )}
              <FichaForm
                inicial={ficha}
                nombreSugerido={nombreCompleto}
                onCancelar={ficha ? () => setEditando(false) : undefined}
                onListo={(miembro) => {
                  hub.setMio({ ...hub.mio!, miembro })
                  setEditando(false)
                  // Un solo nombre: si aquí cambió, cambia también en cursos y hackathon.
                  if (miembro.nombre !== nombreCompleto) onNombre(miembro.nombre).catch(() => {})
                }}
              />
            </div>
          </div>
        )}
      </section>

      {/* Cursos */}
      <section id="cursos" className="goya-anchor">
        <Titulo lado={<Link to="/cursos" className={BOTON_LINEA} style={CORTE}>Ver todos los cursos</Link>}>Mis cursos</Titulo>
        {cargando ? (
          <p className="m-0 text-sm text-slate-300">Cargando tus cursos…</p>
        ) : avances.length === 0 ? (
          <p className="m-0 text-base text-slate-300">Cuando te inscribas a un curso, aquí verás tu avance lección por lección.</p>
        ) : (
          <ul className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {[...enCurso, ...completos].map(({ curso, total, hechas }) => {
              const completo = hechas >= total
              return (
                <li key={curso.id}>
                  <Link
                    to={completo && CONTRATOS_ACTIVOS ? `/claim/curso/${cursoBadgeRef(curso.id, curso.cohorteRef)}` : `/registro-curso/${curso.id}`}
                    className="group flex h-full flex-col border border-goya-amber/20 bg-[#0a1424]/70 no-underline transition-colors duration-300 hover:border-goya-amber"
                  >
                    <img src={curso.imagen} alt="" width={1280} height={720} loading="lazy" className="block h-auto w-full" />
                    <span className="flex flex-1 flex-col gap-4 p-5">
                      <span className="flex-1 text-base font-semibold leading-snug text-goya-paper">{curso.titulo}</span>
                      <Bloques hechas={hechas} total={total} />
                      <span className="flex items-center justify-between text-sm text-slate-300">
                        {completo ? <span className="inline-flex items-center gap-2 text-goya-amber"><Check size={15} aria-hidden="true" /> Completo</span> : `${hechas} de ${total} lecciones`}
                        <span className="inline-flex items-center gap-1 text-goya-amber">
                          {completo ? (CONTRATOS_ACTIVOS ? 'Certificado' : 'Repasar') : 'Continuar'} <ArrowRight size={14} aria-hidden="true" />
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {conConstancia.length > 0 && (
        <section id="constancias" className="goya-anchor">
          <Titulo>Mis constancias</Titulo>
          <ul className="m-0 grid list-none gap-8 p-0 lg:grid-cols-2">
            {conConstancia.map((a) => (
              <li key={a.curso.id}><MiConstancia id={a.constancia!} wallet={wallet} cursoId={a.curso.id} nombre={nombreCompleto} /></li>
            ))}
          </ul>
        </section>
      )}

      {hackathon && (
        <section id="proyectos" className="goya-anchor">
          <Titulo lado={<Link to="/hackathon/2026" className={BOTON_LINEA} style={CORTE}>Ver la edición 2026</Link>}>Mis hackathones</Titulo>
          <ProyectoHackathon mio={hackathon} />
        </section>
      )}

      {CONTRATOS_ACTIVOS && <React.Suspense fallback={null}><PerfilOnchain /></React.Suspense>}

      {/* La banda */}
      <section className="flex flex-col items-start justify-between gap-6 border-t border-goya-amber/20 pt-10 md:flex-row md:items-center">
        <p className="m-0 max-w-lg text-base leading-relaxed text-slate-200">
          Los avisos, las dudas y los equipos se arman en los grupos. Los eventos están en el calendario.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={GRUPOS.whatsapp} target="_blank" rel="noopener noreferrer" className={BOTON_LINEA} style={CORTE}>WhatsApp</a>
          <a href={GRUPOS.telegram} target="_blank" rel="noopener noreferrer" className={BOTON_LINEA} style={CORTE}>Telegram</a>
          <Link to="/eventos" className={BOTON_LINEA} style={CORTE}>Eventos</Link>
        </div>
      </section>
    </div>
  )
}

const Perfil: React.FC = () => {
  const { ready, isConnected, walletAddress, privyId, connectWallet } = useWallet()
  const hub = useMiHub()
  const hackathon = useMiHackathon()
  const [lento, setLento] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setLento(true), 1500)
    return () => clearTimeout(t)
  }, [])
  const [puntos, setPuntos] = useState(0)
  const [inscripciones, setInscripciones] = useState<InscripcionResumen[]>([])
  const [cargando, setCargando] = useState(true)
  const [miembros, setMiembros] = useState<Record<string, number> | null>(null)
  const universidad = hub.mio?.miembro?.universidad

  useEffect(() => {
    if (!isConnected || !walletAddress) return
    let vivo = true
    setCargando(true)
    Promise.all([obtenerInscripcionesUsuario(walletAddress), obtenerPuntos(walletAddress)])
      .then(([i, p]) => {
        if (!vivo) return
        setInscripciones(i)
        setPuntos(p)
      })
      .finally(() => vivo && setCargando(false))
    return () => {
      vivo = false
    }
  }, [isConnected, walletAddress])

  useEffect(() => {
    if (!universidad) return
    hubApi
      .estado()
      .then((e) => setMiembros(Object.fromEntries(e.capitulos.map((c) => [c.universidad, c.miembros]))))
      .catch(() => setMiembros(null)) // sin conteo, la ficha se muestra igual
  }, [universidad])

  const avances = useMemo<Avance[]>(
    () =>
      inscripciones.flatMap((ins) => {
        const curso = cursosData.find((c) => c.id === String(ins.curso_id))
        if (!curso) return []
        const lista = getLeccionesFlat(curso)
        const hechas = new Set(ins.lecciones_completadas)
        const sig = lista.findIndex((_, i) => !hechas.has(i))
        return [{ curso, total: lista.length, hechas: hechas.size, siguiente: sig >= 0 ? lista[sig].titulo : null, constancia: ins.constancia ?? null }]
      }),
    [inscripciones]
  )

  const guardarNombre = async (nombre: string) => {
    const ficha = hub.mio?.miembro
    const persona = hackathon.mio?.participante
    await Promise.all([
      ficha && ficha.nombre !== nombre
        ? hubApi.guardar({ ...ficha, nombre }).then(({ miembro }) => hub.setMio({ ...hub.mio!, miembro }))
        : null,
      persona && persona.full_name !== nombre
        ? hackathonApi.updateProfile({ full_name: nombre }).then(({ participant }) => ponParticipante(participant))
        : null,
      inscripciones.length
        ? guardarNombreCursos(walletAddress, nombre).then(() => setInscripciones((l) => l.map((i) => ({ ...i, nombre_completo: nombre }))))
        : null,
    ])
  }
  const ponParticipante = (participante: Participant) => hackathon.setMio((m) => (m ? { ...m, participante } : m))

  // Si el servicio de cuentas tarda, se ve la portada en vez de una página vacía.
  if (!ready && !lento) return <>{SEO}<p className="m-0 grid min-h-[70vh] place-items-center text-sm text-slate-300">Cargando tu perfil…</p></>

  if (!isConnected)
    return (
      <>
        {SEO}
        <section className="mx-auto w-full max-w-[1240px] px-5 pb-24 pt-8 sm:px-8">
          <div className="goya-panel" style={{ ['--cut' as string]: '24px' }}>
            <img src="/images/hub/portada.webp" alt="Las escuelas del Hub en bloques de colores y la comunidad caminando hacia ellas" width={2000} height={800} className="block h-auto w-full" />
            <div className="grid gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:items-end">
              <h1 className="m-0 font-display text-4xl font-semibold uppercase leading-[0.98] text-goya-paper sm:text-5xl">
                Tu lugar en el <span className="text-goya-amber">Hub universitario</span>
              </h1>
              <div>
                <p className="m-0 text-base leading-relaxed text-slate-200">
                  Sigue tus cursos, mira tu avance y encuentra gente de tu universidad para construir algo. Entras con tu correo.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" className={BOTON} style={CORTE} disabled={!ready} onClick={() => connectWallet()}>
                    {ready ? 'Entrar o crear mi cuenta' : 'Conectando…'}
                  </button>
                  <Link to="/hub" className={BOTON_LINEA} style={CORTE}>Conocer el Hub</Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </>
    )

  return (
    <>
      {SEO}
      <PerfilVista
        cuenta={privyId || walletAddress}
        wallet={walletAddress}
        nombreCursos={(inscripciones.find((i) => i.nombre_completo)?.nombre_completo ?? '').trim()}
        puntos={puntos}
        avances={avances}
        cargando={cargando && !!walletAddress}
        hub={hub}
        miembros={miembros}
        hackathon={hackathon.mio}
        onParticipante={ponParticipante}
        onNombre={guardarNombre}
      />
    </>
  )
}

export default Perfil
