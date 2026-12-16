/**
 * /api/rifa?action=… — rifas con inscripción por Privy + UID de Bitget y
 * sorteo en el servidor. Toda la lógica está en _lib/rifa.ts.
 *
 * Env: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PRIVY_APP_ID, PRIVY_APP_SECRET,
 *      ADMIN_EMAILS / ADMIN_WALLETS (quién puede sortear)
 */
import { manejarRifa } from './_lib/rifa.js'
import { HttpError, setCors, sendError } from './_lib/http.js'

export default async function handler(req: any, res: any) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(204).end()
  try {
    const action = String(req.query?.action || '')
    if (await manejarRifa(req, res, action)) return
    throw new HttpError(404, 'Acción desconocida')
  } catch (err) {
    return sendError(res, err)
  }
}
