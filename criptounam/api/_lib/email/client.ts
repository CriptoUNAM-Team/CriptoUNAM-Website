/**
 * Cliente de Resend. SOLO servidor.
 *
 * Antes Resend se instanciaba en `src/` (el bundle del navegador): si alguien
 * llenaba `VITE_RESEND_API_KEY`, la llave quedaba pública y cualquiera podía
 * mandar correo como @criptounam desde la consola del navegador. Aquí vive
 * en una Vercel Function y la llave nunca sale del servidor.
 *
 * Env (sin prefijo VITE_):
 *   RESEND_API_KEY      — llave con permiso "Sending access" restringida al dominio
 *   RESEND_FROM_EMAIL   — remitente por defecto, p. ej. "CriptoUNAM <hola@criptounam.xyz>".
 *                         De aquí se saca el dominio para los demás remitentes.
 *   RESEND_REPLY_TO     — opcional: si existe, todas las respuestas van ahí
 *                         en lugar de a la dirección de cada remitente.
 */
import { Resend } from 'resend'
import { HttpError } from '../http.js'
import type { Plantilla } from './templates.js'

let _resend: Resend | null = null

function getResend(): Resend {
  if (_resend) return _resend
  const key = process.env.RESEND_API_KEY
  if (!key) throw new HttpError(500, 'Backend mal configurado: falta RESEND_API_KEY')
  _resend = new Resend(key)
  return _resend
}

/**
 * Remitentes del sitio. Con el dominio verificado en Resend, cualquier
 * dirección @dominio sirve para enviar sin configurar nada más. Para
 * cambiar una, edita su `buzon`; para añadir otra, agrega una línea aquí y
 * pásala como `remitente` en sendEmail().
 *
 * Ojo: enviar no es recibir. Para que las respuestas a `premios@` lleguen a
 * alguien, ese buzón tiene que existir o reenviarse (Google Workspace, Zoho,
 * ImprovMX o el Email Routing de Cloudflare).
 */
export const REMITENTES = {
  difusion: { nombre: 'CriptoUNAM', buzon: 'difusion' },
  hackathones: { nombre: 'CriptoUNAM Hackathones', buzon: 'hackathones' },
  premios: { nombre: 'CriptoUNAM Premios', buzon: 'premios' },
  soporte: { nombre: 'Soporte CriptoUNAM', buzon: 'soporte' },
  hub: { nombre: 'CriptoUNAM Hub', buzon: 'hub' },
  eventos: { nombre: 'CriptoUNAM Eventos', buzon: 'eventos' },
} as const

export type Remitente = keyof typeof REMITENTES

function remitentePorDefecto(): string {
  const f = process.env.RESEND_FROM_EMAIL
  if (!f) throw new HttpError(500, 'Backend mal configurado: falta RESEND_FROM_EMAIL')
  return f
}

/** "CriptoUNAM <hola@criptounam.xyz>" → "criptounam.xyz" */
function dominio(): string {
  const m = remitentePorDefecto().match(/@([^>\s]+)/)
  if (!m) throw new HttpError(500, 'RESEND_FROM_EMAIL no tiene un correo válido')
  return m[1]
}

/** Dirección `From` y a dónde van las respuestas. */
function direcciones(remitente?: Remitente): { from: string; replyTo?: string } {
  const global = process.env.RESEND_REPLY_TO || undefined
  if (!remitente) return { from: remitentePorDefecto(), replyTo: global }
  const r = REMITENTES[remitente]
  const correo = `${r.buzon}@${dominio()}`
  return { from: `${r.nombre} <${correo}>`, replyTo: global ?? correo }
}

const EMAIL_RE = /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/

/** Normaliza y valida un correo. Lanza 400 si no sirve. */
export function normalizarEmail(v: unknown): string {
  const email = String(v ?? '').trim().toLowerCase()
  if (email.length > 254 || !EMAIL_RE.test(email)) {
    throw new HttpError(400, 'Correo inválido')
  }
  return email
}

export type SendOpts = {
  to: string
  /** Desde qué buzón sale. Sin él se usa RESEND_FROM_EMAIL. */
  remitente?: Remitente
  plantilla: Plantilla
  /** Evita duplicados si la función se reintenta (Resend lo guarda 24 h). */
  idempotencyKey?: string
  /** Para filtrar en el dashboard de Resend: [{ name: 'tipo', value: 'bienvenida' }]. */
  tags?: { name: string; value: string }[]
  /** URL https de baja: añade List-Unsubscribe (Gmail/Yahoo lo exigen en envíos masivos). */
  unsubscribeUrl?: string
  adjuntos?: { nombre: string; tipo: string; datos: Buffer }[]
}

/**
 * Único punto de envío del sitio. Las integraciones nuevas (aceptación del
 * hackathon, certificados, recordatorios) deben pasar por aquí.
 */
export async function sendEmail(opts: SendOpts): Promise<{ id: string }> {
  const headers: Record<string, string> = {}
  if (opts.unsubscribeUrl) {
    headers['List-Unsubscribe'] = `<${opts.unsubscribeUrl}>`
    headers['List-Unsubscribe-Post'] = 'List-Unsubscribe=One-Click'
  }

  const { from, replyTo } = direcciones(opts.remitente)
  const { data, error } = await getResend().emails.send(
    {
      from,
      to: [opts.to],
      replyTo,
      subject: opts.plantilla.subject,
      html: opts.plantilla.html,
      text: opts.plantilla.text,
      headers,
      tags: opts.tags,
      attachments: opts.adjuntos?.map((a) => ({ filename: a.nombre, contentType: a.tipo, content: a.datos })),
    },
    opts.idempotencyKey ? { idempotencyKey: opts.idempotencyKey } : undefined
  )

  if (error || !data) {
    // No se reenvía el error crudo al cliente: puede traer detalles de la cuenta.
    console.error('Resend error:', error?.name, error?.message)
    throw new HttpError(502, 'No se pudo enviar el correo. Inténtalo más tarde.')
  }
  return { id: data.id }
}

/**
 * Envío masivo (newsletter): hasta 100 correos por llamada a Resend, cada uno
 * con su propio enlace de baja. La llave de idempotencia es por lote: si la
 * función se reintenta en las siguientes 24 h, Resend no repite ese lote.
 */
export async function sendBatch(
  items: { to: string; plantilla: Plantilla; unsubscribeUrl: string }[],
  opts: { remitente: Remitente; idempotencyKey: string; tags?: { name: string; value: string }[] }
): Promise<number> {
  if (items.length === 0) return 0
  if (items.length > 100) throw new Error('sendBatch: máximo 100 por lote')
  const { from, replyTo } = direcciones(opts.remitente)
  const { data, error } = await getResend().batch.send(
    items.map((i) => ({
      from,
      to: [i.to],
      replyTo,
      subject: i.plantilla.subject,
      html: i.plantilla.html,
      text: i.plantilla.text,
      tags: opts.tags,
      headers: {
        'List-Unsubscribe': `<${i.unsubscribeUrl}>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    })),
    { idempotencyKey: opts.idempotencyKey }
  )
  if (error || !data) {
    console.error('Resend batch error:', error?.name, error?.message)
    throw new HttpError(502, 'No se pudo enviar el lote. Inténtalo más tarde.')
  }
  return items.length
}
