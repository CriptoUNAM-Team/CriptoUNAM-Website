/**
 * Lo del perfil que vive en contratos: saldo y nivel de PUMA, misiones, NFT e
 * insignias. Solo se monta con CONTRATOS_ACTIVOS (ver src/config/contratos.ts).
 */
import React, { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useAccount, useReadContract } from 'wagmi'
import { isAddress, formatEther, zeroAddress } from 'viem'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAward, faCalendarCheck, faChartLine, faClock, faCoins, faExternalLinkAlt, faFire, faGift, faGraduationCap, faLock, faMedal, faStar, faTrophy } from '@fortawesome/free-solid-svg-icons'
import ENV_CONFIG from '../../config/env'
import { CONTRATOS_ACTIVOS } from '../../config/contratos'
import { formatPumaAmount, formatPumaCompact } from '../../utils/pumaFormat'
import { pumaTokenAbi, type PumaRewardRecord } from '../../constants/pumaTokenAbi'
import { badgesContractConfigured, useBadgesOf, resolveMetadataUrl, useBadgeMetadata } from '../../hooks/useCriptoUnamBadges'
import { BadgeKind, BADGE_KIND_LABEL } from '../../constants/criptoUnamBadgesAbi'

const tokenAddr = ENV_CONFIG.PUMA_TOKEN_ADDRESS as `0x${string}`
const tokenConfigured = isAddress(tokenAddr) && tokenAddr !== zeroAddress
const explorerBase = ENV_CONFIG.EXPLORER_URL || 'https://arbiscan.io'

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

