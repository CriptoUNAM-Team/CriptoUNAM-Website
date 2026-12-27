/**
 * Rifas con registro por wallet (Privy) y sorteo en el servidor.
 *
 * Se expone en /api/rifa?action=…&rifa=<slug> (rewrite a /api/trading). Sin
 * `rifa` se usa la rifa del taller, para no romper los enlaces ya impresos.
 *
 *  GET  rifa-estado      premios, ganadores (nombre + wallet corta) y total      [público]
 *  GET  rifa-yo          mi inscripción y si gané                               [Privy]
 *  POST rifa-registro    { uid, nombre?, wallet? }                              [Privy]
 *  GET  rifa-admin       lista completa (nombre, wallet, UID, activo)           [organizador]
 *  POST rifa-sortear     { premio } → ganador + la tómbola para la ruleta       [organizador]
 *  POST rifa-ausente     { ganadorId } → libera el lugar y saca a la persona    [organizador]
 *  POST rifa-activo      { id, activo } → meter/sacar a alguien de la tómbola   [organizador]
 *  POST rifa-correos     { prueba? } → correo de premio a cada ganador (Resend)  [organizador]
 *  POST rifa-agradecer   { prueba? } → gracias + activación a cada inscrito        [organizador]
 *
 * El azar es `crypto.randomInt` aquí, nunca en el navegador: la ruleta del
 * proyector solo anima hacia el resultado que ya decidió el servidor.
 *
 * Tablas: supabase/rifa.sql
 */
import { randomInt } from 'node:crypto'
import { getSupabaseAdmin } from './supabase.js'
import { authenticate, assertWalletOwned, requireAdmin, correoDePrivy } from './privy.js'
import { sendEmail } from './email/client.js'
import { agradecimientoTaller, premioRifa } from './email/templates.js'
import { enforceRateLimit } from './ratelimit.js'
import { HttpError, readBody } from './http.js'

/**
 * Rifas configuradas. Para una nueva: agrega una entrada aquí (y sus textos en
 * src/data/rifas.ts). Las tablas ya separan participantes y ganadores por slug.
 *
 * `usdt` + `correo: 'usdt'` → el premio se paga por UID de Bitget y el panel
 * puede mandar el correo de premio. Sin `correo`, se avisa a mano.
 */
type ConfigPremio = { id: string; label: string; lugares: number; usdt?: number; correo?: 'claude' | 'bitget' }
type ConfigRifa = {
  slug: string
  titulo: string
  abierta: boolean
  /** ISO: después de esta hora ya no se aceptan inscripciones. */
  cierra?: string
  /** Para el correo de premio: de qué evento salió y cuándo llega el depósito. */
  evento: string
  entrega: string
  premios: readonly ConfigPremio[]
}

export const RIFAS: Record<string, ConfigRifa> = {
  'bitget-navidad-2026': {
    slug: 'bitget-navidad-2026',
    titulo: 'Rifa navideña CriptoUNAM × Bitget',
    abierta: true,
    evento: 'taller CriptoUNAM × Bitget del 15 de diciembre',
    entrega: 'antes del 23 de diciembre',
    premios: [
      { id: 'bitget', label: '20 USD en Bitget', lugares: 4, usdt: 20, correo: 'bitget' },
      { id: 'claude', label: '1 mes de Claude', lugares: 4, usdt: 20, correo: 'claude' },
    ],
  },
  'bitget-activacion-navidad-2026': {
    slug: 'bitget-activacion-navidad-2026',
    titulo: 'Activación navideña CriptoUNAM × Bitget',
    abierta: true,
    // Se amplió del 21 al 31 de diciembre: jueves al terminar el día, hora del centro de México.
    cierra: '2026-12-31T23:59:59-06:00',
    evento: 'activación navideña CriptoUNAM × Bitget',
    entrega: 'en enero',
    premios: [{ id: 'merch', label: 'Kit de merch de Bitget', lugares: 3 }],
  },
}

export const RIFA_POR_DEFECTO = 'bitget-navidad-2026'

function rifaDe(req: any): ConfigRifa {
  const slug = String(req.query?.rifa || readBody(req).rifa || RIFA_POR_DEFECTO)
  const r = RIFAS[slug]
  if (!r) throw new HttpError(404, 'Esa rifa no existe')
  return r
}

