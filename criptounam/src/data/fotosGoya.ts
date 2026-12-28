/**
 * Fotos de GOYA HACK 2026, en cinco capítulos de cinco fotos.
 *
 * Los archivos viven en public/images/goya-hack/ en dos tamaños: `<id>-m.webp`
 * (800 px, mosaicos) y `<id>.webp` (1600 px, visor). La primera foto de cada
 * capítulo es la grande del mosaico.
 *
 * Los pies describen la escena; no se nombra a nadie que salga en la foto.
 */
export interface FotoGoya {
  id: string
  /** Pie visible en el visor; también es el texto alternativo. */
  pie: string
  /** `object-position`, cuando el sujeto no está al centro. */
  foco?: string
}

export interface CapituloGoya {
  id: string
  titulo: string
  bajada: string
  fotos: FotoGoya[]
}

export const fotoGoyaGrande = (id: string) => `/images/goya-hack/${id}.webp`
export const fotoGoyaMedia = (id: string) => `/images/goya-hack/${id}-m.webp`

export const CAPITULOS_GOYA: CapituloGoya[] = [
  {
    id: 'stand',
    titulo: 'El stand',
    bajada: 'Todo empezó en el pasillo: realidad virtual, palomitas y mucha gente preguntando cómo entrar.',
    fotos: [
      { id: 'stand-1', pie: 'El pasillo de la Facultad de Ingeniería, lleno frente al stand' },
      { id: 'stand-2', pie: 'El stand de CriptoUNAM, listo para abrir' },
      { id: 'stand-3', pie: 'Explicando el hackathon a quien se acercaba' },
      { id: 'stand-4', pie: 'Registro desde el celular' },
      { id: 'stand-5', pie: 'Parte del equipo que atendió el stand', foco: '30% 50%' },
    ],
  },
  {
    id: 'auditorio',
    titulo: 'El auditorio',
    bajada: 'Tracks, retos y conferencias en el Javier Barros Sierra, con las butacas llenas.',
    fotos: [
      { id: 'auditorio-1', pie: 'El auditorio Javier Barros Sierra durante GOYA HACK', foco: '40% 60%' },
      { id: 'auditorio-2', pie: 'La presentación de GOYA HACK en el escenario' },
      { id: 'auditorio-3', pie: 'Conferencia en el escenario de GOYA HACK' },
      { id: 'auditorio-4', pie: 'Asistentes y ponentes, juntos en el escenario', foco: '50% 75%' },
      { id: 'auditorio-5', pie: 'Conferencia vista desde las butacas' },
    ],
  },
  {
    id: 'construir',
    titulo: 'A construir',
    bajada: 'Mesas, laptops y mentorías en el Centro de Ingeniería Avanzada. De aquí salieron los proyectos.',
    fotos: [
      { id: 'construir-1', pie: 'Equipos trabajando en el Centro de Ingeniería Avanzada' },
      { id: 'construir-2', pie: 'Un equipo programando su proyecto' },
      { id: 'construir-3', pie: 'Mesas de trabajo junto al muro de cristal' },
      { id: 'construir-4', pie: 'Mentoría con uno de los equipos' },
      { id: 'construir-5', pie: 'Resolviendo un problema entre dos' },
    ],
  },
  {
    id: 'talleres',
    titulo: 'Los talleres',
    bajada: 'Contratos, wallets y redes propias, explicados desde cero y con la laptop abierta.',
    fotos: [
      { id: 'talleres-1', pie: 'Taller de contratos inteligentes' },
      { id: 'talleres-2', pie: 'Así se declara un contrato' },
      { id: 'talleres-3', pie: 'Taller en el salón' },
      { id: 'talleres-4', pie: 'Siguiendo el taller desde las mesas' },
      { id: 'talleres-5', pie: 'Taller para desplegar tu propia red en Avalanche' },
    ],
  },
  {
    id: 'premiacion',
    titulo: 'La premiación',
    bajada: 'Del código al aplauso: equipos, mentores y organización en la misma foto.',
    fotos: [
      { id: 'premiacion-1', pie: 'Equipos premiados, mentores y organización', foco: '45% 50%' },
      { id: 'premiacion-2', pie: 'Premiación del track Stellar' },
      { id: 'premiacion-3', pie: 'Premiación del track Avalanche', foco: '85% 60%' },
      { id: 'premiacion-4', pie: 'Premiación del track Inteligencia Artificial', foco: '65% 50%' },
      { id: 'premiacion-5', pie: 'Premiación de Pollar', foco: '75% 60%' },
    ],
  },
]

/** Foto de la premiación de cada track (ids de PODIOS_GOYA). */
export const FOTO_POR_TRACK: Record<string, FotoGoya> = {
  stellar: { id: 'premiacion-2', pie: 'Premiación del track Stellar', foco: '50% 45%' },
  avalanche: { id: 'premiacion-3', pie: 'Premiación del track Avalanche', foco: '96% 60%' },
  ia: { id: 'premiacion-4', pie: 'Premiación del track Inteligencia Artificial', foco: '60% 45%' },
  contenido: { id: 'premiacion-6', pie: 'Premiación del track Contenido', foco: '50% 65%' },
  pollar: { id: 'premiacion-5', pie: 'Premiación de Pollar', foco: '60% 60%' },
}

/** Las que rotan en la portada del sitio. */
export const FOTOS_GOYA_PORTADA: FotoGoya[] = ['auditorio-1', 'construir-1', 'stand-1', 'premiacion-1', 'construir-2'].map(
  (id) => CAPITULOS_GOYA.flatMap((c) => c.fotos).find((f) => f.id === id)!
)
