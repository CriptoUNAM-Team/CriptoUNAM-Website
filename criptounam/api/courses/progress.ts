/**
 * /api/courses/progress — inscripciones, progreso, puntos y certificados.
 *
 *  GET  ?wallet=0x…                    → resumen completo del alumno   [auth]
 *  POST { action: 'enroll' }           → inscribirse a un curso        [auth]
 *  POST { action: 'complete_lesson' }  → marcar lección completada     [auth]
 *  POST { action: 'recalc' }           → recalcular puntos             [auth]
 *  POST { action: 'register_certificate' } → registrar claim on-chain  [auth]
 *  POST { action: 'nombre' }           → corregir mi nombre            [auth]
 *  POST { action: 'constancia' }       → reenviarme la constancia      [auth]
 *  GET  ?constancia=<id>[&pdf=1]       → verificar o bajar una constancia [público]
 *
 * Por qué existe: estas cuatro tablas se escribían desde el navegador con la
 * anon key y policies `USING (true)`, así que cualquiera podía leer los datos
 * personales de las inscripciones (nombre y correo), inventarse progreso ajeno
 * y —lo peor— fabricar el progreso que `auto-certificate` usa para decidir si
 * acuña el NFT y suelta la recompensa en PUMA. Ahora las policies no aceptan
 * escrituras con la anon key y todo pasa por aquí, con token de Privy.
 *
 * Env: PRIVY_APP_ID, PRIVY_APP_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
 */
import { authenticate, assertWalletOwned, type AuthedUser } from '../_lib/privy.js'
import { getSupabaseAdmin } from '../_lib/supabase.js'
import { enforceRateLimit } from '../_lib/ratelimit.js'
import { setCors, sendError, readBody, HttpError } from '../_lib/http.js'
import { totalLeccionesDeCurso, cursoExiste, cursoBadgeRef, cohorteDeCurso, datosDeCurso } from '../_lib/cursos.js'
import { constanciaPorId, enviarConstancia, responderConstancia } from '../_lib/constancia.js'
import { avisar } from '../_lib/email/avisos.js'
import { inscripcionCurso } from '../_lib/email/templates.js'

const PUNTOS_POR_LECCION = 10
const PUNTOS_CURSO_COMPLETO = 50
/** Ver `complete_lesson`: freno contra marcar un curso entero por script. */
const MIN_SEGUNDOS_ENTRE_LECCIONES = 20

/** Recorta y normaliza texto libre que acaba en la BD. */
function texto(valor: unknown, max: number): string | null {
  if (valor == null) return null
  const limpio = String(valor).trim().slice(0, max)
  return limpio || null
}

function email(valor: unknown): string | null {
  const limpio = texto(valor, 254)
  if (!limpio) return null
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio) ? limpio : null
}

/** Wallet del body/query, verificada contra las wallets enlazadas en Privy. */
function walletDe(user: AuthedUser, valor: unknown): string {
  const wallet = String(valor || '').trim().toLowerCase()
  if (!/^0x[a-f0-9]{40}$/.test(wallet)) {
    throw new HttpError(400, 'wallet inválida')
  }
  assertWalletOwned(user, wallet)
  return wallet
}

function cursoDe(valor: unknown): string {
  const cursoId = String(valor || '').trim()
  if (!cursoId || !cursoExiste(cursoId)) {
    throw new HttpError(400, 'Curso desconocido')
  }
  return cursoId
}

/**
 * Recalcula los puntos desde el progreso guardado, en vez de sumar sobre lo que
 * ya había: así el total no depende del orden ni del número de llamadas, y no
 * se puede inflar repitiendo peticiones.
 */
async function recalcularPuntos(wallet: string): Promise<number> {
  const supabase = getSupabaseAdmin()
  const { data: rows, error } = await supabase
    .from('curso_progreso')
    .select('curso_id, leccion_index')
    .eq('wallet_address', wallet)
  if (error) throw error

  const porCurso: Record<string, Set<number>> = {}
  for (const row of rows || []) {
    const curso = String(row.curso_id)
    if (!porCurso[curso]) porCurso[curso] = new Set()
    porCurso[curso].add(row.leccion_index)
  }

  let total = 0
  for (const [cursoId, indices] of Object.entries(porCurso)) {
    total += indices.size * PUNTOS_POR_LECCION
    const requeridas = totalLeccionesDeCurso(cursoId)
    if (requeridas > 0 && indices.size >= requeridas) total += PUNTOS_CURSO_COMPLETO
  }

  const { error: errPuntos } = await supabase.from('perfiles_puntos').upsert(
    { wallet_address: wallet, puntos: total, updated_at: new Date().toISOString() },
    { onConflict: 'wallet_address' }
  )
  if (errPuntos) throw errPuntos

  return total
}

