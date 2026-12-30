/**
 * Hub universitario de tecnología: ficha de cada miembro, capítulos por
 * universidad y propuestas de la comunidad con votos.
 *
 * Se expone en /api/hub?action=… (rewrite a /api/trading, como la rifa: el plan
 * de Vercel admite 12 funciones y ya están ocupadas).
 *
 *  GET  hub-estado      miembros por capítulo y propuestas aprobadas            [público]
 *  GET  hub-yo          mi ficha, mis propuestas y mis votos                    [Privy]
 *  POST hub-guardar     { nombre, universidad, plantel, carrera, semestre… }    [Privy]
 *  POST hub-salir       borra mi ficha, mis propuestas y mis votos              [Privy]
 *  POST hub-proponer    { titulo, detalle, escuela } → queda en revisión        [miembro]
 *  POST hub-votar       { id, voto: boolean }                                   [miembro]
 *  GET  hub-admin       todas las propuestas, con su estado                     [organizador]
 *  POST hub-moderar     { id, estado }                                          [organizador]
 *
 * Lo público nunca lleva nombres: solo conteos y la universidad de quien propone.
 * Tablas: supabase/hub.sql
 */
import { getSupabaseAdmin } from './supabase.js'
import { authenticate, requireAdmin } from './privy.js'
import { enforceRateLimit } from './ratelimit.js'
import { HttpError, readBody } from './http.js'
import { avisar } from './email/avisos.js'
import { bienvenidaHub } from './email/templates.js'
import { ESCUELAS as ESCUELAS_HUB, UNIVERSIDADES as UNIVERSIDADES_HUB } from '../../src/data/hub.js'

/** Mismas claves que src/data/hub.ts. */
const UNIVERSIDADES = new Set([
  'unam', 'ipn', 'uam', 'uacm', 'tecnm', 'uaemex', 'buap', 'uaq', 'udg', 'uanl', 'uv', 'uaeh', 'uaem', 'ugto',
  'uaslp', 'uady', 'uabc', 'itesm', 'ibero', 'itam', 'anahuac', 'up', 'lasalle', 'unitec', 'uvm', 'otra',
])
const ESCUELAS = ['builders', 'aceleradora', 'comunidad']
const SEMESTRE = /^([1-9]|1[0-2]|posgrado|egreso)$/
const ESTADOS = ['revision', 'abierta', 'en_marcha', 'hecha', 'oculta']
const VISIBLES = ['abierta', 'en_marcha', 'hecha']
/** Freno contra el spam: propuestas en revisión por persona. */
const MAX_EN_REVISION = 3

const CAMPOS = 'nombre, universidad, otra, plantel, carrera, semestre, escuelas, meta, creado_en'

const texto = (v: unknown, max: number) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, max)

function obligatorio(v: unknown, min: number, max: number, que: string): string {
  const t = texto(v, max)
  if (t.length < min) throw new HttpError(400, `Falta ${que}`)
  return t
}

/** La tabla aún no existe (falta correr supabase/hub.sql) u otro fallo de la base. */
function fallo(donde: string, error: any): never {
  console.error(`hub ${donde}:`, error)
  const sinTabla = error?.code === '42P01' || error?.code === 'PGRST205'
  throw new HttpError(sinTabla ? 503 : 500, sinTabla ? 'El Hub abre muy pronto. Vuelve a intentarlo en un rato.' : 'No pudimos leer el Hub')
}

function idDe(v: unknown): number {
  const id = Number(v)
  if (!Number.isSafeInteger(id) || id <= 0) throw new HttpError(400, 'Propuesta inválida')
  return id
}

async function exigirMiembro(privyId: string) {
  const { data, error } = await getSupabaseAdmin().from('hub_miembros').select('privy_id').eq('privy_id', privyId).maybeSingle()
  if (error) fallo('miembro', error)
  if (!data) throw new HttpError(403, 'Primero únete al Hub desde tu perfil')
}

/** PostgREST corta en 1,000 filas: se lee por páginas para que los conteos no se queden cortos. */
async function todas<T>(donde: string, pagina: (desde: number, hasta: number) => PromiseLike<{ data: any; error: any }>): Promise<T[]> {
  const filas: T[] = []
  for (let desde = 0; ; desde += 1000) {
    const { data, error } = await pagina(desde, desde + 999)
    if (error) fallo(donde, error)
    filas.push(...((data ?? []) as T[]))
    if ((data ?? []).length < 1000) return filas
  }
}

async function votosPor(ids: number[]): Promise<Map<number, number>> {
  const cuenta = new Map<number, number>()
  if (!ids.length) return cuenta
  const filas = await todas<{ propuesta_id: number }>('votos', (a, b) =>
    getSupabaseAdmin().from('hub_votos').select('propuesta_id, privy_id').in('propuesta_id', ids)
      .order('propuesta_id').order('privy_id').range(a, b)
  )
  for (const f of filas) cuenta.set(f.propuesta_id, (cuenta.get(f.propuesta_id) ?? 0) + 1)
  return cuenta
}

