import React, { useState } from 'react'
import { Check, Download, Link2, Mail } from 'lucide-react'
import { BOTON, BOTON_LINEA, CORTE } from '../components/hub/piezas'
import { enviarConstanciaPorCorreo } from '../services/progresoCurso.service'
import { mensajeDe } from '../services/hub.service'
import { enlaceConstancia } from './dibujo'

export const pdfDe = (id: string) => `/api/courses/progress?constancia=${encodeURIComponent(id)}&pdf=1`

/** Bajar, mandar al correo y copiar el enlace. Sin `correo` (página pública) no se ofrece el envío. */
const AccionesConstancia: React.FC<{ id: string; correo?: { wallet: string; cursoId: string } }> = ({ id, correo }) => {
  const [envio, setEnvio] = useState<'' | 'enviando' | 'listo'>('')
  const [copiado, setCopiado] = useState(false)
  const [error, setError] = useState('')

  const enviar = async () => {
    if (!correo) return
    setError('')
    setEnvio('enviando')
    try {
      await enviarConstanciaPorCorreo(correo.wallet, correo.cursoId)
      setEnvio('listo')
    } catch (e) {
      setError(mensajeDe(e))
      setEnvio('')
    }
  }
  const copiar = () =>
    navigator.clipboard.writeText(enlaceConstancia(id)).then(
      () => {
        setCopiado(true)
        setTimeout(() => setCopiado(false), 1800)
      },
      () => setError('No se pudo copiar el enlace.')
    )

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <a href={pdfDe(id)} download className={BOTON} style={CORTE}><Download size={14} aria-hidden="true" /> Descargar PDF</a>
        {correo && (
          <button type="button" onClick={enviar} disabled={!!envio} className={BOTON_LINEA} style={CORTE}>
            {envio === 'listo' ? <Check size={14} aria-hidden="true" /> : <Mail size={14} aria-hidden="true" />}
            {envio === 'listo' ? 'Enviada' : envio ? 'Enviando…' : 'Enviar a mi correo'}
          </button>
        )}
        <button type="button" onClick={copiar} className={BOTON_LINEA} style={CORTE}>
          {copiado ? <Check size={14} aria-hidden="true" /> : <Link2 size={14} aria-hidden="true" />} {copiado ? 'Enlace copiado' : 'Copiar enlace'}
        </button>
      </div>
      <p role="status" className="m-0 mt-3 text-sm !text-slate-300 empty:hidden">{envio === 'listo' ? 'Va en camino al correo de tu cuenta.' : ''}</p>
      {error && <p role="alert" className="m-0 mt-3 text-sm !text-[#ff9c8a]">{error}</p>}
    </div>
  )
}

export default AccionesConstancia
