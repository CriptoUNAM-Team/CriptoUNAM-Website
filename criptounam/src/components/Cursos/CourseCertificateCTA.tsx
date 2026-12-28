import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount } from 'wagmi'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faGraduationCap,
  faLock,
  faExternalLinkAlt,
  faCheckCircle,
  faShieldHalved,
} from '@fortawesome/free-solid-svg-icons'
import ENV_CONFIG from '../../config/env'
import {
  obtenerCertificadoCurso,
  type CertificadoCurso,
} from '../../services/progresoCurso.service'

const explorerBase = ENV_CONFIG.EXPLORER_URL || 'https://etherscan.io'

type Props = {
  cursoId: string
  cursoTitulo: string
  cohorteRef?: string
  badgeRef: string
  progreso: number
  totalLecciones: number
  /**
   * Si el curso tiene examen final, debe estar aprobado para considerarse
   * completado a efectos del certificado. Cursos sin examen final deben
   * pasar `true` (o no pasar la prop).
   */
  examenFinalAprobado?: boolean
}

const CourseCertificateCTA: React.FC<Props> = ({
  cursoId,
  cursoTitulo,
  cohorteRef,
  badgeRef,
  progreso,
  totalLecciones,
  examenFinalAprobado = true,
}) => {
  const { address } = useAccount()
  const [cert, setCert] = useState<CertificadoCurso | null>(null)
  const [checking, setChecking] = useState(false)
  const completado = progreso >= 100 && examenFinalAprobado

  // Buscar certificado existente
  useEffect(() => {
    if (!address || !completado) return
    let cancelled = false
    setChecking(true)
    obtenerCertificadoCurso(address, badgeRef)
      .then((c) => {
        if (!cancelled) setCert(c)
      })
      .finally(() => {
        if (!cancelled) setChecking(false)
      })
    return () => {
      cancelled = true
    }
  }, [address, badgeRef, completado])

  if (!completado) {
    return (
      <div
        className="puma-card puma-fade-in-up"
        style={{
          marginTop: '1.5rem',
          borderColor: 'rgba(212,175,55,0.2)',
          background:
            'linear-gradient(160deg, rgba(20,20,30,0.92) 0%, rgba(15,23,42,0.92) 100%)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '0.75rem' }}>
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'rgba(212,175,55,0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(212,175,55,0.6)',
            }}
          >
            <FontAwesomeIcon icon={faLock} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3
              style={{
                color: '#cbd5e1',
                fontFamily: 'Chakra Petch',
                fontSize: '0.98rem',
                margin: 0,
              }}
            >
              Sigue avanzando
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: '0.2rem 0 0' }}>
              Completa todas las lecciones para terminar el curso.
            </p>
          </div>
        </div>
        <div
          style={{
            height: 8,
            borderRadius: 999,
            background: 'rgba(0,0,0,0.4)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progreso}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #D4AF37, #F4D03F)',
              transition: 'width 0.6s ease',
            }}
          />
        </div>
        <p style={{ color: '#777', fontSize: '0.78rem', marginTop: 8, marginBottom: 0 }}>
          {progreso}% completado · {totalLecciones} lecciones en total
        </p>
      </div>
    )
  }

  /* ====================== Curso completado ====================== */
  return (
    <div
      className="puma-card puma-card--featured puma-card--rainbow puma-pop-in"
      style={{
        marginTop: '1.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'auto 1fr',
          gap: '1.25rem',
          alignItems: 'center',
        }}
      >
        <div
          className="puma-float"
          style={{
            width: 96,
            height: 96,
            borderRadius: 22,
            background:
              'radial-gradient(circle at 30% 20%, rgba(244,208,63,0.55), transparent 60%), linear-gradient(135deg, #F4D03F, #D4AF37 70%, #8b6e1d)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 18px 40px rgba(212,175,55,0.4)',
            border: '2px solid rgba(255,255,255,0.18)',
          }}
        >
          <FontAwesomeIcon
            icon={faGraduationCap}
            style={{ color: '#0a0a0a', fontSize: '2.4rem' }}
          />
        </div>

        <div style={{ minWidth: 0 }}>
          <div
            style={{
              display: 'flex',
              gap: 8,
              flexWrap: 'wrap',
              marginBottom: '0.5rem',
            }}
          >
            <span className="puma-chip puma-chip--green">
              <FontAwesomeIcon icon={faCheckCircle} />
              Curso completado
            </span>
          </div>
          <h3
            className="puma-title-glow"
            style={{
              fontFamily: 'Chakra Petch',
              fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
              margin: '0 0 0.3rem',
              lineHeight: 1.2,
            }}
          >
            ¡Felicidades, terminaste el curso!
          </h3>
          <p style={{ color: '#cbd5e1', fontSize: '0.9rem', lineHeight: 1.55, margin: 0 }}>
            Completaste <strong style={{ color: '#fff' }}>{cursoTitulo}</strong>.
          </p>
        </div>
      </div>

      <div
        style={{
          marginTop: '1.25rem',
          padding: '0.8rem 1rem',
          borderRadius: 12,
          background: 'rgba(0,0,0,0.35)',
          border: '1px dashed rgba(212,175,55,0.35)',
          fontFamily: 'monospace',
          fontSize: '0.82rem',
          color: '#94a3b8',
          wordBreak: 'break-all',
        }}
      >
        <span style={{ color: '#F4D03F', marginRight: 6 }}>ref</span>
        {badgeRef}
      </div>

      {checking && (
        <p style={{ color: '#888', fontSize: '0.85rem', marginTop: '1rem' }}>
          Buscando tu certificado en el registro…
        </p>
      )}

      {/* Certificado emitido antes de la pausa */}
      {cert && (
        <div className="puma-alert puma-alert--success puma-pop-in" style={{ marginTop: '1rem' }}>
          <FontAwesomeIcon icon={faCheckCircle} style={{ marginTop: 3, fontSize: '1.1rem' }} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <strong style={{ color: '#bbf7d0' }}>Certificado emitido en tu wallet</strong>
            <p style={{ margin: '0.3rem 0 0', fontSize: '0.85rem' }}>
              {cert.token_id && <>Token #{cert.token_id}<br /></>}
              {cert.tx_hash && (
                <a
                  href={`${explorerBase}/tx/${cert.tx_hash}`}
                  target="_blank"
                  rel="noreferrer"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#86efac', fontWeight: 600 }}
                >
                  Ver transacción
                  <FontAwesomeIcon icon={faExternalLinkAlt} style={{ fontSize: '0.7rem' }} />
                </a>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Emisión en pausa hasta desplegar los contratos nuevos */}
      {!cert && !checking && (
        <div className="puma-alert puma-alert--info" style={{ marginTop: '1rem' }}>
          <FontAwesomeIcon icon={faShieldHalved} style={{ marginTop: 3 }} />
          <span>
            Tu avance quedó guardado. La emisión de certificados está en pausa mientras los renovamos.
          </span>
        </div>
      )}

      <Link to="/perfil" className="puma-btn puma-btn--ghost" style={{ marginTop: '1.25rem' }}>
        Ir a mi perfil
      </Link>

      <p style={{ color: '#777', fontSize: '0.78rem', marginTop: '1rem', marginBottom: 0, lineHeight: 1.5 }}>
        Curso <code style={{ color: '#aaa' }}>{cursoId}</code>.
      </p>
    </div>
  )
}

export default CourseCertificateCTA