async function propuestas(estados: string[]) {
  const { data, error } = await getSupabaseAdmin()
    .from('hub_propuestas')
    // Con el nombre de la llave: hub_votos también une las dos tablas y sin él es ambiguo.
    .select('id, titulo, detalle, escuela, estado, creado_en, hub_miembros!hub_propuestas_privy_id_fkey(universidad)')
    .in('estado', estados)
    .order('creado_en', { ascending: false })
    .limit(100)
  if (error) fallo('propuestas', error)
  const votos = await votosPor((data ?? []).map((p: any) => p.id))
  return (data ?? [])
    .map(({ hub_miembros: m, ...p }: any) => ({ ...p, universidad: m?.universidad ?? null, votos: votos.get(p.id) ?? 0 }))
    .sort((a, b) => b.votos - a.votos)
}

async function estado(req: any, res: any) {
  await enforceRateLimit(req, { name: 'hub:estado', limit: 60, windowSeconds: 60 })
  const [miembros, lista] = await Promise.all([
    todas<{ universidad: string }>('miembros', (a, b) =>
      getSupabaseAdmin().from('hub_miembros').select('universidad').order('privy_id').range(a, b)
    ),
    propuestas(VISIBLES),
  ])
  const cuenta = new Map<string, number>()
  for (const m of miembros) cuenta.set(m.universidad, (cuenta.get(m.universidad) ?? 0) + 1)
  res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=120')
  res.status(200).json({
    total: miembros.length,
    capitulos: [...cuenta].map(([universidad, n]) => ({ universidad, miembros: n })).sort((a, b) => b.miembros - a.miembros),
    propuestas: lista,
  })
}

async function yo(req: any, res: any) {
  await enforceRateLimit(req, { name: 'hub:yo', limit: 60, windowSeconds: 60 })
  const { privyId } = await authenticate(req)
  const db = getSupabaseAdmin()
  const [m, p, v] = await Promise.all([
    db.from('hub_miembros').select(CAMPOS).eq('privy_id', privyId).maybeSingle(),
    db.from('hub_propuestas').select('id, titulo, estado').eq('privy_id', privyId).neq('estado', 'oculta').order('creado_en', { ascending: false }),
    db.from('hub_votos').select('propuesta_id').eq('privy_id', privyId),
  ])
  for (const r of [m, p, v]) if (r.error) fallo('yo', r.error)
  res.status(200).json({ miembro: m.data ?? null, propuestas: p.data ?? [], votos: (v.data ?? []).map((x: any) => x.propuesta_id) })
}

async function guardar(req: any, res: any) {
  await enforceRateLimit(req, { name: 'hub:guardar', limit: 15, windowSeconds: 600 })
  const { privyId } = await authenticate(req)
  const b = readBody(req)
  const universidad = String(b.universidad ?? '')
  if (!UNIVERSIDADES.has(universidad)) throw new HttpError(400, 'Elige tu universidad')
  const semestre = String(b.semestre ?? '')
  if (!SEMESTRE.test(semestre)) throw new HttpError(400, 'Elige tu semestre')
  const escuelas = ESCUELAS.filter((e) => Array.isArray(b.escuelas) && b.escuelas.includes(e))
  if (!escuelas.length) throw new HttpError(400, 'Elige al menos una escuela del Hub')

  const { data: antes, error: e0 } = await getSupabaseAdmin().from('hub_miembros').select('privy_id').eq('privy_id', privyId).maybeSingle()
  if (e0) fallo('guardar', e0)
  const { data, error } = await getSupabaseAdmin()
    .from('hub_miembros')
    .upsert(
      {
        privy_id: privyId,
        nombre: obligatorio(b.nombre, 2, 60, 'tu nombre'),
        universidad,
        otra: universidad === 'otra' ? obligatorio(b.otra, 2, 80, 'el nombre de tu universidad') : null,
        plantel: obligatorio(b.plantel, 2, 80, 'tu facultad o plantel'),
        carrera: obligatorio(b.carrera, 2, 80, 'tu carrera'),
        semestre,
        escuelas,
        meta: texto(b.meta, 240) || null,
        actualizado_en: new Date().toISOString(),
      },
      { onConflict: 'privy_id' }
    )
    .select(CAMPOS)
    .single()
  if (error) fallo('guardar', error)
  if (!antes) {
    const uni = UNIVERSIDADES_HUB.find((u) => u.id === universidad)
    await avisar(privyId, {
      tipo: 'hub-bienvenida',
      remitente: 'hub',
      plantilla: bienvenidaHub({
        nombre: data.nombre,
        universidad: data.otra || uni?.corto || universidad,
        escuelas: ESCUELAS_HUB.filter((e) => escuelas.includes(e.id)).map((e) => e.nombre),
      }),
      idempotencyKey: `hub:${privyId}`,
    })
  }
  res.status(200).json({ miembro: data })
}

