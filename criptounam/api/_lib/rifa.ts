/**
 * Rifas con registro por wallet (Privy) y sorteo en el servidor.
 *
 * Se expone en /api/rifa?action=… (ver api/rifa.ts).
 *
 *  GET  rifa-estado      premios, ganadores (nombre + wallet corta) y total      [público]
 *  GET  rifa-yo          mi inscripción y si gané                               [Privy]
 *  POST rifa-registro    { uid, nombre?, wallet? }                              [Privy]
 *  GET  rifa-admin       lista completa (nombre, wallet, UID, activo)           [organizador]
 *  POST rifa-sortear     { premio } → ganador + la tómbola para la ruleta       [organizador]
 *  POST rifa-ausente     { ganadorId } → libera el lugar y saca a la persona    [organizador]
 *  POST rifa-activo      { id, activo } → meter/sacar a alguien de la tómbola   [organizador]
 *
 * El azar es `crypto.randomInt` aquí, nunca en el navegador: la ruleta del
 * proyector solo anima hacia el resultado que ya decidió el servidor.
 *
 * Tablas: supabase/rifa.sql
 */
import { randomInt } from 'node:crypto'
import { getSupabaseAdmin } from './supabase.js'
import { authenticate, assertWalletOwned, requireAdmin } from './privy.js'
import { enforceRateLimit } from './ratelimit.js'
import { HttpError, readBody } from './http.js'

/** La rifa vigente. Para la siguiente basta con cambiar el slug y los premios. */
export const RIFA = {
  slug: 'bitget-navidad-2026',
  titulo: 'Rifa navideña CriptoUNAM × Bitget',
  abierta: true,
  premios: [
    { id: 'bitget', label: '20 USD en Bitget', lugares: 4 },
    { id: 'claude', label: '1 mes de Claude', lugares: 4 },
  ],
} as const

type Premio = (typeof RIFA.premios)[number]

const premioPorId = (id: string): Premio => {
  const p = RIFA.premios.find((x) => x.id === id)
  if (!p) throw new HttpError(400, 'Premio desconocido')
  return p
}

const texto = (v: unknown, max: number) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, max)
const corta = (w: string) => `${w.slice(0, 6)}…${w.slice(-4)}`
/** Cómo se canta a alguien: su nombre, o el final de su UID si no lo dejó. */
const etiqueta = (p: { nombre: string | null; bitget_uid: string }) => p.nombre || `UID ···${p.bitget_uid.slice(-4)}`

type Participante = {
  id: number
  nombre: string | null
  wallet: string
  bitget_uid: string
  activo: boolean
  creado_en: string
}
type Ganador = { id: number; premio: string; participante_id: number; ausente: boolean; sorteado_en: string }

async function participantes(): Promise<Participante[]> {
  const { data, error } = await getSupabaseAdmin()
    .from('rifa_participantes')
    .select('id, nombre, wallet, bitget_uid, activo, creado_en')
    .eq('rifa', RIFA.slug)
    .order('creado_en', { ascending: true })
  if (error) {
    console.error('rifa participantes:', error)
    throw new HttpError(500, 'No pudimos leer la rifa')
  }
  return (data ?? []) as Participante[]
}

async function ganadores(): Promise<Ganador[]> {
  const { data, error } = await getSupabaseAdmin()
    .from('rifa_ganadores')
    .select('id, premio, participante_id, ausente, sorteado_en')
    .eq('rifa', RIFA.slug)
    .eq('ausente', false)
    .order('sorteado_en', { ascending: true })
  if (error) {
    console.error('rifa ganadores:', error)
    throw new HttpError(500, 'No pudimos leer la rifa')
  }
  return (data ?? []) as Ganador[]
}

/** Premios con sus ganadores vigentes, en el formato que pintan las dos pantallas. */
function armarPremios(gs: Ganador[], ps: Map<number, Participante>, completo: boolean) {
  return RIFA.premios.map((p) => ({
    ...p,
    ganadores: gs
      .filter((g) => g.premio === p.id)
      .map((g) => {
        const q = ps.get(g.participante_id)
        return {
          id: g.id,
          participanteId: g.participante_id,
          nombre: q ? etiqueta(q) : '—',
          wallet: q ? (completo ? q.wallet : corta(q.wallet)) : '',
          ...(completo ? { uid: q?.bitget_uid ?? null } : {}),
          sorteadoEn: g.sorteado_en,
        }
      }),
  }))
}

