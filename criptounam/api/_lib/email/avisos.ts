/**
 * Avisos de la cuenta (Hub, hackathon, cursos). Van al correo verificado de la
 * cuenta, nunca al que alguien escriba en un formulario, y jamás tumban la
 * acción que los dispara: si el envío falla, queda en el log y ya.
 */
import { correoDePrivy } from '../privy.js'
import { sendEmail, type SendOpts } from './client.js'

/** `true` si salió; `false` si la cuenta no tiene correo o falló el envío. */
export async function avisar(privyId: string, opts: Omit<SendOpts, 'to' | 'tags'> & { tipo: string }): Promise<boolean> {
  const { tipo, ...resto } = opts
  try {
    const to = await correoDePrivy(privyId)
    if (!to) return false
    await sendEmail({ ...resto, to, tags: [{ name: 'tipo', value: tipo }] })
    return true
  } catch (e) {
    console.error(`aviso ${tipo}:`, e instanceof Error ? e.message : e)
    return false
  }
}
