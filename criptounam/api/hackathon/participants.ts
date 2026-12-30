/**
 * /api/hackathon/participants
 *
 *  GET  ?me=1     → mi inscripción (o null)          [auth]
 *  GET  (default) → participantes que buscan equipo   [auth] (campos seguros)
 *  POST           → inscribirme / actualizar registro [auth+perfil]
 *  PATCH          → actualizar mi perfil              [auth]
 */
import {
  authenticate,
  getSupabaseAdmin,
  getActiveHackathonId,
  sendError,
  setCors,
  readBody,
  enforceRateLimit,
  HttpError,
} from './_auth.js'
import { avisar } from '../_lib/email/avisos.js'
import { registroHackathon } from '../_lib/email/templates.js'

const SAFE_FIELDS = 'id, full_name, bio, avatar_url, skills, socials, experience, looking_for_team, created_at'

/**
 * Validación del perfil. Antes no había límites: `bio` y `socials` aceptaban
 * cualquier tamaño y cualquier llave (megas de JSON por fila, que luego se
 * sirven a todos en el directorio), y `avatar_url` aceptaba cualquier esquema
 * (http:, data:, o un píxel de rastreo en un host ajeno).
 */
const EXPERIENCIAS = new Set(['beginner', 'intermediate', 'advanced'])
const REDES = ['github', 'x', 'telegram', 'linkedin'] as const

function textoMax(v: unknown, max: number, campo: string): string {
  const s = String(v ?? '').trim()
  if (s.length > max) throw new HttpError(400, `${campo}: máximo ${max} caracteres`)
  return s
}

function avatar(v: unknown): string | null {
  const s = String(v ?? '').trim()
  if (!s) return null
  if (s.length > 500 || !/^https:\/\/[^\s"'<>]+$/i.test(s)) {
    throw new HttpError(400, 'La foto debe ser un enlace https://')
  }
  return s
}

function skills(v: unknown): string[] {
  if (!Array.isArray(v)) return []
  return v
    .slice(0, 20)
    .map((s) => String(s ?? '').trim().slice(0, 40))
    .filter(Boolean)
}

function socials(v: unknown): Record<string, string> {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {}
  const out: Record<string, string> = {}
  for (const red of REDES) {
    const valor = String((v as Record<string, unknown>)[red] ?? '').trim()
    if (valor) out[red] = valor.slice(0, 100)
  }
  return out
}

function experiencia(v: unknown): string | null {
  const s = String(v ?? '').trim()
  if (!s) return null
  if (!EXPERIENCIAS.has(s)) throw new HttpError(400, 'Nivel de experiencia inválido')
  return s
}

export default async function handler(req: any, res: any) {
  setCors(res, req)
  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    await enforceRateLimit(req, { name: 'hackathon:participants', limit: 60, windowSeconds: 60 })
    const supabase = getSupabaseAdmin()
    const hackathonId = await getActiveHackathonId()

    if (req.method === 'GET') {
      const { privyId } = await authenticate(req)

      if (req.query?.me) {
        const { data, error } = await supabase
          .from('hackathon_participants')
          .select('*')
          .eq('hackathon_id', hackathonId)
          .eq('privy_id', privyId)
          .maybeSingle()
        if (error) throw error
        return res.status(200).json({ participant: data ?? null })
      }

      const { data, error } = await supabase
        .from('hackathon_participants')
        .select(SAFE_FIELDS)
        .eq('hackathon_id', hackathonId)
        .eq('looking_for_team', true)
        .order('created_at', { ascending: false })
      if (error) throw error
      return res.status(200).json({ participants: data ?? [] })
    }

    if (req.method === 'POST') {
      const { privyId, email, wallet } = await authenticate(req, { withProfile: true })
      const body = readBody(req)
      const fullName = textoMax(body.full_name, 120, 'Nombre')
      if (!fullName) return res.status(400).json({ error: 'El nombre es obligatorio' })

      const row = {
        hackathon_id: hackathonId,
        privy_id: privyId,
        email: email,
        wallet_address: wallet,
        full_name: fullName,
        bio: textoMax(body.bio, 1000, 'Bio') || null,
        avatar_url: avatar(body.avatar_url),
        skills: skills(body.skills),
        socials: socials(body.socials),
        experience: experiencia(body.experience),
        looking_for_team: body.looking_for_team !== false,
        updated_at: new Date().toISOString(),
      }

      const { data: antes } = await supabase
        .from('hackathon_participants').select('id').eq('hackathon_id', hackathonId).eq('privy_id', privyId).maybeSingle()
      const { data, error } = await supabase
        .from('hackathon_participants')
        .upsert(row, { onConflict: 'hackathon_id,privy_id' })
        .select('*')
        .single()
      if (error) throw error
      if (!antes) {
        const { data: h } = await supabase.from('hackathons').select('name, ends_at').eq('id', hackathonId).maybeSingle()
        // Una edición que ya terminó no manda "tu registro quedó listo".
        if (h && Date.parse(h.ends_at) > Date.now()) await avisar(privyId, {
          tipo: 'hackathon-registro',
          remitente: 'hackathones',
          plantilla: registroHackathon({ nombre: fullName, hackathon: h.name }),
          idempotencyKey: `hackathon:${data.id}`,
        })
      }
      return res.status(200).json({ participant: data })
    }

    if (req.method === 'PATCH') {
      const { privyId } = await authenticate(req)
      const body = readBody(req)
      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
      if (body.full_name != null) {
        const nombre = textoMax(body.full_name, 120, 'Nombre')
        if (!nombre) return res.status(400).json({ error: 'El nombre es obligatorio' })
        updates.full_name = nombre
      }
      if (body.bio != null) updates.bio = textoMax(body.bio, 1000, 'Bio')
      if (body.avatar_url !== undefined) updates.avatar_url = avatar(body.avatar_url)
      if (Array.isArray(body.skills)) updates.skills = skills(body.skills)
      if (body.socials && typeof body.socials === 'object') updates.socials = socials(body.socials)
      if (body.experience != null) updates.experience = experiencia(body.experience)
      if (body.looking_for_team != null) updates.looking_for_team = Boolean(body.looking_for_team)

      const { data, error } = await supabase
        .from('hackathon_participants')
        .update(updates)
        .eq('hackathon_id', hackathonId)
        .eq('privy_id', privyId)
        .select('*')
        .maybeSingle()
      if (error) throw error
      if (!data) return res.status(404).json({ error: 'Aún no estás inscrito' })
      return res.status(200).json({ participant: data })
    }

    return res.status(405).json({ error: 'Método no permitido' })
  } catch (err) {
    return sendError(res, err)
  }
}