async function estado(res: any) {
  const [ps, gs] = await Promise.all([participantes(), ganadores()])
  const mapa = new Map(ps.map((p) => [p.id, p]))
  res.setHeader('Cache-Control', 'public, s-maxage=3, stale-while-revalidate=10')
  return res.status(200).json({
    slug: RIFA.slug,
    titulo: RIFA.titulo,
    abierta: RIFA.abierta,
    inscritos: ps.length,
    premios: armarPremios(gs, mapa, false),
  })
}

async function yo(req: any, res: any) {
  const user = await authenticate(req)
  const { data, error } = await getSupabaseAdmin()
    .from('rifa_participantes')
    .select('id, nombre, wallet, bitget_uid, activo, creado_en')
    .eq('rifa', RIFA.slug)
    .eq('privy_id', user.privyId)
    .maybeSingle()
  if (error) throw new HttpError(500, 'No pudimos leer tu inscripción')
  if (!data) return res.status(200).json({ inscrito: false })
  const gs = await ganadores()
  const gane = gs.find((g) => g.participante_id === data.id)
  return res.status(200).json({
    inscrito: true,
    nombre: data.nombre,
    etiqueta: etiqueta(data as Participante),
    wallet: data.wallet,
    uid: data.bitget_uid,
    gane: gane ? premioPorId(gane.premio).label : null,
  })
}

async function registro(req: any, res: any) {
  await enforceRateLimit(req, { name: 'rifa:registro:ip', limit: 20, windowSeconds: 600 })
  if (!RIFA.abierta) throw new HttpError(403, 'Las inscripciones de esta rifa ya cerraron')
  const user = await authenticate(req, { withProfile: true })

  const b = readBody(req)
  const uid = texto(b.uid, 20).replace(/\D/g, '')
  const nombre = texto(b.nombre, 60) || null
  if (!/^\d{6,12}$/.test(uid)) throw new HttpError(400, 'Tu UID de Bitget son de 6 a 12 números: lo ves en tu perfil de Bitget.')
  if (nombre && nombre.length < 2) throw new HttpError(400, 'Revisa tu nombre.')

  // La wallet sale de la cuenta de Privy. Si el navegador propone una, tiene
  // que estar enlazada a esa misma cuenta.
  let wallet = String(b.wallet || '').toLowerCase()
  if (wallet) assertWalletOwned(user, wallet)
  else wallet = user.wallets[0] ?? ''
  if (!/^0x[0-9a-f]{40}$/.test(wallet)) {
    throw new HttpError(400, 'Tu cuenta aún no tiene wallet. Recarga la página y vuelve a entrar.')
  }

  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from('rifa_participantes').upsert(
    { rifa: RIFA.slug, privy_id: user.privyId, wallet, nombre, bitget_uid: uid },
    { onConflict: 'rifa,privy_id' },
  )
  if (error) {
    if (error.code === '23505') {
      const campo = /bitget_uid/.test(`${error.message} ${error.details ?? ''}`) ? 'Ese UID de Bitget' : 'Esa wallet'
      throw new HttpError(409, `${campo} ya está inscrito con otra cuenta.`)
    }
    console.error('rifa registro:', error)
    throw new HttpError(500, 'No pudimos inscribirte. Inténtalo de nuevo.')
  }
  return res.status(200).json({ ok: true })
}

async function admin(req: any, res: any) {
  await requireAdmin(req)
  const [ps, gs] = await Promise.all([participantes(), ganadores()])
  const mapa = new Map(ps.map((p) => [p.id, p]))
  const ganaron = new Set(gs.map((g) => g.participante_id))
  res.setHeader('Cache-Control', 'no-store')
  return res.status(200).json({
    slug: RIFA.slug,
    titulo: RIFA.titulo,
    premios: armarPremios(gs, mapa, true),
    participantes: ps.map((p) => ({
      id: p.id,
      nombre: etiqueta(p),
      wallet: p.wallet,
      uid: p.bitget_uid,
      activo: p.activo,
      gano: ganaron.has(p.id),
    })),
  })
}

