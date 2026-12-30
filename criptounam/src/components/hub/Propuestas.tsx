import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronUp, Lightbulb } from 'lucide-react'
import { capitulo, ESCUELAS, type EscuelaId } from '../../data/hub'
import { hubApi, mensajeDe, type EstadoPropuesta, type MiHub, type Propuesta } from '../../services/hub.service'
import { useAdmin } from '../../hooks/useAdmin'
import { BOTON, BOTON_LINEA, CAMPO, CORTE, ETIQUETA } from './piezas'

const ESTADO: Record<EstadoPropuesta, string> = {
  revision: 'En revisión',
  abierta: 'Recibe votos',
  en_marcha: 'En marcha',
  hecha: 'Hecha',
  oculta: 'Oculta',
}

type Props = {
  lista: Propuesta[]
  mio: MiHub | null
  setMio: (m: MiHub) => void
  /** Recarga los datos públicos después de moderar. */
  recargar: () => void
}

/** Tablero donde los miembros proponen y votan lo que hace el Hub. */
const Propuestas: React.FC<Props> = ({ lista, mio, setMio, recargar }) => {
  const { isAdmin } = useAdmin()
  const [votos, setVotos] = useState<Record<number, number>>({})
  const [abierto, setAbierto] = useState(false)
  const [f, setF] = useState({ titulo: '', detalle: '', escuela: 'comunidad' as EscuelaId })
  const [aviso, setAviso] = useState('')
  const [error, setError] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [todas, setTodas] = useState<Propuesta[] | null>(null)

  const cargarAdmin = () => hubApi.admin().then((r) => setTodas(r.propuestas)).catch((e) => setError(mensajeDe(e)))
  useEffect(() => {
    if (isAdmin) cargarAdmin()
  }, [isAdmin])

  const esMiembro = !!mio?.miembro
  const visibles = isAdmin && todas ? todas : lista

  const votar = async (p: Propuesta) => {
    if (!mio) return
    const voto = !mio.votos.includes(p.id)
    setError('')
    setOcupado(true)
    try {
      const r = await hubApi.votar(p.id, voto)
      setVotos((v) => ({ ...v, [p.id]: r.votos }))
      setMio({ ...mio, votos: voto ? [...mio.votos, p.id] : mio.votos.filter((x) => x !== p.id) })
    } catch (e) {
      setError(mensajeDe(e))
    } finally {
      setOcupado(false)
    }
  }

  const proponer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mio) return
    setError('')
    setOcupado(true)
    try {
      const { propuesta } = await hubApi.proponer(f)
      setMio({ ...mio, propuestas: [propuesta, ...mio.propuestas] })
      setF({ titulo: '', detalle: '', escuela: f.escuela })
      setAbierto(false)
      setAviso('Recibimos tu idea. Aparece aquí en cuanto el equipo la revise.')
      if (isAdmin) cargarAdmin()
    } catch (err) {
      setError(mensajeDe(err))
    } finally {
      setOcupado(false)
    }
  }

  const moderar = async (id: number, estado: EstadoPropuesta) => {
    setError('')
    try {
      await hubApi.moderar(id, estado)
      await cargarAdmin()
      recargar()
    } catch (e) {
      setError(mensajeDe(e))
    }
  }

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-center gap-4">
        {esMiembro ? (
          <button type="button" className={abierto ? BOTON_LINEA : BOTON} style={CORTE} aria-expanded={abierto} onClick={() => { setAbierto(!abierto); setAviso('') }}>
            <Lightbulb size={14} aria-hidden="true" /> {abierto ? 'Cerrar' : 'Proponer una idea'}
          </button>
        ) : (
          <Link to="/perfil#hub" className={BOTON} style={CORTE}>Únete para proponer y votar</Link>
        )}
      </div>

      {abierto && (
        <form onSubmit={proponer} className="goya-panel mx-auto mb-10 max-w-2xl">
          <div className="grid gap-5 p-6 sm:p-8">
            <div>
              <label htmlFor="idea-t" className={ETIQUETA}>Tu idea en una línea</label>
              <input id="idea-t" required minLength={6} maxLength={90} className={CAMPO} placeholder="Taller de Git para primer semestre" value={f.titulo} onChange={(e) => setF({ ...f, titulo: e.target.value })} />
            </div>
            <div>
              <label htmlFor="idea-d" className={ETIQUETA}>¿Qué haríamos y a quién le sirve?</label>
              <textarea id="idea-d" required minLength={20} maxLength={500} rows={4} className={`${CAMPO} resize-y`} value={f.detalle} onChange={(e) => setF({ ...f, detalle: e.target.value })} />
            </div>
            <div>
              <label htmlFor="idea-e" className={ETIQUETA}>Escuela</label>
              <select id="idea-e" className={CAMPO} value={f.escuela} onChange={(e) => setF({ ...f, escuela: e.target.value as EscuelaId })}>
                {ESCUELAS.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
              </select>
            </div>
            <button type="submit" disabled={ocupado} className={`${BOTON} w-fit`} style={CORTE}>{ocupado ? 'Enviando…' : 'Mandar idea'}</button>
          </div>
        </form>
      )}

      {aviso && <p role="status" className="mx-auto mb-8 max-w-xl text-center text-sm text-emerald-300">{aviso}</p>}
      {error && <p role="alert" className="mx-auto mb-8 max-w-xl text-center text-sm text-[#ff9c8a]">{error}</p>}

      {visibles.length === 0 ? (
        <p className="m-0 text-center text-base text-slate-300">Todavía no hay ideas publicadas. La primera puede ser la tuya.</p>
      ) : (
        <ul className="m-0 grid list-none gap-4 p-0 lg:grid-cols-2">
          {visibles.map((p) => {
            const mia = mio?.votos.includes(p.id) ?? false
            return (
              <li key={p.id} className="flex gap-5 border border-goya-amber/20 bg-[#0a1424]/70 p-5">
                <button
                  type="button"
                  onClick={() => votar(p)}
                  disabled={!esMiembro || ocupado || p.estado !== 'abierta'}
                  aria-pressed={mia}
                  aria-label={`${mia ? 'Quitar mi voto de' : 'Votar por'} ${p.titulo}`}
                  className={`flex h-16 w-14 shrink-0 flex-col items-center justify-center border transition-colors duration-200 ${
                    mia ? 'border-goya-amber bg-goya-amber text-goya-void' : 'border-goya-amber/40 bg-transparent text-goya-paper enabled:cursor-pointer enabled:hover:border-goya-amber'
                  }`}
                >
                  <ChevronUp size={18} aria-hidden="true" />
                  <span className="font-display text-lg leading-none !text-inherit">{votos[p.id] ?? p.votos}</span>
                </button>
                <div className="min-w-0 flex-1">
                  <h3 className="m-0 text-base font-semibold leading-snug text-goya-paper">{p.titulo}</h3>
                  <p className="m-0 mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-slate-300">{p.detalle}</p>
                  <p className="m-0 mt-3 text-[13px] text-slate-400">
                    {ESCUELAS.find((e) => e.id === p.escuela)?.nombre} · {capitulo(p.universidad)} · <span className="text-goya-amber">{ESTADO[p.estado]}</span>
                  </p>
                  {isAdmin && (
                    <label className="mt-3 flex items-center gap-2 text-[13px] text-slate-300">
                      Estado
                      <select value={p.estado} onChange={(e) => moderar(p.id, e.target.value as EstadoPropuesta)} className="border border-goya-amber/30 bg-[#070f1c] px-2 py-1 text-goya-paper">
                        {Object.entries(ESTADO).map(([id, t]) => <option key={id} value={id}>{t}</option>)}
                      </select>
                    </label>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default Propuestas
