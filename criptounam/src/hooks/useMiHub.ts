import { useEffect, useState } from 'react'
import { useWallet } from '../context/WalletContext'
import { hubApi, mensajeDe, type MiHub } from '../services/hub.service'

/** Mi ficha del Hub, mis ideas y mis votos. `null` sin sesión o mientras carga. */
export function useMiHub() {
  const { ready, isConnected, privyId } = useWallet()
  const [mio, setMio] = useState<MiHub | null>(null)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!ready) return
    setMio(null)
    setError('')
    if (!isConnected) return setCargando(false)
    let vivo = true
    setCargando(true)
    hubApi
      .yo()
      .then((m) => vivo && setMio(m))
      .catch((e) => vivo && setError(mensajeDe(e)))
      .finally(() => vivo && setCargando(false))
    return () => {
      vivo = false
    }
  }, [ready, isConnected, privyId])

  return { mio, setMio, cargando, error }
}