async function salir(req: any, res: any) {
  await enforceRateLimit(req, { name: 'hub:salir', limit: 5, windowSeconds: 600 })
  const { privyId } = await authenticate(req)
  // Propuestas y votos se van con la ficha (on delete cascade).
  const { error } = await getSupabaseAdmin().from('hub_miembros').delete().eq('privy_id', privyId)
  if (error) fallo('salir', error)
  res.status(200).json({ ok: true })
}

async function proponer(req: any, res: any) {
  await enforceRateLimit(req, { name: 'hub:proponer', limit: 6, windowSeconds: 3600 })
  const { privyId } = await authenticate(req)
  await exigirMiembro(privyId)
  const b = readBody(req)
  const titulo = obligatorio(b.titulo, 6, 90, 'un título un poco más largo')
  const detalle = obligatorio(b.detalle, 20, 500, 'explicar un poco más tu idea')
  const escuela = String(b.escuela ?? '')
  if (!ESCUELAS.includes(escuela)) throw new HttpError(400, 'Elige una escuela')

  const db = getSupabaseAdmin()
  const { count, error: e1 } = await db.from('hub_propuestas').select('id', { count: 'exact', head: true })
    .eq('privy_id', privyId).eq('estado', 'revision')
  if (e1) fallo('proponer', e1)
  if ((count ?? 0) >= MAX_EN_REVISION) throw new HttpError(429, 'Ya tienes tres ideas en revisión. Espera a que salgan para mandar otra.')

  const { data, error } = await db.from('hub_propuestas').insert({ privy_id: privyId, titulo, detalle, escuela }).select('id, titulo, estado').single()
  if (error) fallo('proponer', error)
  res.status(200).json({ propuesta: data })
}

async function votar(req: any, res: any) {
  await enforceRateLimit(req, { name: 'hub:votar', limit: 60, windowSeconds: 600 })
  const { privyId } = await authenticate(req)
  await exigirMiembro(privyId)
  const b = readBody(req)
  const id = idDe(b.id)
  const db = getSupabaseAdmin()
  const { data: p, error: e1 } = await db.from('hub_propuestas').select('estado').eq('id', id).maybeSingle()
  if (e1) fallo('votar', e1)
  if (p?.estado !== 'abierta') throw new HttpError(409, 'Esa propuesta ya no recibe votos')

  const { error } = b.voto === false
    ? await db.from('hub_votos').delete().eq('propuesta_id', id).eq('privy_id', privyId)
    : await db.from('hub_votos').upsert({ propuesta_id: id, privy_id: privyId }, { onConflict: 'propuesta_id,privy_id' })
  if (error) fallo('votar', error)
  res.status(200).json({ votos: (await votosPor([id])).get(id) ?? 0 })
}

async function admin(req: any, res: any) {
  await requireAdmin(req)
  res.status(200).json({ propuestas: await propuestas(ESTADOS) })
}

async function moderar(req: any, res: any) {
  await requireAdmin(req)
  const b = readBody(req)
  const nuevo = String(b.estado ?? '')
  if (!ESTADOS.includes(nuevo)) throw new HttpError(400, 'Estado desconocido')
  const { data, error } = await getSupabaseAdmin().from('hub_propuestas').update({ estado: nuevo }).eq('id', idDe(b.id)).select('id')
  if (error) fallo('moderar', error)
  if (!data?.length) throw new HttpError(404, 'Esa propuesta no existe')
  res.status(200).json({ ok: true })
}

const ACCIONES: Record<string, { metodo: 'GET' | 'POST'; fn: (req: any, res: any) => Promise<void> }> = {
  'hub-estado': { metodo: 'GET', fn: estado },
  'hub-yo': { metodo: 'GET', fn: yo },
  'hub-guardar': { metodo: 'POST', fn: guardar },
  'hub-salir': { metodo: 'POST', fn: salir },
  'hub-proponer': { metodo: 'POST', fn: proponer },
  'hub-votar': { metodo: 'POST', fn: votar },
  'hub-admin': { metodo: 'GET', fn: admin },
  'hub-moderar': { metodo: 'POST', fn: moderar },
}

/** Devuelve `false` si la acción no es del Hub, para que siga el despachador. */
export async function manejarHub(req: any, res: any, action: string): Promise<boolean> {
  const a = ACCIONES[action]
  if (!a || a.metodo !== req.method) return false
  await a.fn(req, res)
  return true
}