const abiertaAhora = (r: ConfigRifa) => r.abierta && (!r.cierra || Date.now() <= Date.parse(r.cierra))

const premioPorId = (r: ConfigRifa, id: string): ConfigPremio => {
  const p = r.premios.find((x) => x.id === id)
  if (!p) throw new HttpError(400, 'Premio desconocido')
  return p
}

const texto = (v: unknown, max: number) => String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, max)
const corta = (w: string) => `${w.slice(0, 6)}…${w.slice(-4)}`
/** Cómo se canta a alguien: su nombre, o el final de su UID si no lo dejó. */
const etiqueta = (p: { nombre: string | null; bitget_uid: string }) => p.nombre || `UID ···${p.bitget_uid.slice(-4)}`

type Participante = {
  id: number
  /** Solo para buscar el correo en Privy: nunca sale en una respuesta. */
  privy_id: string
  nombre: string | null
  wallet: string
  bitget_uid: string
  activo: boolean
  creado_en: string
}
type Ganador = { id: number; premio: string; participante_id: number; ausente: boolean; sorteado_en: string }

async function participantes(r: ConfigRifa): Promise<Participante[]> {
  const { data, error } = await getSupabaseAdmin()
    .from('rifa_participantes')
    .select('id, privy_id, nombre, wallet, bitget_uid, activo, creado_en')
    .eq('rifa', r.slug)
    .order('creado_en', { ascending: true })
  if (error) {
    console.error('rifa participantes:', error)
    throw new HttpError(500, 'No pudimos leer la rifa')
  }
  return (data ?? []) as Participante[]
}

async function ganadores(r: ConfigRifa): Promise<Ganador[]> {
  const { data, error } = await getSupabaseAdmin()
    .from('rifa_ganadores')
    .select('id, premio, participante_id, ausente, sorteado_en')
    .eq('rifa', r.slug)
    .eq('ausente', false)
    .order('sorteado_en', { ascending: true })
  if (error) {
    console.error('rifa ganadores:', error)
    throw new HttpError(500, 'No pudimos leer la rifa')
  }
  return (data ?? []) as Ganador[]
}

