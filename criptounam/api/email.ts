/**
 * /api/email — suscripción al newsletter con Resend.
 *
 *  POST ?action=subscribe   { email, source }  → manda correo de confirmación  [público, rate limit]
 *  GET  ?action=confirm&token=…                → activa y manda bienvenida     [token firmado]
 *  GET  ?action=unsubscribe&token=…            → página con botón de baja      [token firmado]
 *  POST ?action=unsubscribe&token=…            → baja (formulario o one-click RFC 8058)
 *  POST ?action=cuenta                         → bienvenida al crear cuenta     [Privy, 1 vez]
 *  POST ?action=semanal { edicion, modo }      → newsletter semanal             [organizador]
 *       modo 'vista' devuelve el HTML, 'prueba' lo manda al organizador,
 *       'todos' lo manda a cada suscriptor activo en lotes de 100.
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
import { sendEmail, sendBatch, normalizarEmail } from './_lib/email/client.js'
import { authenticate, cuentaDePrivy, correoDePrivy, requireAdmin } from './_lib/privy.js'
import { crearToken, verificarToken } from './_lib/email/tokens.js'
import {
  appUrl,
  bienvenida,
  bienvenidaCuenta,
  confirmarSuscripcion,
  newsletterSemanal,
  paginaSimple,
  type EdicionSemanal,
} from './_lib/email/templates.js'

const FUENTES = new Set(['home', 'newsletter', 'footer', 'website', 'goya-2027', 'eventos'])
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

/**
 * Bienvenida de cuenta. El navegador la pide en cada inicio de sesión, pero
 * solo sale si la cuenta de Privy se creó hace menos de 2 horas, y la llave de
 * idempotencia evita duplicados: así llega una vez, al crear la cuenta.
 */
const VENTANA_CUENTA_MS = 2 * 60 * 60 * 1000

async function cuenta(req: any, res: any) {
  const user = await authenticate(req)
  await enforceRateLimit(req, { name: 'email:cuenta', limit: 5, windowSeconds: 3600, subject: user.privyId })

  const { email: crudo, creada } = await cuentaDePrivy(user.privyId)
  if (!crudo || !creada || Date.now() - creada.getTime() > VENTANA_CUENTA_MS) {
    return res.status(200).json({ enviado: false })
  }
  const email = normalizarEmail(crudo)

  const { data: fila } = await getSupabaseAdmin().from(TABLA).select('activo').eq('email', email).maybeSingle()
  const suscribirUrl = fila?.activo ? undefined : endpoint('confirm', crearToken(email, 'confirm'))

  await sendEmail({
    to: email,
    remitente: 'difusion',
    plantilla: bienvenidaCuenta({ suscribirUrl }),
    idempotencyKey: `cuenta:${user.privyId}`,
    tags: [{ name: 'tipo', value: 'bienvenida-cuenta' }],
  })
  return res.status(200).json({ enviado: true })
}

