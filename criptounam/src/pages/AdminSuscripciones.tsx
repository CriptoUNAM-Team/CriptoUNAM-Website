import React from 'react'
import SEOHead from '../components/SEOHead'
import SuscripcionesAdminTab from '../components/admin/SuscripcionesAdminTab'
import { useAdmin } from '../hooks/useAdmin'
import '../styles/puma-animations.css'

/** Suscriptores del newsletter. El permiso real lo decide el servidor (`/api/admin/lists`). */
const AdminSuscripciones: React.FC = () => {
  const { isAdmin, cargandoAdmin } = useAdmin()
  return (
    <>
      <SEOHead
        title="Suscriptores · CriptoUNAM"
        description="Panel de organizadores."
        image="/images/LogosCriptounam.svg"
        url="https://criptounam.xyz/admin/suscripciones"
        type="website"
      />
      <div className="section" style={{ minHeight: '100vh', paddingTop: '2rem', maxWidth: 1100, margin: '0 auto' }}>
        {isAdmin ? (
          <SuscripcionesAdminTab isAdmin />
        ) : (
          <p style={{ color: '#cbd5e1', textAlign: 'center', paddingTop: '4rem' }}>
            {cargandoAdmin ? 'Revisando tu acceso…' : 'Esta página es solo para organizadores. Entra con tu correo.'}
          </p>
        )}
      </div>
    </>
  )
}

export default AdminSuscripciones
