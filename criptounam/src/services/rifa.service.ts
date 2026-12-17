/**
 * Rifa con registro por Privy + UID de Bitget. La API es /api/rifa?action=rifa-*
 * (ver api/_lib/rifa.ts): el sorteo se decide allá, nunca en el navegador.
 */
import { apiFetch } from './apiClient'

export type GanadorRifa = {
  id: number
  participanteId: number
  nombre: string
  wallet: string
  uid?: string | null
  sorteadoEn: string
}

export type PremioRifa = {
  id: string
  label: string
  lugares: number
  ganadores: GanadorRifa[]
}

export type EstadoRifa = {
  slug: string
  titulo: string
  abierta: boolean
  inscritos: number
  premios: PremioRifa[]
}

export type MiRifa =
  | { inscrito: false }
  | { inscrito: true; nombre: string | null; etiqueta: string; wallet: string; uid: string; gane: string | null }

export type ParticipanteRifa = {
  id: number
  nombre: string
  wallet: string
  uid: string | null
  activo: boolean
  gano: boolean
}

export type AdminRifa = {
  slug: string
  titulo: string
  premios: PremioRifa[]
  participantes: ParticipanteRifa[]
}

export type SorteoRifa = {
  ganadorId: number
  premio: string
  indice: number
  ganador: { id: number; nombre: string; wallet: string; uid: string | null }
  tombola: { id: number; nombre: string }[]
}

export type CorreosRifa =
  | { prueba: true; a: string; enviados: number }
  | {
      prueba: false
      resultados: { ganadorId: number; nombre: string; premio: string; estado: 'enviado' | 'sin-correo' | 'error'; a?: string }[]
    }

const q = (action: string) => ({ action })

export const rifaService = {
  estado: () => apiFetch<EstadoRifa>('/rifa', { query: q('rifa-estado'), auth: false }),
  yo: () => apiFetch<MiRifa>('/rifa', { query: q('rifa-yo') }),
  registrar: (body: { uid: string; nombre?: string; wallet?: string }) =>
    apiFetch<{ ok: true }>('/rifa', { method: 'POST', query: q('rifa-registro'), body }),
  admin: () => apiFetch<AdminRifa>('/rifa', { query: q('rifa-admin') }),
  sortear: (premio: string) =>
    apiFetch<SorteoRifa>('/rifa', { method: 'POST', query: q('rifa-sortear'), body: { premio } }),
  ausente: (ganadorId: number) =>
    apiFetch<{ ok: true }>('/rifa', { method: 'POST', query: q('rifa-ausente'), body: { ganadorId } }),
  activo: (id: number, activo: boolean) =>
    apiFetch<{ ok: true }>('/rifa', { method: 'POST', query: q('rifa-activo'), body: { id, activo } }),
  /** Correo de premio a cada ganador; con prueba, solo al organizador. */
  correos: (prueba: boolean) =>
    apiFetch<CorreosRifa>('/rifa', { method: 'POST', query: q('rifa-correos'), body: { prueba } }),
}
