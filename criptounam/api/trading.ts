/**
 * /api/trading — Torneo de Trading CriptoUNAM × Bitget (trading.criptounam.xyz).
 *
 *  GET  ?action=tickers    precios de futuros USDT-M para la cinta de la landing  [público, caché 15 s]
 *  GET  ?action=stats      inscritos por track                                    [público, caché 60 s]
 *  POST ?action=registro   { nombre, email, uid, track, usuario?, universidad? }  [público, rate limit]
 *  *    ?action=rifa-*     la rifa (ver _lib/rifa.ts). /api/rifa llega aquí por un rewrite
 *                          de vercel.json: así la rifa no gasta una de las 12 funciones.
 *  *    ?action=hub-*      el Hub universitario (ver _lib/hub.ts), por /api/hub, igual que la rifa.
 *
 * El registro verifica con la API de afiliados de Bitget que el UID esté bajo
 * el link de CriptoUNAM (POST /api/v2/broker/customer-list con `uid`). Sin las
 * llaves de afiliado configuradas, el registro se guarda como `pendiente` y se
 * verifica después: nunca bloqueamos una inscripción porque falte config.
 *
 * Una sola función con `action`, como /api/email: el plan Hobby admite 12.
 *
 * Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY, RESEND_FROM_EMAIL,
 *      PRIVY_APP_ID, PRIVY_APP_SECRET, ADMIN_EMAILS (rifa)
 *      BITGET_AFFILIATE_API_KEY, BITGET_AFFILIATE_SECRET, BITGET_AFFILIATE_PASSPHRASE (opcionales)
 */
import { createHash, createHmac } from 'node:crypto'
import { getSupabaseAdmin } from './_lib/supabase.js'
import { enforceRateLimit } from './_lib/ratelimit.js'
import { HttpError, setCors, sendError, readBody } from './_lib/http.js'
import { manejarRifa } from './_lib/rifa.js'
import { manejarHub } from './_lib/hub.js'
import { sendEmail } from './_lib/email/client.js'
import { inscripcionTorneo } from './_lib/email/templates.js'

const TABLA = 'torneo_trading_participantes'
const BITGET = 'https://api.bitget.com'
const SIMBOLOS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'BGBUSDT', 'XRPUSDT', 'DOGEUSDT', 'BNBUSDT', 'ADAUSDT']
const TRACKS = new Set(['api', 'manual'])

type Referido = 'verificado' | 'no_referido' | 'pendiente'

function texto(v: unknown, max: number): string {
  return String(v ?? '').trim().replace(/\s+/g, ' ').slice(0, max)
}

/** ¿El UID está registrado bajo el link de afiliado de CriptoUNAM? */
async function verificarReferido(uid: string): Promise<Referido> {
  const key = process.env.BITGET_AFFILIATE_API_KEY
  const secret = process.env.BITGET_AFFILIATE_SECRET
  const pass = process.env.BITGET_AFFILIATE_PASSPHRASE
  if (!key || !secret || !pass) return 'pendiente'

  const path = '/api/v2/broker/customer-list'
  const body = JSON.stringify({ uid, pageNo: '1', pageSize: '10' })
  const ts = Date.now().toString()
  const sign = createHmac('sha256', secret).update(ts + 'POST' + path + body).digest('base64')
  try {
    const r = await fetch(BITGET + path, {
      method: 'POST',
      headers: {
        'ACCESS-KEY': key,
        'ACCESS-SIGN': sign,
        'ACCESS-TIMESTAMP': ts,
        'ACCESS-PASSPHRASE': pass,
        'Content-Type': 'application/json',
        locale: 'es-ES',
      },
      body,
      signal: AbortSignal.timeout(6000),
    })
    const j: any = await r.json()
    if (j?.code !== '00000') {
      console.error('Bitget customer-list:', j?.code, j?.msg)
      return 'pendiente'
    }
    const lista: any[] = Array.isArray(j.data) ? j.data : j.data?.list ?? []
    return lista.some((c) => String(c?.uid) === uid) ? 'verificado' : 'no_referido'
  } catch (e) {
    console.error('Bitget customer-list falló:', e)
    return 'pendiente'
  }
}

