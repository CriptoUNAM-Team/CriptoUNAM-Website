/**
 * Tokens firmados para los enlaces de correo (confirmar suscripción, darse de
 * baja).
 *
 * El token anterior era `base64(email:timestamp:random)` sin firma: cualquiera
 * podía fabricar uno con el correo de otra persona y darla de baja. Este lleva
 * un HMAC-SHA256 con `EMAIL_TOKEN_SECRET`, que solo conoce el servidor.
 *
 * Formato: base64url(JSON) + "." + base64url(HMAC)
 *
 * Env (sin prefijo VITE_): EMAIL_TOKEN_SECRET — 32+ bytes aleatorios
 *   (`openssl rand -base64 48`). Rotarlo invalida los enlaces ya enviados.
 */
import { createHmac, timingSafeEqual } from 'node:crypto'
import { HttpError } from '../http.js'

export type TokenPurpose = 'confirm' | 'unsubscribe'

type Payload = { e: string; p: TokenPurpose; t: number }

/** Los enlaces de confirmación caducan; los de baja no (deben servir siempre). */
const MAX_AGE_MS: Record<TokenPurpose, number | null> = {
  confirm: 7 * 24 * 60 * 60 * 1000,
  unsubscribe: null,
}

function secret(): string {
  const s = process.env.EMAIL_TOKEN_SECRET
  if (!s || s.length < 32) {
    throw new HttpError(500, 'Backend mal configurado: falta EMAIL_TOKEN_SECRET (32+ caracteres)')
  }
  return s
}

function firmar(datos: string): string {
  return createHmac('sha256', secret()).update(datos).digest('base64url')
}

export function crearToken(email: string, purpose: TokenPurpose): string {
  const payload: Payload = { e: email, p: purpose, t: Date.now() }
  const datos = Buffer.from(JSON.stringify(payload)).toString('base64url')
  return `${datos}.${firmar(datos)}`
}

/** Devuelve el correo si el token es válido para ese propósito; si no, null. */
export function verificarToken(token: string, purpose: TokenPurpose): string | null {
  if (typeof token !== 'string' || token.length > 1000) return null
  const [datos, firma] = token.split('.')
  if (!datos || !firma) return null

  const esperada = Buffer.from(firmar(datos))
  const recibida = Buffer.from(firma)
  if (esperada.length !== recibida.length || !timingSafeEqual(esperada, recibida)) return null

  let payload: Payload
  try {
    payload = JSON.parse(Buffer.from(datos, 'base64url').toString('utf8'))
  } catch {
    return null
  }
  if (payload.p !== purpose || typeof payload.e !== 'string') return null

  const maxAge = MAX_AGE_MS[purpose]
  if (maxAge !== null && Date.now() - Number(payload.t) > maxAge) return null

  return payload.e
}