const PerfilOnchain: React.FC = () => {
  const { address } = useAccount()

  /* ----- PUMA on-chain ----- */
  const { data: userInfo } = useReadContract({
    address: tokenConfigured && address ? tokenAddr : undefined,
    abi: pumaTokenAbi,
    functionName: 'getUserInfo',
    args: address ? [address] : undefined,
    chainId: ENV_CONFIG.CHAIN_ID,
    query: { enabled: tokenConfigured && !!address },
  })
  const userTuple = userInfo as [bigint, bigint, bigint, bigint] | undefined
  const pumaBalance = userTuple?.[0] ?? 0n
  const pumaLevel = userTuple?.[1] ?? 0n
  const pumaExperience = userTuple?.[2] ?? 0n

  const { data: pumaBadgesOnChain = [] } = useReadContract({
    address: tokenConfigured && address ? tokenAddr : undefined,
    abi: pumaTokenAbi,
    functionName: 'getUserBadges',
    args: address ? [address] : undefined,
    chainId: ENV_CONFIG.CHAIN_ID,
    query: { enabled: tokenConfigured && !!address },
  })
  const pumaBadges = pumaBadgesOnChain as string[]

  const { data: pumaRewardsOnChain = [] } = useReadContract({
    address: tokenConfigured && address ? tokenAddr : undefined,
    abi: pumaTokenAbi,
    functionName: 'getUserRewards',
    args: address ? [address] : undefined,
    chainId: ENV_CONFIG.CHAIN_ID,
    query: { enabled: tokenConfigured && !!address },
  })
  const pumaRewards = (pumaRewardsOnChain as PumaRewardRecord[]) ?? []
  const recentRewards = [...pumaRewards].reverse().slice(0, 6)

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

  return (
    <>
      {tokenConfigured && (
        <section style={{ maxWidth: 1100, margin: '0 auto 2.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', gap: '1rem' }}>
          {[
            { icono: faCoins, t: 'Balance $PUMA', v: formatPumaCompact(pumaBalance), title: `${formatPumaAmount(pumaBalance)} PUMA` },
            { icono: faStar, t: 'Nivel', v: pumaLevel.toString() },
            { icono: faTrophy, t: 'Experiencia', v: `${Number(formatEther(pumaExperience)).toFixed(0)} XP` },
          ].map((s) => (
            <div key={s.t} className="puma-stat" title={s.title}>
              <FontAwesomeIcon icon={s.icono} className="puma-stat__icon" />
              <div className="puma-stat__label">{s.t}</div>
              <div className="puma-stat__value">{s.v}</div>
            </div>
          ))}
        </section>
      )}

        {/* ============================================================
            CENTRO DE RECOMPENSAS Y MISIONES (Exclusivo en Perfil)
            ============================================================ */}
        {CONTRATOS_ACTIVOS && (
        <section
          className="puma-card puma-glow"
          style={{
            maxWidth: 1100,
            margin: '0 auto 2.5rem',
            padding: '1.4rem 1.6rem',
            borderRadius: 18,
            background: 'linear-gradient(135deg, rgba(212,175,55,0.18) 0%, rgba(30,25,10,0.85) 100%)',
            border: '1.5px solid #F4D03F',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div
              style={{
                width: 54,
                height: 54,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #F4D03F, #D4AF37)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#0a0a0a',
                fontSize: '1.6rem',
                boxShadow: '0 0 20px rgba(244, 208, 63, 0.5)',
              }}
            >
              <FontAwesomeIcon icon={faGift} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h3 style={{ fontFamily: 'Chakra Petch', color: '#fff', margin: 0, fontSize: '1.25rem' }}>
                  Centro de Recompensas $PUMA
                </h3>
                <span className="puma-chip puma-chip--gold" style={{ fontSize: '0.72rem' }}>
                  EXCLUSIVO MIEMBROS
                </span>
              </div>
              <p style={{ color: '#cbd5e1', margin: '0.35rem 0 0', fontSize: '0.92rem', maxWidth: 620, lineHeight: 1.5 }}>
                Completa misiones, reclama tus tokens y accede al grifo (faucet) y códigos de drop de tus talleres y eventos en un solo lugar.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <Link
              to="/recompensas"
              className="puma-btn puma-btn--gold"
              style={{ padding: '0.75rem 1.5rem', fontSize: '0.95rem', fontWeight: 700, textDecoration: 'none' }}
            >
              <FontAwesomeIcon icon={faGift} /> Ver Recompensas y Drops
            </Link>
            <Link
              to="/recompensas/misiones"
              style={{
                color: '#F4D03F',
                background: 'rgba(212,175,55,0.12)',
                border: '1px solid rgba(212,175,55,0.4)',
                padding: '0.75rem 1.3rem',
                borderRadius: 12,
                fontSize: '0.95rem',
                fontWeight: 600,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <FontAwesomeIcon icon={faCoins} /> Misiones Activas
            </Link>
          </div>
        </section>
        )}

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
            <div className="puma-alert puma-alert--info">
              Las credenciales están en pausa mientras las renovamos. Tu avance en los cursos sí queda guardado.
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
                Aún no tienes credenciales. Reclama tu primer POAP en{' '}
                <code style={{ color: '#F4D03F' }}>/claim</code> o termina un curso.
              </p>
              <Link to="/claim" className="puma-btn puma-btn--gold">
                <FontAwesomeIcon icon={faGift} />
                Ir a Reclamar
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
            HISTORIAL PUMA + INSIGNIAS ON-CHAIN
            ============================================================ */}
        {CONTRATOS_ACTIVOS && (
        <section
          style={{
            maxWidth: 1100,
            margin: '0 auto 2.5rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
            gap: '1.25rem',
            alignItems: 'start',
          }}
        >
          <div className="puma-card puma-fade-in-up">
            <h3
              style={{
                color: '#fff',
                fontFamily: 'Chakra Petch',
                fontSize: '1.05rem',
                margin: '0 0 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <FontAwesomeIcon icon={faChartLine} style={{ color: '#F4D03F' }} />
              Últimos $PUMA recibidos
            </h3>
            {recentRewards.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
                Cuando recibas $PUMA por misiones, sesiones o cursos, aparecerá aquí.
              </p>
            ) : (
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                }}
              >
                {recentRewards.map((r, i) => (
                  <li
                    key={`${r.timestamp}-${i}`}
                    style={{
                      padding: '0.7rem 0.85rem',
                      borderRadius: 10,
                      background: 'rgba(0,0,0,0.3)',
                      border: '1px solid rgba(212,175,55,0.18)',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 8,
                        marginBottom: 3,
                      }}
                    >
                      <span
                        style={{
                          color: '#F4D03F',
                          fontFamily: 'Chakra Petch',
                          fontWeight: 700,
                          fontSize: '0.95rem',
                        }}
                      >
                        +{Number(formatEther(r.amount)).toFixed(2)} PUMA
                      </span>
                      <span style={{ color: '#777', fontSize: '0.72rem' }}>
                        <FontAwesomeIcon icon={faClock} style={{ marginRight: 4 }} />
                        {new Date(Number(r.timestamp) * 1000).toLocaleDateString()}
                      </span>
                    </div>
                    <div
                      style={{
                        color: '#94a3b8',
                        fontSize: '0.82rem',
                        lineHeight: 1.4,
                      }}
                    >
                      {r.reason}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="puma-card puma-fade-in-up" style={{ animationDelay: '120ms' }}>
            <h3
              style={{
                color: '#fff',
                fontFamily: 'Chakra Petch',
                fontSize: '1.05rem',
                margin: '0 0 1rem',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <FontAwesomeIcon icon={faFire} style={{ color: '#fb923c' }} />
              Insignias on-chain
            </h3>
            {pumaBadges.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', margin: 0 }}>
                Aún no tienes insignias registradas en el contrato PUMA.
              </p>
            ) : (
              <ul
                style={{
                  listStyle: 'none',
                  padding: 0,
                  margin: 0,
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 8,
                }}
              >
                {pumaBadges.map((badge, i) => (
                  <li key={`${badge}-${i}`}>
                    <span
                      className="puma-chip puma-chip--gold"
                      style={{ fontSize: '0.82rem' }}
                    >
                      <FontAwesomeIcon icon={faMedal} />
                      {badge}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <a
              href={`${explorerBase}/address/${address}`}
              target="_blank"
              rel="noreferrer"
              className="puma-btn puma-btn--ghost"
              style={{
                marginTop: '1.25rem',
                fontSize: '0.85rem',
                padding: '0.5rem 0.9rem',
              }}
            >
              <FontAwesomeIcon icon={faExternalLinkAlt} />
              Ver mi wallet en el explorer
            </a>
          </div>
        </section>
        )}

    </>
  )
}

export default PerfilOnchain
