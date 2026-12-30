import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Constancia from '../../constancia/Constancia'
import AccionesConstancia from '../../constancia/AccionesConstancia'
import type { DatosConstancia } from '../../constancia/dibujo'
import { apiFetch } from '../../services/apiClient'
import { obtenerInscripcionesUsuario } from '../../services/progresoCurso.service'

/** Al terminar todas las lecciones: tu constancia, lista para bajar o compartir. */
const ConstanciaCurso: React.FC<{ wallet: string; cursoId: string; enviada: boolean }> = ({ wallet, cursoId, enviada }) => {
  const [datos, setDatos] = useState<DatosConstancia | null>(null)
  const [fallo, setFallo] = useState(false)

  useEffect(() => {
    let vivo = true
    obtenerInscripcionesUsuario(wallet)
      .then((lista) => {
        const id = lista.find((i) => String(i.curso_id) === cursoId)?.constancia
        if (!id) throw new Error('sin constancia')
        return apiFetch<{ constancia: DatosConstancia }>('/courses/progress', { query: { constancia: id }, auth: false })
      })
      .then((r) => vivo && setDatos(r.constancia))
      .catch(() => vivo && setFallo(true))
    return () => {
      vivo = false
    }
  }, [wallet, cursoId])

  return (
    <section className="goya-panel goya-panel-lit mt-6">
      <div className="p-6 sm:p-8">
        <h2 className="m-0 font-display text-2xl uppercase leading-tight text-goya-paper sm:text-3xl">Lo lograste. Esta es tu constancia</h2>
        <p className="m-0 mb-6 mt-3 text-base leading-relaxed !text-slate-200">
          {enviada ? 'También te la mandamos al correo de tu cuenta.' : 'Queda guardada en tu perfil.'}{' '}
          ¿Tu nombre está mal escrito? <Link to="/perfil" className="text-goya-amber">Corrígelo en tu perfil</Link>
        </p>
        {datos ? (
          <>
            <Constancia datos={datos} className="mb-6" />
            <AccionesConstancia id={datos.id} correo={{ wallet, cursoId }} />
          </>
        ) : (
          <p className="m-0 text-sm !text-slate-300">{fallo ? 'No pudimos cargarla ahora. Está en tu perfil: vuelve a intentar en un momento.' : 'Preparando tu constancia…'}</p>
        )}
      </div>
    </section>
  )
}

export default ConstanciaCurso
