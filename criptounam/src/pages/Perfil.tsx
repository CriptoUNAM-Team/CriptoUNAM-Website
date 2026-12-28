import React, { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAccount, useChainId } from 'wagmi'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faWallet,
  faStar,
  faAward,
  faMedal,
  faGraduationCap,
  faCalendarCheck,
  faArrowRight,
  faTrophy,
  faCopy,
  faCheck,
  faLock,
  faWandMagicSparkles,
  faCircleQuestion,
} from '@fortawesome/free-solid-svg-icons'
import SEOHead from '../components/SEOHead'
import ProfileTutorial from '../components/ProfileTutorial'
import PerfilHackathonPanel from '../components/hackathon/PerfilHackathonPanel'
import { useWallet } from '../context/WalletContext'
import ENV_CONFIG from '../config/env'
import {
  badgesContractConfigured,
  useBadgesOf,
  resolveMetadataUrl,
  useBadgeMetadata,
} from '../hooks/useCriptoUnamBadges'
import {
  BadgeKind,
  BADGE_KIND_LABEL,
} from '../constants/criptoUnamBadgesAbi'
import {
  obtenerInscripcionesUsuario,
  obtenerPuntos,
  type InscripcionResumen,
} from '../services/progresoCurso.service'
import { cursosData, getLeccionesFlat, cursoBadgeRef } from '../constants/cursosData'
import '../styles/global.css'

const explorerBase = ENV_CONFIG.EXPLORER_URL || 'https://arbiscan.io'

/* ============================================================
   AVATAR DETERMINISTA (sin imagen, basado en address)
   ============================================================ */
const useAvatarGradient = (address?: string) => {
  return useMemo(() => {
    if (!address) return 'linear-gradient(135deg, #94a3b8, #475569)'
    const hash = parseInt(address.slice(2, 10), 16)
    const palettes = [
      'linear-gradient(135deg, #F4D03F, #D4AF37)',
      'linear-gradient(135deg, #60a5fa, #2563eb)',
      'linear-gradient(135deg, #a78bfa, #7c3aed)',
      'linear-gradient(135deg, #4ade80, #16a34a)',
      'linear-gradient(135deg, #fb923c, #ea580c)',
      'linear-gradient(135deg, #f472b6, #db2777)',
      'linear-gradient(135deg, #38bdf8, #0284c7)',
    ]
    return palettes[hash % palettes.length]
  }, [address])
}

/* ============================================================
   BADGE CARD pequeño
   ============================================================ */
const ProfileBadgeCard: React.FC<{
  badge: { tokenId: bigint; kind: BadgeKind; ref: string; uri: string; isSoulbound: boolean }
  index: number
}> = ({ badge, index }) => {
  const { data: meta } = useBadgeMetadata(badge.uri)
  const KIND_ICON: Record<BadgeKind, typeof faAward> = {
    [BadgeKind.EventAttendance]: faCalendarCheck,
    [BadgeKind.Ambassador]: faStar,
    [BadgeKind.CourseCompletion]: faGraduationCap,
    [BadgeKind.Certification]: faAward,
  }
  return (
    <div
      className="puma-card puma-card--shimmer"
      style={{ '--i': index, padding: '0.85rem' } as React.CSSProperties}
    >
      <div
        className="puma-nft-preview"
        style={{ marginBottom: '0.75rem', borderRadius: 14 }}
      >
        {meta?.image ? (
          <img src={resolveMetadataUrl(meta.image)} alt={meta.name || badge.ref} />
        ) : (
          <FontAwesomeIcon icon={KIND_ICON[badge.kind]} className="puma-nft-preview__icon" />
        )}
      </div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          flexWrap: 'wrap',
          marginBottom: '0.4rem',
        }}
      >
        <span className="puma-chip puma-chip--gold" style={{ fontSize: '0.68rem' }}>
          #{badge.tokenId.toString()}
        </span>
        {badge.isSoulbound && (
          <span className="puma-chip puma-chip--amber" style={{ fontSize: '0.68rem' }}>
            <FontAwesomeIcon icon={faLock} />
            Soulbound
          </span>
        )}
      </div>
      <h4
        style={{
          color: '#fff',
          fontSize: '0.88rem',
          margin: '0 0 0.3rem',
          lineHeight: 1.3,
        }}
      >
        {meta?.name || BADGE_KIND_LABEL[badge.kind]}
      </h4>
      <p
        style={{
          color: '#777',
          fontSize: '0.72rem',
          margin: 0,
          fontFamily: 'monospace',
          wordBreak: 'break-all',
        }}
      >
        {badge.ref}
      </p>
    </div>
  )
}

