import React, { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { BadgeCheck } from 'lucide-react'
import SEOHead from '../components/SEOHead'
import Constancia from '../constancia/Constancia'
import AccionesConstancia from '../constancia/AccionesConstancia'
import { folio, type DatosConstancia } from '../constancia/dibujo'
import { BOTON, CORTE } from '../components/hub/piezas'
import { apiFetch, ApiError } from '../services/apiClient'

/** Página pública a la que lleva el QR: comprueba la constancia contra la base. */
const VerConstancia: React.FC = () => {
  const { id = '' } = useParams()
  const [datos, setDatos] = useState<DatosConstancia | null>(null)
  const [error, setError] = useState<'' | 'no' | 'red'>('')

  useEffect(() => {
    let vivo = true
    setDatos(null)
    setError('')
    apiFetch<{ constancia: DatosConstancia }>('/courses/progress', { query: { constancia: id }, auth: false })
      .then((r) => vivo && setDatos(r.constancia))
      .catch((e) => vivo && setError(e instanceof ApiError && e.status === 404 ? 'no' : 'red'))
    return () => {
      vivo = false
    }
  }, [id])

  return (
    <div className="mx-auto w-full max-w-[1100px] px-5 pb-24 pt-10 sm:px-8">
      <SEOHead title="Constancia de curso · CriptoUNAM" description="Comprueba una constancia de los cursos de CriptoUNAM." image="/images/hub/portada.webp" url="https://criptounam.xyz/constancia" type="website" />
      <Helmet><meta name="robots" content="noindex" /></Helmet>
      {datos ? (
        <>
          <h1 className="m-0 flex flex-wrap items-center gap-x-4 gap-y-2 font-display text-3xl uppercase leading-tight text-goya-paper sm:text-4xl">
            <BadgeCheck size={34} className="shrink-0 text-goya-amber" aria-hidden="true" /> Constancia auténtica
          </h1>
          <p className="m-0 mb-8 mt-3 text-base !text-slate-200">Folio {folio(datos.id)}. Coincide con los registros de CriptoUNAM.</p>
          <Constancia datos={datos} className="mb-8 shadow-[0_24px_70px_rgba(0,0,0,.45)]" />
          <AccionesConstancia id={datos.id} />
          <p className="m-0 mt-10 border-t border-goya-amber/20 pt-6 text-base !text-slate-200">
            Los cursos son gratis y a tu ritmo. <Link to="/cursos" className="text-goya-amber">Ver los cursos</Link>
          </p>
        </>
      ) : error ? (
        <div className="grid min-h-[55vh] place-content-center justify-items-center gap-6 text-center">
          <h1 className="m-0 font-display text-3xl uppercase text-goya-paper sm:text-4xl">{error === 'no' ? 'No encontramos esa constancia' : 'No pudimos comprobarla'}</h1>
          <p className="m-0 max-w-md text-base !text-slate-200">
            {error === 'no' ? 'Revisa que el enlace esté completo o vuelve a escanear el código.' : 'Hubo un problema de conexión. Vuelve a cargar la página en un momento.'}
          </p>
          <Link to="/cursos" className={BOTON} style={CORTE}>Ver los cursos</Link>
        </div>
      ) : (
        <p className="m-0 grid min-h-[55vh] place-items-center text-sm !text-slate-300">Comprobando la constancia…</p>
      )}
    </div>
  )
}

export default VerConstancia