/** Premios con sus ganadores vigentes, en el formato que pintan las dos pantallas. */
function armarPremios(r: ConfigRifa, gs: Ganador[], ps: Map<number, Participante>, completo: boolean) {
  return r.premios.map(({ correo: _correo, ...p }) => ({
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

async function estado(req: any, res: any) {
  const r = rifaDe(req)
  const [ps, gs] = await Promise.all([participantes(r), ganadores(r)])
  const mapa = new Map(ps.map((p) => [p.id, p]))
  res.setHeader('Cache-Control', 'public, s-maxage=3, stale-while-revalidate=10')
  return res.status(200).json({
    slug: r.slug,
    titulo: r.titulo,
    abierta: abiertaAhora(r),
    cierra: r.cierra ?? null,
    inscritos: ps.length,
    premios: armarPremios(r, gs, mapa, false),
  })
}

async function yo(req: any, res: any) {
  const r = rifaDe(req)
  const user = await authenticate(req)
  const { data, error } = await getSupabaseAdmin()
    .from('rifa_participantes')
    .select('id, nombre, wallet, bitget_uid, activo, creado_en')
    .eq('rifa', r.slug)
    .eq('privy_id', user.privyId)
    .maybeSingle()
  if (error) throw new HttpError(500, 'No pudimos leer tu inscripción')
  if (!data) return res.status(200).json({ inscrito: false })
  const gs = await ganadores(r)
  const gane = gs.find((g) => g.participante_id === data.id)
  return res.status(200).json({
    inscrito: true,
    nombre: data.nombre,
    etiqueta: etiqueta(data as Participante),
    wallet: data.wallet,
    uid: data.bitget_uid,
    gane: gane ? premioPorId(r, gane.premio).label : null,
  })
}

async function registro(req: any, res: any) {
  await enforceRateLimit(req, { name: 'rifa:registro:ip', limit: 20, windowSeconds: 600 })
  const r = rifaDe(req)
  if (!abiertaAhora(r)) throw new HttpError(403, 'Las inscripciones de esta rifa ya cerraron')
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
    { rifa: r.slug, privy_id: user.privyId, wallet, nombre, bitget_uid: uid },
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
  const r = rifaDe(req)
  await requireAdmin(req)
  const [ps, gs] = await Promise.all([participantes(r), ganadores(r)])
  const mapa = new Map(ps.map((p) => [p.id, p]))
  const ganaron = new Set(gs.map((g) => g.participante_id))
  res.setHeader('Cache-Control', 'no-store')
  return res.status(200).json({
    slug: r.slug,
    titulo: r.titulo,
    premios: armarPremios(r, gs, mapa, true),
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
  const r = rifaDe(req)
  const quien = await requireAdmin(req)
  const premio = premioPorId(r, texto(readBody(req).premio, 20))

  const [ps, gs] = await Promise.all([participantes(r), ganadores(r)])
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
      rifa: r.slug,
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
  const r = rifaDe(req)
  await requireAdmin(req)
  const id = Number(readBody(req).ganadorId)
  if (!Number.isInteger(id)) throw new HttpError(400, 'Falta el ganador')
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from('rifa_ganadores')
    .update({ ausente: true })
    .eq('id', id)
    .eq('rifa', r.slug)
    .select('participante_id')
    .single()
  if (error || !data) throw new HttpError(404, 'No encontramos ese ganador')
  await supabase.from('rifa_participantes').update({ activo: false }).eq('id', data.participante_id)
  return res.status(200).json({ ok: true })
}

async function activo(req: any, res: any) {
  const r = rifaDe(req)
  await requireAdmin(req)
  const b = readBody(req)
  const id = Number(b.id)
  if (!Number.isInteger(id)) throw new HttpError(400, 'Falta la persona')
  const { error } = await getSupabaseAdmin()
    .from('rifa_participantes')
    .update({ activo: b.activo === true })
    .eq('id', id)
    .eq('rifa', r.slug)
  if (error) throw new HttpError(500, 'No pudimos actualizarlo')
  return res.status(200).json({ ok: true })
}

/** j•••@gmail.com: el panel confirma a quién salió sin exhibir el correo completo. */
const tapar = (e: string) => e.replace(/^(.).*(@.*)$/, '$1•••$2')
const pausa = (ms: number) => new Promise((r) => setTimeout(r, ms))

/**
 * Avisa por correo a cada ganador vigente. El correo sale de su cuenta de
 * Privy (quien entró solo con wallet no tiene, y el panel lo marca para
 * contactarlo a mano). La llave de idempotencia evita duplicados si alguien
 * pulsa dos veces; Resend la recuerda 24 h.
 *
 * Con { prueba: true } manda un correo de cada premio al organizador que lo
 * pide, con los datos del primer ganador, para revisar cómo se ven.
 */
async function correos(req: any, res: any) {
  const r = rifaDe(req)
  const quien = await requireAdmin(req)
  const prueba = readBody(req).prueba === true
  const conCorreo = r.premios.filter((p) => p.correo && p.usdt)
  if (conCorreo.length === 0) {
    throw new HttpError(400, 'Esta rifa no tiene correo de premio: avisa a los ganadores a mano.')
  }
  const [ps, gs] = await Promise.all([participantes(r), ganadores(r)])
  const mapa = new Map(ps.map((p) => [p.id, p]))

  const plantilla = (premioId: string, p?: Participante) => {
    const premio = premioPorId(r, premioId)
    if (!premio.correo || !premio.usdt) return null
    return premioRifa({
      tipo: premio.correo,
      nombre: p?.nombre ?? null,
      uid: p?.bitget_uid ?? '00000000',
      monto: premio.usdt,
      plazo: r.entrega,
      evento: r.evento,
    })
  }

  if (prueba) {
    if (!quien.email) throw new HttpError(400, 'Tu cuenta de organizador no tiene correo en Privy')
    for (const premio of conCorreo) {
      const primero = gs.find((g) => g.premio === premio.id)
      const p = primero ? mapa.get(primero.participante_id) : undefined
      const t = plantilla(premio.id, p)
      if (!t) continue
      await sendEmail({
        to: quien.email,
        remitente: 'premios',
        plantilla: { ...t, subject: `[Prueba] ${t.subject}` },
        tags: [{ name: 'tipo', value: 'rifa-prueba' }],
      })
      await pausa(600)
    }
    return res.status(200).json({ prueba: true, a: tapar(quien.email), enviados: conCorreo.length })
  }

  const resultados: { ganadorId: number; nombre: string; premio: string; estado: 'enviado' | 'sin-correo' | 'error'; a?: string }[] = []
  for (const g of gs) {
    const p = mapa.get(g.participante_id)
    if (!p) continue
    const base = { ganadorId: g.id, nombre: etiqueta(p), premio: g.premio }
    const t = plantilla(g.premio, p)
    if (!t) {
      resultados.push({ ...base, estado: 'sin-correo' })
      continue
    }
    let email: string | null = null
    try {
      email = await correoDePrivy(p.privy_id)
    } catch (err) {
      console.error('rifa correos privy:', err)
    }
    if (!email) {
      resultados.push({ ...base, estado: 'sin-correo' })
      continue
    }
    try {
      await sendEmail({
        to: email,
        remitente: 'premios',
        plantilla: t,
        idempotencyKey: `rifa:${r.slug}:${g.id}`,
        tags: [
          { name: 'tipo', value: 'rifa-premio' },
          { name: 'premio', value: g.premio },
        ],
      })
      resultados.push({ ...base, estado: 'enviado', a: tapar(email) })
    } catch {
      resultados.push({ ...base, estado: 'error', a: tapar(email) })
    }
    // El plan gratuito de Resend admite 2 envíos por segundo.
    await pausa(600)
  }
  return res.status(200).json({ prueba: false, resultados })
}

/**
 * Gracias por venir al taller + la activación navideña, a cada inscrito en la
 * rifa (activos o no: todos estuvieron ahí). Mismo patrón que `correos`: el
 * correo sale de Privy, quien solo tiene wallet queda marcado y la llave de
 * idempotencia evita duplicados.
 */
async function agradecer(req: any, res: any) {
  const r = rifaDe(req)
  const quien = await requireAdmin(req)
  const prueba = readBody(req).prueba === true

  if (prueba) {
    if (!quien.email) throw new HttpError(400, 'Tu cuenta de organizador no tiene correo en Privy')
    const t = agradecimientoTaller({ nombre: null })
    await sendEmail({
      to: quien.email,
      remitente: 'eventos',
      plantilla: { ...t, subject: `[Prueba] ${t.subject}` },
      tags: [{ name: 'tipo', value: 'agradecimiento-prueba' }],
    })
    return res.status(200).json({ prueba: true, a: tapar(quien.email), enviados: 1 })
  }

  const ps = await participantes(r)
  const resultados: { ganadorId: number; nombre: string; premio: string; estado: 'enviado' | 'sin-correo' | 'error'; a?: string }[] = []
  for (const p of ps) {
    const base = { ganadorId: p.id, nombre: etiqueta(p), premio: 'gracias' }
    let email: string | null = null
    try {
      email = await correoDePrivy(p.privy_id)
    } catch (err) {
      console.error('rifa agradecer privy:', err)
    }
    if (!email) {
      resultados.push({ ...base, estado: 'sin-correo' })
      continue
    }
    try {
      await sendEmail({
        to: email,
        remitente: 'eventos',
        plantilla: agradecimientoTaller({ nombre: p.nombre }),
        idempotencyKey: `gracias:${r.slug}:${p.id}`,
        tags: [{ name: 'tipo', value: 'agradecimiento-taller' }],
      })
      resultados.push({ ...base, estado: 'enviado', a: tapar(email) })
    } catch {
      resultados.push({ ...base, estado: 'error', a: tapar(email) })
    }
    await pausa(600)
  }
  return res.status(200).json({ prueba: false, resultados })
}

const ACCIONES: Record<string, { metodo: 'GET' | 'POST'; fn: (req: any, res: any) => Promise<unknown> }> = {
  'rifa-estado': { metodo: 'GET', fn: estado },
  'rifa-yo': { metodo: 'GET', fn: yo },
  'rifa-registro': { metodo: 'POST', fn: registro },
  'rifa-admin': { metodo: 'GET', fn: admin },
  'rifa-sortear': { metodo: 'POST', fn: sortear },
  'rifa-ausente': { metodo: 'POST', fn: ausente },
  'rifa-activo': { metodo: 'POST', fn: activo },
  'rifa-correos': { metodo: 'POST', fn: correos },
  'rifa-agradecer': { metodo: 'POST', fn: agradecer },
}

/** Devuelve true si atendió la acción. */
export async function manejarRifa(req: any, res: any, action: string): Promise<boolean> {
  const a = ACCIONES[action]
  if (!a || a.metodo !== req.method) return false
  await a.fn(req, res)
  return true
}
