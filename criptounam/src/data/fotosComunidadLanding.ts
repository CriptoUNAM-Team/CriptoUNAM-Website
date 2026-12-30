/**
 * 24 fotos de la comunidad para la banda de la landing.
 * Son copias de 400 × 300 en WebP (menos de 0.4 MB en total): la banda las pinta
 * a 200 px. Los originales siguen en las carpetas por mes.
 */
export interface FotoComunidadItem {
  src: string
  alt: string
}

const ALTS = [
  'Comunidad CriptoUNAM en la Facultad de Economía',
  'Bolsa de la Facultad de Economía de la UNAM',
  'Equipo de CriptoUNAM en un evento',
  'Stand de CriptoUNAM con el cartel Road to Hack',
  'Emblema de CriptoUNAM',
  'CriptoUNAM en Uniswap House, Ciudad de México',
  'Entrega de reconocimientos',
  'Calcomanía de CriptoUNAM',
  'Selfie del equipo en un taller',
  'CriptoUNAM en el escenario',
  'Salón lleno en un taller',
  'Comunidad frente a un mural',
  'Paseo de la comunidad',
  'Programando en equipo',
  'CriptoUNAM en la Stablecoin Conference',
  'Pegando carteles en la facultad',
  'Conferencia en el auditorio',
  'Auditorio lleno en GOYA HACK',
  'Participantes de GOYA HACK en el escenario',
  'Equipos programando en GOYA HACK',
  'Mentoría en GOYA HACK',
  'Estudiantes en el stand de CriptoUNAM',
  'Equipo en el stand de GOYA HACK',
  'Taller de GOYA HACK',
]

export const fotosComunidadLanding: FotoComunidadItem[] = ALTS.map((alt, i) => ({
  src: `/images/fotos-comunidad/${String(i + 1).padStart(2, '0')}.webp`,
  alt,
}))
