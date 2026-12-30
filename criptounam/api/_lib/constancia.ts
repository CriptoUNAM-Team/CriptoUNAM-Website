/**
 * Constancias de curso. No tienen tabla propia: el identificador es el de la
 * inscripción (un UUID que no se puede adivinar) y se comprueba contra el
 * progreso cada vez que alguien la abre. Si a un curso se le agregan lecciones,
 * la constancia vuelve a estar disponible al completarlas.
 */
import { getSupabaseAdmin } from './supabase.js'
import { HttpError } from './http.js'
import { datosDeCurso } from './cursos.js'
import { constanciaPdf } from './constanciaPdf.js'
import { avisar } from './email/avisos.js'
import { cursoCompletado } from './email/templates.js'
import { enlaceConstancia, fechaLarga, folio, type DatosConstancia } from '../../src/constancia/dibujo.js'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

/** Datos de la constancia, o `null` si la inscripción no existe o el curso no está completo. */
export async function constanciaPorId(id: string): Promise<DatosConstancia | null> {
  if (!UUID.test(id)) return null
  const db = getSupabaseAdmin()
  const { data: ins, error } = await db.from('curso_inscripciones').select('id, wallet_address, curso_id, nombre_completo').eq('id', id).maybeSingle()
  if (error) throw error
  const curso = ins && datosDeCurso(ins.curso_id)
  if (!ins || !curso || !curso.lecciones) return null

  const { data: filas, error: e2 } = await db
    .from('curso_progreso')
    .select('leccion_index, completado_en')
    .eq('wallet_address', ins.wallet_address)
    .eq('curso_id', ins.curso_id)
  if (e2) throw e2
  const hechas = new Map((filas ?? []).filter((f: any) => f.leccion_index < curso.lecciones).map((f: any) => [f.leccion_index, String(f.completado_en)]))
  if (hechas.size < curso.lecciones) return null
  const terminado = [...hechas.values()].sort((a, b) => Date.parse(a) - Date.parse(b)).pop()!
  return { id: ins.id, nombre: ins.nombre_completo?.trim() || 'Integrante de CriptoUNAM', curso: curso.titulo, lecciones: curso.lecciones, terminado }
}

/** Responde `GET ?constancia=<id>`: los datos o, con `pdf=1`, el archivo. Es pública para poder verificarla. */
export async function responderConstancia(req: any, res: any) {
  const d = await constanciaPorId(String(req.query.constancia).toLowerCase())
  if (!d) throw new HttpError(404, 'No encontramos esa constancia')
  // El nombre se puede corregir desde el perfil: nada de guardarla en caché.
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Robots-Tag', 'noindex')
  if (!req.query.pdf) return res.status(200).json({ constancia: d })
  res.setHeader('Content-Type', 'application/pdf')
  res.setHeader('Content-Disposition', `attachment; filename="constancia-${folio(d.id)}.pdf"`)
  return res.status(200).send(constanciaPdf(d))
}

/** Manda la constancia al correo de la cuenta. */
export async function enviarConstancia(privyId: string, d: DatosConstancia, clave: string): Promise<boolean> {
  let adjuntos
  try {
    adjuntos = [{ nombre: `constancia-${folio(d.id)}.pdf`, tipo: 'application/pdf', datos: constanciaPdf(d) }]
  } catch (e) {
    console.error('constancia pdf:', e)
    return false
  }
  return avisar(privyId, {
    tipo: 'constancia',
    remitente: 'hub',
    plantilla: cursoCompletado({ nombre: d.nombre, curso: d.curso, lecciones: d.lecciones, folio: folio(d.id), fecha: fechaLarga(d.terminado), url: enlaceConstancia(d.id) }),
    idempotencyKey: clave,
    adjuntos,
  })
}
