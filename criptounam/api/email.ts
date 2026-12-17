/**
 * /api/email — suscripción al newsletter con Resend.
 *
 *  POST ?action=subscribe   { email, source }  → manda correo de confirmación  [público, rate limit]
 *  GET  ?action=confirm&token=…                → activa y manda bienvenida     [token firmado]
 *  GET  ?action=unsubscribe&token=…            → página con botón de baja      [token firmado]
 *  POST ?action=unsubscribe&token=…            → baja (formulario o one-click RFC 8058)
 *
 * Por qué doble confirmación: el formulario es público. Sin ella, cualquiera
 * podía apuntar el correo de otra persona y usarnos para mandarle spam (y
 * quemar la reputación del dominio en Resend). Ahora solo sale un correo de
 * confirmación por dirección cada 24 h, y nadie queda suscrito sin pulsarlo.
 *
 * Una sola función para todo el correo: el plan Hobby de Vercel admite 12 y
 * este proyecto ya usa el resto. Las integraciones nuevas van como `action`.
 *
 * Env: RESEND_API_KEY, RESEND_FROM_EMAIL, EMAIL_TOKEN_SECRET, APP_URL (opcional),
 *      SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */
import { createHash } from 'node:crypto'
import { getSupabaseAdmin } from './_lib/supabase.js'
import { enforceRateLimit } from './_lib/ratelimit.js'
import { HttpError, setCors, sendError, readBody } from './_lib/http.js'
import { sendEmail, normalizarEmail } from './_lib/email/client.js'
import { crearToken, verificarToken } from './_lib/email/tokens.js'
import { appUrl, bienvenida, confirmarSuscripcion, paginaSimple } from './_lib/email/templates.js'

const FUENTES = new Set(['home', 'newsletter', 'footer', 'website'])
const TABLA = 'suscripciones_newsletter'

/** Hash para buckets de rate limit e idempotencia: no guardamos el correo en claro ahí. */
function huella(email: string): string {
  return createHash('sha256').update(email).digest('hex').slice(0, 32)
}

function endpoint(action: string, token: string): string {
  return `${appUrl()}/api/email?action=${action}&token=${encodeURIComponent(token)}`
}

function html(res: any, status: number, body: string) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'")
  return res.status(status).send(body)
}

async function subscribe(req: any, res: any) {
  await enforceRateLimit(req, { name: 'email:subscribe:ip', limit: 5, windowSeconds: 600 })

  const body = readBody(req)
  const email = normalizarEmail(body.email)
  const fuente = FUENTES.has(String(body.source)) ? String(body.source) : 'website'
  const h = huella(email)

  // Límite por destinatario: aunque el atacante rote IPs, a una misma persona
  // no le llegan más de 2 correos de confirmación al día.
  await enforceRateLimit(req, { name: 'email:subscribe:to', limit: 2, windowSeconds: 86400, subject: h })

  const supabase = getSupabaseAdmin()
  const { data: fila, error } = await supabase
    .from(TABLA)
    .select('activo')
    .eq('email', email)
    .maybeSingle()
  if (error) throw error

  // Misma respuesta en todos los casos: el endpoint no debe revelar quién
  // está suscrito.
  const respuesta = { ok: true, message: 'Revisa tu correo para confirmar la suscripción.' }

  if (fila?.activo) return res.status(200).json(respuesta)

  if (!fila) {
    const { error: errIns } = await supabase.from(TABLA).insert({ email, fuente, activo: false })
    // 23505 = ya existe (dos peticiones a la vez): no es un error para el usuario.
    if (errIns && errIns.code !== '23505') throw errIns
  }

  const dia = new Date().toISOString().slice(0, 10)
  await sendEmail({
    to: email,
    remitente: 'difusion',
    plantilla: confirmarSuscripcion({ confirmUrl: endpoint('confirm', crearToken(email, 'confirm')) }),
    idempotencyKey: `confirm:${h}:${dia}`,
    tags: [{ name: 'tipo', value: 'confirmacion' }],
  })

  return res.status(200).json(respuesta)
}

async function confirm(req: any, res: any) {
  await enforceRateLimit(req, { name: 'email:confirm', limit: 20, windowSeconds: 600 })
  const email = verificarToken(String(req.query?.token || ''), 'confirm')
  if (!email) {
    return html(res, 400, paginaSimple({
      titulo: 'Enlace no válido',
      mensaje: 'El enlace caducó o no es correcto. Vuelve a suscribirte desde el sitio.',
    }))
  }

  const supabase = getSupabaseAdmin()
  const { data: fila, error } = await supabase.from(TABLA).select('activo').eq('email', email).maybeSingle()
  if (error) throw error

  if (!fila?.activo) {
    const { error: errUp } = await supabase
      .from(TABLA)
      .upsert({ email, activo: true }, { onConflict: 'email' })
    if (errUp) throw errUp

    const unsubscribeUrl = endpoint('unsubscribe', crearToken(email, 'unsubscribe'))
    try {
      await sendEmail({
        to: email,
        remitente: 'difusion',
        plantilla: bienvenida({ unsubscribeUrl }),
        idempotencyKey: `welcome:${huella(email)}`,
        tags: [{ name: 'tipo', value: 'bienvenida' }],
        unsubscribeUrl,
      })
    } catch (err) {
      // La suscripción ya quedó confirmada; que falle la bienvenida no debe
      // mostrarle un error a la persona.
      console.error('bienvenida no enviada:', err)
    }
  }

  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Location', `${appUrl()}/newsletter?suscripcion=confirmada`)
  return res.status(303).end()
}

async function unsubscribe(req: any, res: any) {
  await enforceRateLimit(req, { name: 'email:unsubscribe', limit: 20, windowSeconds: 600 })
  const token = String(req.query?.token || '')
  const email = verificarToken(token, 'unsubscribe')
  if (!email) {
    return html(res, 400, paginaSimple({ titulo: 'Enlace no válido', mensaje: 'Este enlace de baja no es correcto.' }))
  }

  // GET no da de baja: los antivirus de correo abren los enlaces para
  // escanearlos y darían de baja a gente que no lo pidió. Solo muestra el botón.
  if (req.method === 'GET') {
    return html(res, 200, paginaSimple({
      titulo: 'Darte de baja',
      mensaje: 'Dejarás de recibir el newsletter de CriptoUNAM en este correo.',
      formAction: `/api/email?action=unsubscribe&token=${encodeURIComponent(token)}`,
      boton: 'Darme de baja',
    }))
  }

  const { error } = await getSupabaseAdmin().from(TABLA).update({ activo: false }).eq('email', email)
  if (error) throw error

  return html(res, 200, paginaSimple({
    titulo: 'Listo',
    mensaje: 'Ya no recibirás más correos del newsletter. Puedes volver a suscribirte cuando quieras.',
  }))
}

export default async function handler(req: any, res: any) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    const action = String(req.query?.action || '')

    if (action === 'subscribe' && req.method === 'POST') return await subscribe(req, res)
    if (action === 'confirm' && req.method === 'GET') return await confirm(req, res)
    if (action === 'unsubscribe' && (req.method === 'GET' || req.method === 'POST')) {
      return await unsubscribe(req, res)
    }

    throw new HttpError(404, 'Acción desconocida')
  } catch (err) {
    return sendError(res, err)
  }
}
