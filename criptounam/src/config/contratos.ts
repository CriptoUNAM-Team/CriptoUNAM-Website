/**
 * Interruptor único de todo lo que toca contratos: recompensas, misiones, drops,
 * pago de cursos y certificados NFT.
 *
 * Apagado por defecto. Para encenderlo con los contratos nuevos, en Vercel:
 *   VITE_CONTRATOS_ACTIVOS=si   (navegador)
 *   CONTRATOS_ACTIVOS=si        (funciones de api/)
 * más las direcciones nuevas. Pasos completos: docs/contratos/REACTIVAR_CONTRATOS.md
 */
export const CONTRATOS_ACTIVOS = import.meta.env.VITE_CONTRATOS_ACTIVOS === 'si'

/** Contratos dados de baja: aunque sigan en una variable de Vercel, no se usan. */
const RETIRADOS = [
  '0xf5f8b95ca7708f092a6d70751a4be1545472ee1f',
  '0x44f13d4ecd24515befb64924a7483e2c0fb768b2',
  '0x98bfbdbfe5626c391f56b324b01b00f310a70370',
]

/** Dirección utilizable, o vacío si el interruptor está apagado o el contrato está de baja. */
export function direccionContrato(valor: unknown): string {
  const dir = typeof valor === 'string' ? valor.trim() : ''
  if (!CONTRATOS_ACTIVOS || RETIRADOS.includes(dir.toLowerCase())) return ''
  return dir
}

/** Precio en $PUMA que aplica hoy. Con el interruptor apagado, ningún curso cobra. */
export function precioPumaVigente(curso: { precioPuma?: number }): number {
  return CONTRATOS_ACTIVOS ? curso.precioPuma ?? 0 : 0
}