function completo(cursoId: string, indices: number[] = []): boolean {
  const total = totalLeccionesDeCurso(cursoId)
  return total > 0 && new Set(indices.filter((i) => i < total)).size >= total
}

/** Id de la inscripción de esa wallet a ese curso. */
async function inscripcionDe(wallet: string, cursoId: string): Promise<string | null> {
  const { data, error } = await getSupabaseAdmin()
    .from('curso_inscripciones').select('id').eq('wallet_address', wallet).eq('curso_id', cursoId).maybeSingle()
  if (error) throw error
  return data?.id ?? null
}

/** Todo lo que el front necesita de una wallet, en una sola llamada. */
async function resumen(wallet: string) {
  const supabase = getSupabaseAdmin()

  const [inscripciones, progreso, puntos, certificados] = await Promise.all([
    supabase
      .from('curso_inscripciones')
      .select('id, curso_id, inscrito_en, nombre_completo, email')
      .eq('wallet_address', wallet)
      .order('inscrito_en', { ascending: false }),
    supabase.from('curso_progreso').select('curso_id, leccion_index').eq('wallet_address', wallet),
    supabase.from('perfiles_puntos').select('puntos').eq('wallet_address', wallet).maybeSingle(),
    supabase
      .from('curso_certificados')
      .select('wallet_address, curso_id, badge_ref, token_id, tx_hash, claimed_at')
      .eq('wallet_address', wallet)
      .order('claimed_at', { ascending: false }),
  ])

  if (inscripciones.error) throw inscripciones.error
  if (progreso.error) throw progreso.error

  const porCurso: Record<string, number[]> = {}
  for (const row of progreso.data || []) {
    const curso = String(row.curso_id)
    if (!porCurso[curso]) porCurso[curso] = []
    porCurso[curso].push(row.leccion_index)
  }
  for (const indices of Object.values(porCurso)) indices.sort((a, b) => a - b)

  return {
    inscripciones: (inscripciones.data || []).map((row: any) => ({
      curso_id: row.curso_id,
      inscrito_en: row.inscrito_en,
      nombre_completo: row.nombre_completo,
      email: row.email,
      lecciones_completadas: porCurso[String(row.curso_id)] ?? [],
      constancia: completo(String(row.curso_id), porCurso[String(row.curso_id)]) ? row.id : null,
    })),
    progreso: porCurso,
    puntos: puntos.data?.puntos ?? 0,
    // La tabla de certificados puede no existir todavía en algún entorno: eso
    // no debe tumbar el resto del resumen.
    certificados: certificados.error ? [] : certificados.data ?? [],
  }
}