async function sortear(req: any, res: any) {
  const quien = await requireAdmin(req)
  const premio = premioPorId(texto(readBody(req).premio, 20))

  const [ps, gs] = await Promise.all([participantes(), ganadores()])
  if (gs.filter((g) => g.premio === premio.id).length >= premio.lugares) {
    throw new HttpError(409, 'Ese premio ya tiene a todos sus ganadores')
  }
  const ganaron = new Set(gs.map((g) => g.participante_id))
  const tombola = ps.filter((p) => p.activo && !ganaron.has(p.id))
  if (tombola.length === 0) throw new HttpError(409, 'No queda nadie en la tómbola')

  const indice = randomInt(tombola.length)
  const elegido = tombola[indice]

  const { data, error } = await getSupabaseAdmin()
    .from('rifa_ganadores')
    .insert({
      rifa: RIFA.slug,
      premio: premio.id,
      participante_id: elegido.id,
      sorteado_por: quien.email || quien.wallet || quien.privyId,
    })
    .select('id')
    .single()
  if (error) {
    // Dos clics a la vez pueden elegir a la misma persona: el índice único lo frena.
    if (error.code === '23505') throw new HttpError(409, 'Se sorteó dos veces a la vez. Vuelve a intentarlo.')
    console.error('rifa sortear:', error)
    throw new HttpError(500, 'No pudimos guardar el sorteo')
  }

  return res.status(200).json({
    ganadorId: data.id,
    premio: premio.id,
    indice,
    ganador: { id: elegido.id, nombre: etiqueta(elegido), wallet: elegido.wallet, uid: elegido.bitget_uid },
    // La ruleta pinta exactamente esta tómbola y se detiene en `indice`.
    tombola: tombola.map((p) => ({ id: p.id, nombre: etiqueta(p) })),
  })
}

async function ausente(req: any, res: any) {
  await requireAdmin(req)
  const id = Number(readBody(req).ganadorId)
  if (!Number.isInteger(id)) throw new HttpError(400, 'Falta el ganador')
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('rifa_ganadores')
    .update({ ausente: true })
    .eq('id', id)
    .eq('rifa', RIFA.slug)
    .select('participante_id')
    .single()
  if (error || !data) throw new HttpError(404, 'No encontramos ese ganador')
  await supabase.from('rifa_participantes').update({ activo: false }).eq('id', data.participante_id)
  return res.status(200).json({ ok: true })
}

async function activo(req: any, res: any) {
  await requireAdmin(req)
  const b = readBody(req)
  const id = Number(b.id)
  if (!Number.isInteger(id)) throw new HttpError(400, 'Falta la persona')
  const { error } = await getSupabaseAdmin()
    .from('rifa_participantes')
    .update({ activo: b.activo === true })
    .eq('id', id)
    .eq('rifa', RIFA.slug)
  if (error) throw new HttpError(500, 'No pudimos actualizarlo')
  return res.status(200).json({ ok: true })
}

const ACCIONES: Record<string, { metodo: 'GET' | 'POST'; fn: (req: any, res: any) => Promise<unknown> }> = {
  'rifa-estado': { metodo: 'GET', fn: (_req, res) => estado(res) },
  'rifa-yo': { metodo: 'GET', fn: yo },
  'rifa-registro': { metodo: 'POST', fn: registro },
  'rifa-admin': { metodo: 'GET', fn: admin },
  'rifa-sortear': { metodo: 'POST', fn: sortear },
  'rifa-ausente': { metodo: 'POST', fn: ausente },
  'rifa-activo': { metodo: 'POST', fn: activo },
}

/** Devuelve true si atendió la acción. */
export async function manejarRifa(req: any, res: any, action: string): Promise<boolean> {
  const a = ACCIONES[action]
  if (!a || a.metodo !== req.method) return false
  await a.fn(req, res)
  return true
}
