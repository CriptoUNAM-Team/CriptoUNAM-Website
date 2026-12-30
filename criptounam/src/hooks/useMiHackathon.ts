import { useEffect, useState } from 'react'
import { useWallet } from '../context/WalletContext'
import { hackathonApi, type Participant, type Project, type Team } from '../services/hackathon.service'

export type MiHackathon = { participante: Participant; equipo: Team | null; proyecto: Project | null }

/** Mi participación en el hackathon. `null` si no me inscribí o no se pudo leer: el perfil sigue igual. */
export function useMiHackathon() {
  const { ready, isConnected, privyId } = useWallet()
  const [mio, setMio] = useState<MiHackathon | null>(null)

  useEffect(() => {
    setMio(null)
    if (!ready || !isConnected) return
    let vivo = true
    ;(async () => {
      const { participant } = await hackathonApi.getMe()
      if (!participant || !vivo) return
      const [t, p] = await Promise.all([
        hackathonApi.myTeams().catch(() => ({ teams: [] as Team[] })),
        hackathonApi.myProject().catch(() => ({ project: null })),
      ])
      if (vivo) setMio({ participante: participant, equipo: t.teams[0] ?? null, proyecto: p.project })
    })().catch(() => {})
    return () => {
      vivo = false
    }
  }, [ready, isConnected, privyId])

  return { mio, setMio }
}
