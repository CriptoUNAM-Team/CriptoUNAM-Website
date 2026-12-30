/** Hub universitario: todo pasa por /api/hub (ver api/_lib/hub.ts). */
import { apiFetch } from './apiClient'
import type { EscuelaId } from '../data/hub'

export type EstadoPropuesta = 'revision' | 'abierta' | 'en_marcha' | 'hecha' | 'oculta'

export interface FichaHub {
  nombre: string
  universidad: string
  otra: string | null
  plantel: string
  carrera: string
  semestre: string
  escuelas: EscuelaId[]
  meta: string | null
  creado_en?: string
}

export interface Propuesta {
  id: number
  titulo: string
  detalle: string
  escuela: EscuelaId
  estado: EstadoPropuesta
  universidad: string | null
  votos: number
}

export interface EstadoHub {
  total: number
  capitulos: { universidad: string; miembros: number }[]
  propuestas: Propuesta[]
}

export interface MiHub {
  miembro: FichaHub | null
  propuestas: { id: number; titulo: string; estado: EstadoPropuesta }[]
  votos: number[]
}

const leer = <T,>(action: string, auth = true) => apiFetch<T>('/hub', { query: { action }, auth })
const mandar = <T,>(action: string, body: unknown = {}) => apiFetch<T>('/hub', { method: 'POST', query: { action }, body })

export const hubApi = {
  estado: () => leer<EstadoHub>('hub-estado', false),
  yo: () => leer<MiHub>('hub-yo'),
  guardar: (ficha: FichaHub) => mandar<{ miembro: FichaHub }>('hub-guardar', ficha),
  salir: () => mandar<{ ok: true }>('hub-salir'),
  proponer: (p: { titulo: string; detalle: string; escuela: EscuelaId }) => mandar<{ propuesta: MiHub['propuestas'][number] }>('hub-proponer', p),
  votar: (id: number, voto: boolean) => mandar<{ votos: number }>('hub-votar', { id, voto }),
  admin: () => leer<{ propuestas: Propuesta[] }>('hub-admin'),
  moderar: (id: number, estado: EstadoPropuesta) => mandar<{ ok: true }>('hub-moderar', { id, estado }),
}

export const mensajeDe = (e: unknown) => (e instanceof Error ? e.message : 'Algo falló. Inténtalo de nuevo.')
