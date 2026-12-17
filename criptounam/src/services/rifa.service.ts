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
  /** ISO: cuándo cierran las inscripciones (null = las cierra el organizador). */
  cierra: string | null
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

/** Rifa del taller: la que se usa si no se indica otra (enlaces ya impresos). */
export const RIFA_TALLER = 'bitget-navidad-2026'

const q = (action: string, rifa: string) => ({ action, rifa })

/** Todas las llamadas van a /api/rifa con `rifa=<slug>`: una tabla, varias rifas. */
export const rifaService = {
  estado: (rifa = RIFA_TALLER) => apiFetch<EstadoRifa>('/rifa', { query: q('rifa-estado', rifa), auth: false }),
  yo: (rifa = RIFA_TALLER) => apiFetch<MiRifa>('/rifa', { query: q('rifa-yo', rifa) }),
  registrar: (body: { uid: string; nombre?: string; wallet?: string }, rifa = RIFA_TALLER) =>
    apiFetch<{ ok: true }>('/rifa', { method: 'POST', query: q('rifa-registro', rifa), body }),
  admin: (rifa = RIFA_TALLER) => apiFetch<AdminRifa>('/rifa', { query: q('rifa-admin', rifa) }),
  sortear: (premio: string, rifa = RIFA_TALLER) =>
    apiFetch<SorteoRifa>('/rifa', { method: 'POST', query: q('rifa-sortear', rifa), body: { premio } }),
  ausente: (ganadorId: number, rifa = RIFA_TALLER) =>
    apiFetch<{ ok: true }>('/rifa', { method: 'POST', query: q('rifa-ausente', rifa), body: { ganadorId } }),
  activo: (id: number, activo: boolean, rifa = RIFA_TALLER) =>
    apiFetch<{ ok: true }>('/rifa', { method: 'POST', query: q('rifa-activo', rifa), body: { id, activo } }),
  /** Correo de premio a cada ganador; con prueba, solo al organizador. */
  correos: (prueba: boolean, rifa = RIFA_TALLER) =>
    apiFetch<CorreosRifa>('/rifa', { method: 'POST', query: q('rifa-correos', rifa), body: { prueba } }),
  /** Gracias por venir + activación navideña a cada inscrito; con prueba, solo al organizador. */
  agradecer: (prueba: boolean, rifa = RIFA_TALLER) =>
    apiFetch<CorreosRifa>('/rifa', { method: 'POST', query: q('rifa-agradecer', rifa), body: { prueba } }),
}
