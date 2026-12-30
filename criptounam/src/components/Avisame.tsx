import React, { useId, useState } from 'react'
import { suscripcionesApi } from '../config/supabaseApi'
import { BOTON, CAMPO, CORTE, ETIQUETA } from './hub/piezas'

/** Alta al newsletter con un solo campo; `fuente` dice desde dónde llegó. */
const Avisame: React.FC<{ fuente: string; boton?: string; className?: string }> = ({ fuente, boton = 'Avísame', className = '' }) => {
  const id = useId()
  const [email, setEmail] = useState('')
  const [estado, setEstado] = useState<'listo' | 'enviando' | 'enviado' | 'error'>('listo')

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    setEstado('enviando')
    try {
      await suscripcionesApi.create(email, fuente)
      setEstado('enviado')
    } catch {
      setEstado('error')
    }
  }

  if (estado === 'enviado')
    return (
      <p role="status" className={`m-0 border-l-4 border-goya-amber bg-goya-amber/10 p-4 text-base leading-relaxed !text-goya-paper ${className}`}>
        Listo. Abre el correo que te mandamos y confirma, para que te lleguen los avisos.
      </p>
    )

  return (
    <form onSubmit={enviar} className={className}>
      <label htmlFor={id} className={ETIQUETA}>Tu correo</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id={id} type="email" required autoComplete="email" placeholder="nombre@correo.com" className={`${CAMPO} sm:flex-1`} value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" disabled={estado === 'enviando'} className={BOTON} style={CORTE}>
          {estado === 'enviando' ? 'Enviando…' : boton}
        </button>
      </div>
      {estado === 'error' && (
        <p role="alert" className="m-0 mt-3 text-sm !text-[#ff9c8a]">No pudimos guardar tu correo. Revisa que esté bien escrito e inténtalo otra vez.</p>
      )}
    </form>
  )
}

export default Avisame