async function tickers(res: any) {
  const r = await fetch(`${BITGET}/api/v2/mix/market/tickers?productType=USDT-FUTURES`, {
    signal: AbortSignal.timeout(5000),
  })
  const j: any = await r.json()
  if (j?.code !== '00000') throw new HttpError(502, 'Bitget no respondió')
  const porSimbolo = new Map<string, any>((j.data ?? []).map((t: any) => [t.symbol, t]))
  const data = SIMBOLOS.filter((s) => porSimbolo.has(s)).map((s) => {
    const t = porSimbolo.get(s)
    return { s: s.replace('USDT', ''), p: Number(t.lastPr), c: Number(t.change24h) * 100 }
  })
  res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=60')
  return res.status(200).json({ data })
}

async function stats(res: any) {
  const supabase = getSupabaseAdmin()
  const contar = async (track: string) => {
    const { count } = await supabase.from(TABLA).select('id', { count: 'exact', head: true }).eq('track', track)
    return count ?? 0
  }
  const [api, manual] = await Promise.all([contar('api'), contar('manual')])
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300')
  return res.status(200).json({ api, manual })
}

async function registro(req: any, res: any) {
  await enforceRateLimit(req, { name: 'trading:registro:ip', limit: 5, windowSeconds: 600 })
  const b = readBody(req)

  const nombre = texto(b.nombre, 80)
  const email = texto(b.email, 160).toLowerCase()
  const uid = texto(b.uid, 20).replace(/\D/g, '')
  const track = texto(b.track, 10)
  const usuario = texto(b.usuario, 60) || null
  const universidad = texto(b.universidad, 120) || null

  if (nombre.length < 2) throw new HttpError(400, 'Escribe tu nombre.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new HttpError(400, 'Revisa tu correo.')
  if (!/^\d{6,12}$/.test(uid)) throw new HttpError(400, 'El UID de Bitget son solo números (lo ves en tu perfil).')
  if (!TRACKS.has(track)) throw new HttpError(400, 'Elige un track.')
  if (b.acepta !== true) throw new HttpError(400, 'Debes aceptar las reglas del torneo.')

  await enforceRateLimit(req, { name: 'trading:registro:uid', limit: 3, windowSeconds: 3600, subject: uid })

  const referido = await verificarReferido(uid)
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from(TABLA).upsert(
    {
      bitget_uid: uid,
      nombre,
      email,
      track,
      usuario,
      universidad,
      referido,
      verificado_en: referido === 'pendiente' ? null : new Date().toISOString(),
      actualizado_en: new Date().toISOString(),
    },
    { onConflict: 'bitget_uid' },
  )
  if (error) {
    console.error('torneo registro:', error)
    throw new HttpError(500, 'No pudimos guardar tu registro. Inténtalo de nuevo.')
  }

  // Confirmación por correo. El formulario es público: como en el newsletter,
  // a una misma dirección le llegan como mucho 2 al día, y el correo no repite
  // nada que haya escrito la persona (ni el nombre) para que nadie lo use
  // como mensajero. Si falla, la inscripción ya quedó guardada.
  try {
    const h = createHash('sha256').update(email).digest('hex').slice(0, 32)
    await enforceRateLimit(req, { name: 'trading:correo:to', limit: 2, windowSeconds: 86400, subject: h })
    await sendEmail({
      to: email,
      remitente: 'eventos',
      plantilla: inscripcionTorneo({ track: track as 'api' | 'manual', uid, referido }),
      idempotencyKey: `torneo:${uid}:${h}:${referido}`,
      tags: [{ name: 'tipo', value: 'torneo-inscripcion' }],
    })
  } catch (err) {
    console.error('torneo correo no enviado:', (err as Error)?.message)
  }

  return res.status(200).json({ ok: true, referido })
}

export default async function handler(req: any, res: any) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(204).end()
  try {
    const action = String(req.query?.action || '')
    if (req.method === 'GET' && action === 'tickers') return await tickers(res)
    if (req.method === 'GET' && action === 'stats') return await stats(res)
    if (req.method === 'POST' && action === 'registro') return await registro(req, res)
    if (await manejarRifa(req, res, action)) return
    if (await manejarHub(req, res, action)) return
    throw new HttpError(404, 'Acción desconocida')
  } catch (err) {
    return sendError(res, err)
  }
}