export default async function handler(req: any, res: any) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    await enforceRateLimit(req, { name: 'courses:progress', limit: 90, windowSeconds: 60 })
    if (req.method === 'GET' && req.query?.constancia) return await responderConstancia(req, res)
    const user = await authenticate(req, { withProfile: true })
    const supabase = getSupabaseAdmin()

    if (req.method === 'GET') {
      const wallet = walletDe(user, req.query?.wallet)
      return res.status(200).json(await resumen(wallet))
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Método no permitido' })
    }

    const body = readBody(req)
    const action = String(body.action || '')
    const wallet = walletDe(user, body.wallet)

    if (action === 'enroll') {
      const cursoId = cursoDe(body.curso_id ?? body.cursoId)
      const datos = { nombre_completo: texto(body.nombre, 120), email: email(body.email) ?? user.email }
      // Si ya estaba, no regresa ninguna fila: así solo la primera vez manda correo.
      const { data: nuevas, error } = await supabase
        .from('curso_inscripciones')
        .upsert(
          { wallet_address: wallet, curso_id: cursoId, ...datos, inscrito_en: new Date().toISOString() },
          { onConflict: 'wallet_address,curso_id', ignoreDuplicates: true }
        )
        .select('id')
      if (error) throw error
      if (!nuevas?.length) {
        const { error: e2 } = await supabase.from('curso_inscripciones').update(Object.fromEntries(Object.entries(datos).filter(([, v]) => v))).eq('wallet_address', wallet).eq('curso_id', cursoId)
        if (e2) throw e2
        return res.status(200).json({ ok: true })
      }
      const curso = datosDeCurso(cursoId)!
      const correo = await avisar(user.privyId, {
        tipo: 'curso-inscripcion',
        remitente: 'hub',
        plantilla: inscripcionCurso({ nombre: datos.nombre_completo ?? '', cursoId, curso: curso.titulo, lecciones: curso.lecciones, primera: curso.primera }),
        idempotencyKey: `curso:${nuevas[0].id}`,
      })
      return res.status(200).json({ ok: true, correo })
    }

    if (action === 'nombre') {
      const nombre = texto(body.nombre, 120)
      if (!nombre || nombre.length < 2) throw new HttpError(400, 'Escribe tu nombre')
      const { error } = await supabase.from('curso_inscripciones').update({ nombre_completo: nombre }).eq('wallet_address', wallet)
      if (error) throw error
      return res.status(200).json({ ok: true })
    }

    if (action === 'constancia') {
      await enforceRateLimit(req, { name: 'courses:constancia', limit: 4, windowSeconds: 3600, subject: user.privyId })
      const id = await inscripcionDe(wallet, cursoDe(body.curso_id))
      const d = id && (await constanciaPorId(id))
      if (!d) throw new HttpError(400, 'Todavía te faltan lecciones de este curso')
      if (!(await enviarConstancia(user.privyId, d, `constancia:${d.id}:${Math.floor(Date.now() / 60000)}`))) {
        throw new HttpError(502, 'No pudimos mandarla. Revisa que tu cuenta tenga un correo o descárgala aquí.')
      }
      return res.status(200).json({ ok: true })
    }

    if (action === 'complete_lesson') {
      const cursoId = cursoDe(body.curso_id ?? body.cursoId)
      const total = totalLeccionesDeCurso(cursoId)
      const indice = Number(body.leccion_index ?? body.leccionIndex)
      if (!Number.isInteger(indice) || indice < 0 || indice >= total) {
        return res.status(400).json({ error: 'Índice de lección fuera de rango' })
      }

      // Ritmo mínimo entre lecciones. El cuestionario se valida en el
      // navegador (y sus respuestas viajan en el bundle), así que sin esto un
      // script podía marcar el curso entero en un segundo y cobrar el badge y
      // `CERT_PUMA_REWARD` con cada cuenta nueva. Una persona leyendo nunca
      // termina dos lecciones en menos de MIN_SEGUNDOS_ENTRE_LECCIONES.
      const { data: previas, error: errPrev } = await supabase
        .from('curso_progreso')
        .select('leccion_index, completado_en')
        .eq('wallet_address', wallet)
        .eq('curso_id', cursoId)
        .order('completado_en', { ascending: false })
      if (errPrev) throw errPrev

      if ((previas ?? []).some((r: any) => r.leccion_index === indice)) {
        // Ya estaba completada: idempotente, sin tocar la fecha.
        return res.status(200).json({ ok: true, puntos: await recalcularPuntos(wallet) })
      }
      const ultima = previas?.[0]?.completado_en ? Date.parse(previas[0].completado_en) : 0
      if (ultima && Date.now() - ultima < MIN_SEGUNDOS_ENTRE_LECCIONES * 1000) {
        return res.status(429).json({
          error: 'Vas muy rápido: tómate un momento con la lección antes de marcar la siguiente.',
        })
      }

      const { error } = await supabase.from('curso_progreso').upsert(
        {
          wallet_address: wallet,
          curso_id: cursoId,
          leccion_index: indice,
          completado_en: new Date().toISOString(),
        },
        { onConflict: 'wallet_address,curso_id,leccion_index' }
      )
      if (error) throw error

      const puntos = await recalcularPuntos(wallet)
      if (!completo(cursoId, [...(previas ?? []).map((r: any) => r.leccion_index), indice])) {
        return res.status(200).json({ ok: true, puntos })
      }
      // Era la última: va la constancia. Nada de esto debe deshacer la lección ya guardada.
      let correo = false
      try {
        const id = await inscripcionDe(wallet, cursoId)
        const d = id && (await constanciaPorId(id))
        if (d) correo = await enviarConstancia(user.privyId, d, `constancia:${d.id}`)
      } catch (e) {
        console.error('constancia:', e)
      }
      return res.status(200).json({ ok: true, puntos, terminado: true, correo })
    }

    if (action === 'recalc') {
      return res.status(200).json({ ok: true, puntos: await recalcularPuntos(wallet) })
    }

    if (action === 'register_certificate') {
      const cursoId = cursoDe(body.curso_id ?? body.cursoId)
      // El badge_ref se deriva del catálogo: si lo pusiera el cliente podría
      // registrar certificados de cursos que no cursó.
      const badgeRef = cursoBadgeRef(cursoId, cohorteDeCurso(cursoId))
      const { error } = await supabase.from('curso_certificados').upsert(
        {
          wallet_address: wallet,
          curso_id: cursoId,
          badge_ref: badgeRef,
          token_id: texto(body.token_id ?? body.tokenId, 80),
          tx_hash: texto(body.tx_hash ?? body.txHash, 80),
          claimed_at: new Date().toISOString(),
        },
        { onConflict: 'wallet_address,badge_ref' }
      )
      if (error) throw error
      return res.status(200).json({ ok: true })
    }

    return res.status(400).json({ error: 'Acción desconocida' })
  } catch (err) {
    return sendError(res, err)
  }
}
