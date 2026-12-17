/**
 * /admin/newsletter — panel para mandar el newsletter semanal.
 *
 * Las ediciones viven en `src/data/semanal/NNN.json` (una por semana). El panel
 * las lista, pide la vista previa al servidor y manda la prueba o el envío real
 * por /api/email?action=semanal. El servidor valida todo y exige organizador.
 */
import React, { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useWallet } from '../context/WalletContext'
import { useAdmin } from '../hooks/useAdmin'
import { apiFetch } from '../services/apiClient'

type Edicion = { numero: number; fecha: string; titulo: string } & Record<string, unknown>

const archivos = import.meta.glob<{ default: Edicion }>('../data/semanal/*.json', { eager: true })
const EDICIONES: Edicion[] = Object.values(archivos)
  .map((m) => m.default)
  .sort((a, b) => b.numero - a.numero)

type Respuesta =
  | { subject: string; html: string }
  | { modo: 'prueba'; enviados: number; a: string }
  | { modo: 'todos'; enviados: number; lotes: number }

const enviar = (edicion: Edicion, modo: 'vista' | 'prueba' | 'todos') =>
  apiFetch<Respuesta>('/email', { method: 'POST', query: { action: 'semanal' }, body: { edicion, modo } })

const boton =
  'rounded-md px-4 py-2 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50'

const AdminNewsletter: React.FC = () => {
  const { ready, isConnected, connectWallet } = useWallet()
  const { isAdmin, cargandoAdmin } = useAdmin()
  const [numero, setNumero] = useState<number | null>(EDICIONES[0]?.numero ?? null)
  const [vista, setVista] = useState<{ subject: string; html: string } | null>(null)
  const [estado, setEstado] = useState<'listo' | 'confirmar' | 'enviando'>('listo')
  const [aviso, setAviso] = useState<string | null>(null)

  const edicion = useMemo(() => EDICIONES.find((e) => e.numero === numero) ?? null, [numero])

  useEffect(() => {
    if (!isAdmin || !edicion) return
    setVista(null)
    enviar(edicion, 'vista')
      .then((r) => 'html' in r && setVista(r))
      .catch((e) => setAviso(e?.message || 'No se pudo generar la vista previa'))
  }, [isAdmin, edicion])

  const mandar = async (modo: 'prueba' | 'todos') => {
    if (!edicion) return
    if (modo === 'todos' && estado === 'listo') {
      setEstado('confirmar')
      window.setTimeout(() => setEstado((e) => (e === 'confirmar' ? 'listo' : e)), 5000)
      return
    }
    setEstado('enviando')
    setAviso(null)
    try {
      const r = await enviar(edicion, modo)
      if ('a' in r) setAviso(`Prueba enviada a ${r.a}`)
      else if ('lotes' in r) setAviso(`Edición #${edicion.numero} enviada a ${r.enviados} suscriptores`)
    } catch (e: any) {
      setAviso(e?.message || 'No se pudo enviar')
    } finally {
      setEstado('listo')
    }
  }

  let contenido: React.ReactNode
  if (!ready || cargandoAdmin) contenido = <p className="text-slate-300">Cargando…</p>
  else if (!isConnected)
    contenido = (
      <button type="button" onClick={connectWallet} className={`${boton} bg-goya-amber text-goya-navy`}>
        Entrar
      </button>
    )
  else if (!isAdmin) contenido = <p className="text-slate-300">Esta pantalla es solo para organizadores.</p>
  else if (EDICIONES.length === 0)
    contenido = <p className="text-slate-300">Aún no hay ediciones en src/data/semanal/.</p>
  else
    contenido = (
      <>
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={numero ?? ''}
            onChange={(e) => setNumero(Number(e.target.value))}
            className="rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-100"
          >
            {EDICIONES.map((e) => (
              <option key={e.numero} value={e.numero}>
                #{e.numero} · {e.fecha} · {e.titulo}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => mandar('prueba')}
            disabled={estado === 'enviando'}
            className={`${boton} border border-goya-amber text-goya-amber`}
          >
            Enviarme prueba
          </button>
          <button
            type="button"
            onClick={() => mandar('todos')}
            disabled={estado === 'enviando'}
            className={`${boton} ${estado === 'confirmar' ? 'bg-red-500 text-white' : 'bg-goya-amber text-goya-navy'}`}
          >
            {estado === 'confirmar' ? '¿Seguro? Clic otra vez' : estado === 'enviando' ? 'Enviando…' : 'Enviar a suscriptores'}
          </button>
        </div>
        {aviso && <p className="mt-3 text-sm text-goya-amber">{aviso}</p>}
        {vista && (
          <>
            <p className="mt-6 text-xs uppercase tracking-widest text-slate-400">Asunto</p>
            <p className="text-slate-100">{vista.subject}</p>
            <iframe
              title="Vista previa del newsletter"
              srcDoc={vista.html}
              sandbox=""
              className="mt-3 h-[80vh] w-full rounded-lg border border-slate-700 bg-[#0d1620]"
            />
          </>
        )}
      </>
    )

  return (
    <section className="mx-auto max-w-4xl px-4 py-24">
      <Helmet>
        <title>Newsletter · Admin · CriptoUNAM</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <h1 className="mb-6 font-display text-3xl uppercase text-goya-paper">Newsletter semanal</h1>
      {contenido}
    </section>
  )
}

export default AdminNewsletter