/* ============================================================
   PERFIL PRINCIPAL
   ============================================================ */
const Perfil: React.FC = () => {
  const { address, isConnected } = useAccount()
  const { connectWallet } = useWallet()
  const chainId = useChainId()
  const avatarBg = useAvatarGradient(address)

  const [copied, setCopied] = useState(false)
  const copyAddress = () => {
    if (!address) return
    navigator.clipboard.writeText(address)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const [tutorialForceOpen, setTutorialForceOpen] = useState(false)
  const openTutorial = () => setTutorialForceOpen(true)
  const closeTutorial = () => setTutorialForceOpen(false)

  /* ----- NFTs CriptoUNAMBadges ----- */
  const { data: badges = [], isLoading: badgesLoading } = useBadgesOf(address)
  const badgesByKind = useMemo(() => {
    const grouped: Record<BadgeKind, typeof badges> = {
      [BadgeKind.CourseCompletion]: [],
      [BadgeKind.EventAttendance]: [],
      [BadgeKind.Ambassador]: [],
      [BadgeKind.Certification]: [],
    }
    for (const b of badges) grouped[b.kind].push(b)
    return grouped
  }, [badges])

  /* ----- Supabase: cursos + puntos ----- */
  const [puntos, setPuntos] = useState(0)
  const [inscripciones, setInscripciones] = useState<InscripcionResumen[]>([])
  const [loadingInscripciones, setLoadingInscripciones] = useState(false)

  useEffect(() => {
    if (!address) return
    obtenerPuntos(address).then(setPuntos)
    setLoadingInscripciones(true)
    obtenerInscripcionesUsuario(address)
      .then(setInscripciones)
      .finally(() => setLoadingInscripciones(false))
  }, [address])

  /* ----- Derivados ----- */
  const cursosConProgreso = useMemo(() => {
    return inscripciones
      .map((ins) => {
        const curso = cursosData.find((c) => c.id === ins.curso_id)
        if (!curso) return null
        const total = getLeccionesFlat(curso).length
        const completadas = new Set(ins.lecciones_completadas).size
        const progreso = total > 0 ? Math.round((completadas / total) * 100) : 0
        return {
          curso,
          ins,
          total,
          completadas,
          progreso,
          badgeRef: cursoBadgeRef(curso.id, curso.cohorteRef),
        }
      })
      .filter((c): c is NonNullable<typeof c> => c !== null)
  }, [inscripciones])

  const cursosCompletados = cursosConProgreso.filter((c) => c.progreso === 100).length
  const totalSesiones = badgesByKind[BadgeKind.Ambassador].length
  const totalEventos = badgesByKind[BadgeKind.EventAttendance].length
  const totalCertNFT =
    badgesByKind[BadgeKind.CourseCompletion].length + badgesByKind[BadgeKind.Certification].length

  /* ============================================================
     NO CONECTADO
     ============================================================ */
  if (!isConnected) {
    return (
      <>
        <SEOHead
          title="Mi perfil · CriptoUNAM"
          description="Tu espacio personal en CriptoUNAM"
          image="/images/LogosCriptounam.svg"
          url="https://criptounam.xyz/perfil"
          type="website"
        />
        <div className="section" style={{ minHeight: '100vh', paddingTop: '4rem' }}>
          <div
            className="puma-card puma-card--featured puma-fade-in-up"
            style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center', padding: '2.5rem 2rem' }}
          >
            <div
              className="puma-pop-in"
              style={{
                width: 80,
                height: 80,
                margin: '0 auto 1.25rem',
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #F4D03F, #D4AF37)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 14px 36px rgba(212,175,55,0.4)',
              }}
            >
              <FontAwesomeIcon icon={faWallet} style={{ color: '#0a0a0a', fontSize: '2rem' }} />
            </div>
            <h2
              className="puma-title-glow"
              style={{ fontFamily: 'Chakra Petch', fontSize: '1.6rem', marginBottom: '0.65rem' }}
            >
              Tu perfil te espera
            </h2>
            <p style={{ color: '#cbd5e1', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              Inicia sesión para acceder a tu perfil, ver tus credenciales NFT, cursos completados,
              sesiones de embajadores y eventos.
            </p>
            <button
              type="button"
              className="puma-btn puma-btn--gold"
              onClick={() => connectWallet()}
            >
              <FontAwesomeIcon icon={faWandMagicSparkles} />
              Acceder a mi perfil
            </button>
            <button
              type="button"
              onClick={openTutorial}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                marginTop: '1rem',
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                fontSize: '0.88rem',
                textDecoration: 'underline',
                textUnderlineOffset: 4,
              }}
            >
              <FontAwesomeIcon icon={faCircleQuestion} />
              ¿Cómo funciona el perfil?
            </button>
          </div>
        </div>
        <ProfileTutorial forceOpen={tutorialForceOpen} onClose={closeTutorial} />
      </>
    )
  }

  /* ============================================================
     CONECTADO
     ============================================================ */
  return (
    <>
      <SEOHead
        title="Mi perfil · CriptoUNAM"
        description="Tus logros, NFTs, cursos y certificados"
        image="/images/LogosCriptounam.svg"
        url="https://criptounam.xyz/perfil"
        type="website"
      />

      <div
        className="section"
        style={{
          minHeight: '100vh',
          paddingTop: '1.5rem',
          paddingBottom: '4rem',
          paddingLeft: 'clamp(0.75rem, 4vw, 1.25rem)',
          paddingRight: 'clamp(0.75rem, 4vw, 1.25rem)',
        }}
      >
        {/* ============================================================
            HERO
            ============================================================ */}
        <header
          className="goya-cut puma-fade-in-up"
          style={{
            maxWidth: 1100,
            margin: '0 auto 2rem',
            padding: 0,
            position: 'relative',
            background: 'linear-gradient(165deg, #141820 0%, #0b0e14 100%)',
            color: '#e2e8f0',
            border: '1px solid rgba(233,175,60,0.55)',
            boxShadow: '0 12px 32px rgba(0,0,0,0.18)',
            overflow: 'hidden',
            ['--cut' as string]: '16px',
          }}
        >
          <div
            style={{
              background: '#E9AF3C',
              color: '#010004',
              padding: '0.55rem 1.25rem',
              fontFamily: 'JetBrains Mono, monospace',
              fontSize: '0.68rem',
              fontWeight: 700,
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
            }}
          >
            CriptoUNAM · Credencial
          </div>

          <div className="puma-hero-grid" style={{ opacity: 0.7, zIndex: 0 }} />

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              gap: 'clamp(1rem, 3vw, 1.75rem)',
              alignItems: 'center',
              position: 'relative',
              zIndex: 1,
              padding: 'clamp(1.25rem, 4vw, 2rem)',
            }}
          >
            {/* Avatar */}
            <div
              className="puma-pop-in"
              style={{
                width: 'clamp(72px, 16vw, 110px)',
                height: 'clamp(72px, 16vw, 110px)',
                borderRadius: '50%',
                background: avatarBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'Chakra Petch',
                color: '#0a0a0a',
                fontWeight: 800,
                fontSize: 'clamp(1.8rem, 5vw, 2.6rem)',
                boxShadow: '0 8px 20px rgba(233,175,60,0.25)',
                border: '3px solid #E9AF3C',
                flexShrink: 0,
              }}
            >
              {address?.slice(2, 4).toUpperCase()}
            </div>

            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  display: 'flex',
                  gap: 6,
                  flexWrap: 'wrap',
                  marginBottom: '0.6rem',
                }}
              >
                <span className="puma-chip puma-chip--blue">
                  Avalanche {chainId === 43114 ? 'C-Chain' : chainId === 43113 ? 'Fuji' : `chain ${chainId}`}
                </span>
              </div>

              <h1
                style={{
                  fontFamily: 'Chakra Petch',
                  fontSize: 'clamp(1.3rem, 4vw, 1.9rem)',
                  margin: '0 0 0.4rem',
                  lineHeight: 1.15,
                  color: '#fff',
                }}
              >
                Mi perfil CriptoUNAM
              </h1>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={copyAddress}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(233,175,55,0.45)',
                    borderRadius: 12,
                    padding: '0.45rem 0.85rem',
                    color: '#e2e8f0',
                    fontFamily: 'monospace',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {address?.slice(0, 8)}…{address?.slice(-6)}
                  <FontAwesomeIcon
                    icon={copied ? faCheck : faCopy}
                    style={{ color: copied ? '#4ade80' : '#94a3b8', fontSize: '0.78rem' }}
                  />
                </button>
                <button
                  type="button"
                  onClick={openTutorial}
                  title="Ver tutorial del perfil"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    background: 'rgba(212,175,55,0.08)',
                    border: '1px solid rgba(212,175,55,0.3)',
                    borderRadius: 12,
                    padding: '0.45rem 0.7rem',
                    color: '#e2e8f0',
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <FontAwesomeIcon icon={faCircleQuestion} />
                  ¿Cómo funciona?
                </button>
              </div>
            </div>
          </div>

        </header>

        {/* ============================================================
            HACKATHON — registro, equipo y proyecto del participante
            ============================================================ */}
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <PerfilHackathonPanel />
        </div>

        {/* ============================================================
            STATS GRID
            ============================================================ */}
        <section
          className="puma-stagger"
          style={{
            maxWidth: 1100,
            margin: '0 auto 2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))',
            gap: '1rem',
          }}
        >
          <div className="puma-stat" style={{ '--i': 1 } as React.CSSProperties}>
            <FontAwesomeIcon icon={faGraduationCap} className="puma-stat__icon" />
            <div className="puma-stat__label">Cursos completos</div>
            <div className="puma-stat__value">{cursosCompletados}</div>
            <div className="puma-stat__hint">de {cursosConProgreso.length} inscritos</div>
          </div>
          <div className="puma-stat" style={{ '--i': 2 } as React.CSSProperties}>
            <FontAwesomeIcon icon={faStar} className="puma-stat__icon" />
            <div className="puma-stat__label">Sesiones</div>
            <div className="puma-stat__value">{totalSesiones}</div>
            <div className="puma-stat__hint">Embajadores asistidas</div>
          </div>
          <div className="puma-stat" style={{ '--i': 3 } as React.CSSProperties}>
            <FontAwesomeIcon icon={faCalendarCheck} className="puma-stat__icon" />
            <div className="puma-stat__label">Eventos</div>
            <div className="puma-stat__value">{totalEventos}</div>
            <div className="puma-stat__hint">presenciales</div>
          </div>
          <div className="puma-stat" style={{ '--i': 4 } as React.CSSProperties}>
            <FontAwesomeIcon icon={faAward} className="puma-stat__icon" />
            <div className="puma-stat__label">Certificados</div>
            <div className="puma-stat__value">{totalCertNFT}</div>
            <div className="puma-stat__hint">NFT soulbound</div>
          </div>
          <div className="puma-stat" style={{ '--i': 5 } as React.CSSProperties}>
            <FontAwesomeIcon icon={faTrophy} className="puma-stat__icon" />
            <div className="puma-stat__label">Puntos</div>
            <div className="puma-stat__value">{puntos}</div>
            <div className="puma-stat__hint">off-chain</div>
          </div>
        </section>

        {/* ============================================================
            CURSOS INSCRITOS / EN PROGRESO
            ============================================================ */}
        <section style={{ maxWidth: 1100, margin: '0 auto 2.5rem' }}>
          <div
            className="puma-fade-in-up"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: '1.25rem',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
              }}
            >
              <FontAwesomeIcon icon={faGraduationCap} />
            </div>
            <h2
              style={{
                fontFamily: 'Chakra Petch',
                color: '#fff',
                fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
                margin: 0,
                flex: 1,
                minWidth: 0,
              }}
            >
              Mis cursos
            </h2>
            <Link to="/cursos" className="puma-chip puma-chip--gold" style={{ textDecoration: 'none' }}>
              Ver catálogo
              <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: '0.7rem' }} />
            </Link>
          </div>

          {loadingInscripciones && (
            <p style={{ color: '#888', fontSize: '0.9rem' }}>Cargando tus cursos…</p>
          )}

          {!loadingInscripciones && cursosConProgreso.length === 0 && (
            <div className="puma-card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <FontAwesomeIcon
                icon={faGraduationCap}
                style={{ fontSize: '2rem', color: '#94a3b8', marginBottom: '0.75rem' }}
              />
              <p style={{ color: '#cbd5e1', marginBottom: '1rem' }}>
                Aún no te has inscrito a ningún curso.
              </p>
              <Link to="/cursos" className="puma-btn puma-btn--gold">
                <FontAwesomeIcon icon={faGraduationCap} />
                Explorar cursos
              </Link>
            </div>
          )}

          {cursosConProgreso.length > 0 && (
            <div
              className="puma-stagger"
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
                gap: '1.1rem',
              }}
            >
              {cursosConProgreso.map(({ curso, progreso, completadas, total, badgeRef }, idx) => {
                const completo = progreso === 100
                return (
                  <div
                    key={curso.id}
                    className={`puma-card puma-card--shimmer ${completo ? 'puma-glow' : ''}`}
                    style={{ '--i': idx, padding: 0, overflow: 'hidden' } as React.CSSProperties}
                  >
                    <div
                      style={{
                        aspectRatio: '16 / 9',
                        background: `url(${curso.imagen}) center/cover`,
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background:
                            'linear-gradient(180deg, rgba(0,0,0,0) 40%, rgba(0,0,0,0.85) 100%)',
                        }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          top: 10,
                          left: 10,
                          background:
                            curso.nivel === 'Principiante'
                              ? 'linear-gradient(135deg, #4ade80, #16a34a)'
                              : curso.nivel === 'Intermedio'
                              ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                              : 'linear-gradient(135deg, #ef4444, #b91c1c)',
                          color: '#fff',
                          padding: '0.25rem 0.65rem',
                          borderRadius: 999,
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          fontFamily: 'Chakra Petch',
                        }}
                      >
                        {curso.nivel}
                      </span>
                      {completo && (
                        <span
                          style={{
                            position: 'absolute',
                            top: 10,
                            right: 10,
                            background: 'linear-gradient(135deg, #4ade80, #16a34a)',
                            color: '#0a0a0a',
                            padding: '0.25rem 0.65rem',
                            borderRadius: 999,
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            fontFamily: 'Chakra Petch',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <FontAwesomeIcon icon={faCheck} style={{ fontSize: '0.65rem' }} />
                          Completo
                        </span>
                      )}
                    </div>

                    <div style={{ padding: '1rem 1.1rem 1.2rem' }}>
                      <h3
                        style={{
                          color: '#fff',
                          fontFamily: 'Chakra Petch',
                          fontSize: '1rem',
                          margin: '0 0 0.5rem',
                          lineHeight: 1.3,
                        }}
                      >
                        {curso.titulo}
                      </h3>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                          fontSize: '0.78rem',
                          color: '#94a3b8',
                        }}
                      >
                        <span>
                          {completadas} / {total} lecciones
                        </span>
                        <span
                          style={{
                            color: completo ? '#4ade80' : '#F4D03F',
                            fontWeight: 600,
                          }}
                        >
                          {progreso}%
                        </span>
                      </div>
                      <div
                        style={{
                          height: 6,
                          borderRadius: 999,
                          background: 'rgba(0,0,0,0.4)',
                          overflow: 'hidden',
                          marginBottom: '0.85rem',
                        }}
                      >
                        <div
                          style={{
                            width: `${progreso}%`,
                            height: '100%',
                            background: completo
                              ? 'linear-gradient(90deg, #4ade80, #22c55e)'
                              : 'linear-gradient(90deg, #D4AF37, #F4D03F)',
                          }}
                        />
                      </div>

                      <Link
                        to={`/registro-curso/${curso.id}`}
                        className={completo ? 'puma-btn puma-btn--ghost' : 'puma-btn puma-btn--gold'}
                        style={{
                          width: '100%',
                          justifyContent: 'center',
                          padding: '0.55rem 0.9rem',
                          fontSize: '0.85rem',
                        }}
                      >
                        {completo ? (
                          <>
                            <FontAwesomeIcon icon={faAward} />
                            Repasar curso
                          </>
                        ) : (
                          <>
                            <FontAwesomeIcon icon={faArrowRight} />
                            Continuar curso
                          </>
                        )}
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* ============================================================
            COLECCIÓN DE NFTs
            ============================================================ */}
        <section style={{ maxWidth: 1100, margin: '0 auto 2.5rem' }}>
          <div
            className="puma-fade-in-up"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: '1.25rem',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #F4D03F, #D4AF37)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0a0a0a',
              }}
            >
              <FontAwesomeIcon icon={faMedal} />
            </div>
            <h2
              style={{
                fontFamily: 'Chakra Petch',
                color: '#fff',
                fontSize: 'clamp(1.1rem, 3vw, 1.4rem)',
                margin: 0,
                flex: 1,
                minWidth: 0,
              }}
            >
              Mi colección NFT
            </h2>
            <span className="puma-chip puma-chip--gold">{badges.length} credenciales</span>
          </div>

          {!badgesContractConfigured && (
            <div className="puma-alert puma-alert--warn">
              El contrato de credenciales aún no está enlazado en esta red.
            </div>
          )}

          {badgesContractConfigured && badgesLoading && (
            <p style={{ color: '#888' }}>Cargando tus credenciales on-chain…</p>
          )}

          {badgesContractConfigured && !badgesLoading && badges.length === 0 && (
            <div className="puma-card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <FontAwesomeIcon
                icon={faMedal}
                style={{ fontSize: '2rem', color: '#94a3b8', marginBottom: '0.75rem' }}
              />
              <p style={{ color: '#cbd5e1', marginBottom: '1rem' }}>
                Aún no tienes credenciales. Estamos renovando los certificados; tu avance en los cursos sí queda guardado.
              </p>
              <Link to="/cursos" className="puma-btn puma-btn--gold">
                <FontAwesomeIcon icon={faGraduationCap} />
                Ver cursos
              </Link>
            </div>
          )}

          {/* SESIONES EMBAJADORES */}
          {badgesByKind[BadgeKind.Ambassador].length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3
                style={{
                  color: '#cbd5e1',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                  marginBottom: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <FontAwesomeIcon icon={faStar} style={{ color: '#F4D03F' }} />
                Sesiones de Embajadores asistidas
              </h3>
              <div
                className="puma-stagger"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
                  gap: '1rem',
                }}
              >
                {badgesByKind[BadgeKind.Ambassador].map((b, i) => (
                  <ProfileBadgeCard key={b.tokenId.toString()} badge={b} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* EVENTOS PRESENCIALES */}
          {badgesByKind[BadgeKind.EventAttendance].length > 0 && (
            <div style={{ marginBottom: '2rem' }}>
              <h3
                style={{
                  color: '#cbd5e1',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                  marginBottom: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <FontAwesomeIcon icon={faCalendarCheck} style={{ color: '#60a5fa' }} />
                Eventos presenciales
              </h3>
              <div
                className="puma-stagger"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
                  gap: '1rem',
                }}
              >
                {badgesByKind[BadgeKind.EventAttendance].map((b, i) => (
                  <ProfileBadgeCard key={b.tokenId.toString()} badge={b} index={i} />
                ))}
              </div>
            </div>
          )}

          {/* CERTIFICADOS + CERTIFICACIONES */}
          {(badgesByKind[BadgeKind.CourseCompletion].length > 0 ||
            badgesByKind[BadgeKind.Certification].length > 0) && (
            <div>
              <h3
                style={{
                  color: '#cbd5e1',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: 1.5,
                  marginBottom: '0.85rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <FontAwesomeIcon icon={faAward} style={{ color: '#a78bfa' }} />
                Certificados (soulbound)
              </h3>
              <div
                className="puma-stagger"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 200px), 1fr))',
                  gap: '1rem',
                }}
              >
                {[
                  ...badgesByKind[BadgeKind.CourseCompletion],
                  ...badgesByKind[BadgeKind.Certification],
                ].map((b, i) => (
                  <ProfileBadgeCard key={b.tokenId.toString()} badge={b} index={i} />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* ============================================================
            ACCIONES RÁPIDAS
            ============================================================ */}
        <section style={{ maxWidth: 1100, margin: '0 auto' }}>
          <h2
            className="puma-fade-in-up"
            style={{
              fontFamily: 'Chakra Petch',
              color: '#D4AF37',
              fontSize: 'clamp(1.15rem, 3vw, 1.4rem)',
              textAlign: 'center',
              marginBottom: '1.25rem',
            }}
          >
            Sigue construyendo tu reputación
          </h2>
          <div
            className="puma-stagger"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))',
              gap: '1rem',
            }}
          >
            {[
              {
                icon: faGraduationCap,
                title: 'Continuar cursos',
                desc: 'Retoma donde te quedaste.',
                to: '/cursos',
                gradient: 'linear-gradient(135deg, #a78bfa, #7c3aed)',
              },
              {
                icon: faCalendarCheck,
                title: 'Próximos eventos',
                desc: 'Inscríbete a la siguiente sesión.',
                to: '/eventos',
                gradient: 'linear-gradient(135deg, #60a5fa, #2563eb)',
              },
            ].map((it, idx) => (
              <Link
                key={it.title}
                to={it.to}
                className="puma-card puma-card--shimmer"
                style={
                  {
                    '--i': idx,
                    textDecoration: 'none',
                    display: 'block',
                    padding: '1.1rem',
                  } as React.CSSProperties
                }
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: it.gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '0.7rem',
                    color: '#fff',
                  }}
                >
                  <FontAwesomeIcon icon={it.icon} />
                </div>
                <h4
                  style={{
                    color: '#fff',
                    fontSize: '0.98rem',
                    fontFamily: 'Chakra Petch',
                    margin: '0 0 0.3rem',
                  }}
                >
                  {it.title}
                </h4>
                <p style={{ color: '#94a3b8', fontSize: '0.85rem', margin: 0, lineHeight: 1.5 }}>
                  {it.desc}
                </p>
                <span
                  style={{
                    color: '#F4D03F',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    marginTop: '0.7rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  Ir
                  <FontAwesomeIcon icon={faArrowRight} style={{ fontSize: '0.7rem' }} />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
      <ProfileTutorial forceOpen={tutorialForceOpen} onClose={closeTutorial} />
    </>
  )
}

export default Perfil