/** Valida la edición que manda el panel: todo texto, URLs https y tamaños acotados. */
function validarEdicion(v: any): EdicionSemanal {
  const txt = (x: unknown, campo: string, max: number, opcional = false): string => {
    const t = String(x ?? '').trim()
    if (!t && !opcional) throw new HttpError(400, `Falta ${campo}`)
    if (t.length > max) throw new HttpError(400, `${campo} es demasiado largo (máx. ${max})`)
    return t
  }
  const url = (x: unknown, campo: string): string => {
    const t = txt(x, campo, 500)
    if (!/^https:\/\/[^\s<>"]+$/.test(t)) throw new HttpError(400, `${campo} debe ser un enlace https`)
    return t
  }
  if (!v || typeof v !== 'object') throw new HttpError(400, 'Falta la edición')
  const numero = Number(v.numero)
  if (!Number.isInteger(numero) || numero < 1 || numero > 9999) throw new HttpError(400, 'Número de edición inválido')
  const noticias = Array.isArray(v.noticias) ? v.noticias : []
  if (noticias.length < 1 || noticias.length > 8) throw new HttpError(400, 'Pon entre 1 y 8 noticias')
  const agenda = Array.isArray(v.agenda) ? v.agenda.slice(0, 8) : []
  return {
    numero,
    fecha: txt(v.fecha, 'fecha', 60),
    titulo: txt(v.titulo, 'titulo', 120),
    intro: txt(v.intro, 'intro', 1200),
    noticias: noticias.map((n: any, i: number) => ({
      etiqueta: txt(n?.etiqueta, `noticia ${i + 1}: etiqueta`, 30),
      titulo: txt(n?.titulo, `noticia ${i + 1}: titulo`, 160),
      resumen: txt(n?.resumen, `noticia ${i + 1}: resumen`, 900),
      url: url(n?.url, `noticia ${i + 1}: url`),
      fuente: txt(n?.fuente, `noticia ${i + 1}: fuente`, 60),
    })),
    dato: v.dato
      ? { cifra: txt(v.dato.cifra, 'dato.cifra', 40), texto: txt(v.dato.texto, 'dato.texto', 400), fuente: txt(v.dato.fuente, 'dato.fuente', 80, true) || undefined }
      : undefined,
    concepto: v.concepto
      ? { termino: txt(v.concepto.termino, 'concepto.termino', 60), explicacion: txt(v.concepto.explicacion, 'concepto.explicacion', 700) }
      : undefined,
    agenda: agenda.map((a: any, i: number) => ({
      fecha: txt(a?.fecha, `agenda ${i + 1}: fecha`, 30),
      titulo: txt(a?.titulo, `agenda ${i + 1}: titulo`, 140),
      url: a?.url ? url(a.url, `agenda ${i + 1}: url`) : undefined,
    })),
    cierre: txt(v.cierre, 'cierre', 600, true) || undefined,
  }
}

async function semanal(req: any, res: any) {
  const admin = await requireAdmin(req)
  const body = readBody(req)
  const edicion = validarEdicion(body.edicion)
  const modo = String(body.modo || 'vista')

  if (modo === 'vista') {
    const p = newsletterSemanal(edicion, { unsubscribeUrl: `${appUrl()}/newsletter` })
    return res.status(200).json({ subject: p.subject, html: p.html })
  }

  if (modo === 'prueba') {
    const a = admin.email ?? (await correoDePrivy(admin.privyId))
    if (!a) throw new HttpError(400, 'Tu cuenta no tiene correo: inicia sesión con correo o Google')
    const email = normalizarEmail(a)
    const unsubscribeUrl = endpoint('unsubscribe', crearToken(email, 'unsubscribe'))
    const p = newsletterSemanal(edicion, { unsubscribeUrl })
    await sendEmail({
      to: email,
      remitente: 'difusion',
      plantilla: { ...p, subject: `[Prueba] ${p.subject}` },
      tags: [{ name: 'tipo', value: 'semanal-prueba' }],
      unsubscribeUrl,
    })
    return res.status(200).json({ modo, enviados: 1, a: email.replace(/^(.).*(@.*)$/, '$1***$2') })
  }

  if (modo !== 'todos') throw new HttpError(400, 'Modo inválido')
  // Freno contra doble clic o dos organizadores a la vez: un envío masivo por edición cada 10 min.
  await enforceRateLimit(req, { name: 'email:semanal', limit: 1, windowSeconds: 600, subject: String(edicion.numero) })

  const supabase = getSupabaseAdmin()
  let enviados = 0
  let lote = 0
  // Paginado por correo (orden estable): lotes de 100, que es el máximo de Resend.
  for (let desde = ''; ; ) {
    const { data, error } = await supabase
      .from(TABLA)
      .select('email')
      .eq('activo', true)
      .gt('email', desde)
      .order('email')
      .limit(100)
    if (error) throw error
    if (!data?.length) break
    const items = data.map(({ email }: { email: string }) => {
      const unsubscribeUrl = endpoint('unsubscribe', crearToken(email, 'unsubscribe'))
      return { to: email, unsubscribeUrl, plantilla: newsletterSemanal(edicion, { unsubscribeUrl }) }
    })
    enviados += await sendBatch(items, {
      remitente: 'difusion',
      idempotencyKey: `semanal:${edicion.numero}:${lote}:${desde ? huella(desde) : 'inicio'}`,
      tags: [{ name: 'tipo', value: 'semanal' }, { name: 'edicion', value: String(edicion.numero) }],
    })
    lote++
    desde = data[data.length - 1].email
    if (data.length < 100) break
    await new Promise((ok) => setTimeout(ok, 600))
  }
  return res.status(200).json({ modo, enviados, lotes: lote })
}

export default async function handler(req: any, res: any) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    const action = String(req.query?.action || '')

    if (action === 'subscribe' && req.method === 'POST') return await subscribe(req, res)
    if (action === 'confirm' && req.method === 'GET') return await confirm(req, res)
    if (action === 'cuenta' && req.method === 'POST') return await cuenta(req, res)
    if (action === 'semanal' && req.method === 'POST') return await semanal(req, res)
    if (action === 'unsubscribe' && (req.method === 'GET' || req.method === 'POST')) {
      return await unsubscribe(req, res)
    }

    throw new HttpError(404, 'Acción desconocida')
  } catch (err) {
    return sendError(res, err)
  }
}
