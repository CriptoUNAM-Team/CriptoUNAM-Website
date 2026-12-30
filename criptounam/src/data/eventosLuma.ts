/**
 * Eventos del perfil de CriptoUNAM en Luma (luma.com/user/criptounam), del más
 * reciente al más antiguo. La portada es la que tiene cada evento en Luma,
 * reducida a 640 px en public/images/eventos/.
 *
 * Fecha y hora son las del lugar donde se hizo. `sede` falta cuando Luma no la
 * publica.
 */
export type ZonaEvento = 'cu' | 'cdmx' | 'puebla' | 'veracruz' | 'ba' | 'linea'

export interface EventoLuma {
  /** Clave en Luma: luma.com/<url>. */
  url: string
  nombre: string
  tipo: string
  /** AAAA-MM-DD */
  fecha: string
  hasta?: string
  hora: string
  sede?: string
  ciudad: string
  zona: ZonaEvento
  imagen: string
  /** Talleres que fueron parte de un evento mayor. */
  serie?: 'goya-2026'
}

export const LUMA_CRIPTOUNAM = 'https://luma.com/user/criptounam'

export const ZONAS: { id: ZonaEvento; nombre: string }[] = [
  { id: 'cu', nombre: 'Ciudad Universitaria' },
  { id: 'cdmx', nombre: 'Ciudad de México' },
  { id: 'puebla', nombre: 'Puebla' },
  { id: 'veracruz', nombre: 'Veracruz' },
  { id: 'ba', nombre: 'Buenos Aires' },
  { id: 'linea', nombre: 'En línea' },
]

export const EVENTOS_LUMA: EventoLuma[] = [
  { url: 'ucr6i3dz', nombre: 'CriptoUNAM cumple 4 años · Posada × Bitget', tipo: 'Comunidad', fecha: '2026-12-15', hora: '18:00', sede: 'Comunal Insurgentes', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: 'ucr6i3dz' },
  { url: 'pqn9lh4k', nombre: 'Taller de trading algorítmico con la API de Bitget', tipo: 'Taller', fecha: '2026-12-15', hora: '14:00', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: 'pqn9lh4k' },
  { url: 'u68k9fb2', nombre: 'Sube tu proyecto · Apex, segunda sesión', tipo: 'Taller', fecha: '2026-09-24', hora: '15:00', sede: 'PC Puma, edificio M, Anexo de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'u68k9fb2', serie: 'goya-2026' },
  { url: '7nywmzn8', nombre: 'GrantFox × CriptoUNAM: de cero a contributor', tipo: 'Taller', fecha: '2026-09-24', hora: '12:00', sede: 'PC Puma, edificio M, Anexo de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '7nywmzn8', serie: 'goya-2026' },
  { url: 'ltjuso4a', nombre: 'Office hours de Avalanche', tipo: 'Mentoría', fecha: '2026-09-24', hora: '11:00', sede: 'PC Puma, edificio M, Anexo de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'ltjuso4a', serie: 'goya-2026' },
  { url: 'akqqndfb', nombre: 'Sube tu proyecto · Apex', tipo: 'Taller', fecha: '2026-09-24', hora: '11:00', sede: 'PC Puma, edificio M, Anexo de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'u68k9fb2', serie: 'goya-2026' },
  { url: 'lfucwd0z', nombre: 'Despliega tu L1 en Avalanche', tipo: 'Taller', fecha: '2026-09-23', hora: '15:00', sede: 'Facultad de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'lfucwd0z', serie: 'goya-2026' },
  { url: '4jt28fmt', nombre: 'Modelo de negocio', tipo: 'Taller', fecha: '2026-09-23', hora: '14:00', sede: 'PC Puma, edificio M, Anexo de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '4jt28fmt', serie: 'goya-2026' },
  { url: 'bz2uatth', nombre: 'Pollar: smart wallets', tipo: 'Taller', fecha: '2026-09-23', hora: '13:00', sede: 'PC Puma, edificio M, Anexo de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'bz2uatth', serie: 'goya-2026' },
  { url: '72nqilub', nombre: 'Stellar: contratos inteligentes, wallets y testnet', tipo: 'Taller', fecha: '2026-09-23', hora: '11:00', sede: 'PC Puma, edificio M, Anexo de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '72nqilub', serie: 'goya-2026' },
  { url: '0oogs8ym', nombre: 'GOYA HACK 2026', tipo: 'Hackathon', fecha: '2026-09-22', hora: '10:30', sede: 'Centro de Ingeniería Avanzada, Facultad de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '0oogs8ym', hasta: '2026-09-25' },
  { url: 'wfu1lmv7', nombre: 'Ruta Universitaria · UGM', tipo: 'Gira', fecha: '2026-09-09', hora: '15:00', sede: 'UGM, campus Zacatlán', ciudad: 'Zacatlán, Puebla', zona: 'puebla', imagen: 'wfu1lmv7' },
  { url: 'r8m9ky88', nombre: 'Ruta Universitaria · UniPuebla', tipo: 'Gira', fecha: '2026-09-09', hora: '10:00', sede: 'Universidad de Puebla, campus Zacatlán', ciudad: 'Zacatlán, Puebla', zona: 'puebla', imagen: 'r8m9ky88' },
  { url: '6nl5yqvb', nombre: 'Ruta Universitaria · ITSSNP', tipo: 'Gira', fecha: '2026-09-08', hora: '10:00', sede: 'Instituto Tecnológico Superior de la Sierra Norte', ciudad: 'Zacatlán, Puebla', zona: 'puebla', imagen: '6nl5yqvb' },
  { url: 'sp72g4tf', nombre: 'Ruta Universitaria · Team1 LatAm', tipo: 'Gira', fecha: '2026-09-07', hora: '10:30', sede: 'Zacatlán de las Manzanas', ciudad: 'Zacatlán, Puebla', zona: 'puebla', imagen: 'sp72g4tf', hasta: '2026-09-09' },
  { url: 'cu1sa10m', nombre: 'Ruta Universitaria · BUAP Zacatlán', tipo: 'Gira', fecha: '2026-09-07', hora: '10:00', sede: 'BUAP, campus Zacatlán', ciudad: 'Zacatlán, Puebla', zona: 'puebla', imagen: 'cu1sa10m' },
  { url: 'ho8a4890', nombre: 'Hedera University Program: UNAM Edition', tipo: 'Charla', fecha: '2026-08-24', hora: '15:00', sede: 'Ciudad Universitaria, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'ho8a4890' },
  { url: 'a4k5xywi', nombre: 'Taller de trading con stocks y cripto', tipo: 'Taller', fecha: '2026-07-01', hora: '19:00', sede: 'Google Meet', ciudad: 'En línea', zona: 'linea', imagen: 'a4k5xywi' },
  { url: 'dv1qpmsp', nombre: 'Mexico City Traders Meet Up', tipo: 'Comunidad', fecha: '2026-06-24', hora: '09:00', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: 'dv1qpmsp' },
  { url: 'ko3wojfi', nombre: 'Avalanche Institutional Hackathon: sesión informativa', tipo: 'Charla', fecha: '2026-04-29', hora: '17:00', sede: 'Aula Cisco, edificio Q, Facultad de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'ko3wojfi' },
  { url: 'nlyxj7sm', nombre: 'compufest[1]: charlas y talleres', tipo: 'Charla', fecha: '2026-04-24', hora: '09:00', sede: 'Facultad de Ciencias, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'nlyxj7sm' },
  { url: 'jx8qtl7o', nombre: 'Builder Stellar Tour México 2026', tipo: 'Gira', fecha: '2026-04-23', hora: '17:00', sede: 'Aula Cisco, edificio Q, Facultad de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'jx8qtl7o' },
  { url: 'y4f1bv6k', nombre: 'De la teoría a la blockchain: construyendo con Stellar', tipo: 'Charla', fecha: '2026-04-23', hora: '12:00', sede: 'Facultad de Ciencias, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'y4f1bv6k' },
  { url: 'rt96kgk7', nombre: 'Binance University Tour · Veracruz', tipo: 'Gira', fecha: '2026-04-14', hora: '10:30', ciudad: 'Veracruz', zona: 'veracruz', imagen: 'rt96kgk7' },
  { url: '8vboklhe', nombre: 'Bootcamp Economía y Blockchain 103', tipo: 'Bootcamp', fecha: '2026-03-03', hora: '16:00', sede: 'Facultad de Economía, edificio B, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '8vboklhe' },
  { url: 'lyg6415c', nombre: 'Avax Bootcamp UNAM', tipo: 'Bootcamp', fecha: '2026-03-02', hora: '17:00', sede: 'Aula Cisco, edificio Q, Facultad de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'lyg6415c', hasta: '2026-03-25' },
  { url: 'q1lvyp2z', nombre: 'Bootcamp Economía y Blockchain 102', tipo: 'Bootcamp', fecha: '2026-02-24', hora: '16:00', sede: 'Facultad de Economía, edificio B, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '8vboklhe' },
  { url: '63qvyxym', nombre: 'Monad Blitz UNAM', tipo: 'Hackathon', fecha: '2026-02-19', hora: '16:00', sede: 'Facultad de Economía, edificio B, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '63qvyxym' },
  { url: 'vm8xhpqm', nombre: 'Bootcamp Economía y Blockchain 101', tipo: 'Bootcamp', fecha: '2026-02-17', hora: '16:00', sede: 'Facultad de Economía, edificio B, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '8vboklhe' },
  { url: 'ljcqpyv2', nombre: 'Binance University Tour · BUAP', tipo: 'Gira', fecha: '2026-02-09', hora: '10:30', sede: 'Facultad de Ciencias de la Computación, BUAP', ciudad: 'Puebla, Puebla', zona: 'puebla', imagen: 'ljcqpyv2' },
  { url: '4ksnqc2x', nombre: 'CriptoUNAM ARG Side Event', tipo: 'Comunidad', fecha: '2025-11-15', hora: '13:45', sede: 'Paraguay 412', ciudad: 'Buenos Aires, Argentina', zona: 'ba', imagen: '4ksnqc2x' },
  { url: 'de9h75we', nombre: 'Road to Devconnect', tipo: 'Charla', fecha: '2025-10-16', hora: '13:00', sede: 'Ciudad Universitaria, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'de9h75we' },
  { url: 'svfm5b45', nombre: 'Pitch Day Starknet', tipo: 'Hackathon', fecha: '2025-10-16', hora: '10:00', sede: 'Cámara de Diputados, Palacio Legislativo de San Lázaro', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: 'svfm5b45' },
  { url: 'qw6da0l9', nombre: 'Tecnología, Web3 y oportunidades', tipo: 'Charla', fecha: '2025-10-15', hora: '11:00', sede: 'CETIS 51', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: 'qw6da0l9' },
  { url: '3ffam790', nombre: 'Resolve University Tour: Web3 y VC Insights', tipo: 'Gira', fecha: '2025-10-03', hora: '14:00', sede: 'ITAM, Río Hondo', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: '3ffam790' },
  { url: 'g53826dx', nombre: 'Impacto económico de blockchain e IA', tipo: 'Charla', fecha: '2025-09-09', hora: '10:00', sede: 'Cámara de Diputados, Palacio Legislativo de San Lázaro', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: 'g53826dx' },
  { url: 'summer-fridays-cdmx', nombre: 'Stellar Summer Fridays', tipo: 'Taller', fecha: '2025-08-15', hora: '14:00', sede: 'Flemish Pixel', ciudad: 'Ciudad de México', zona: 'cdmx', imagen: 'summer-fridays-cdmx' },
  { url: 'd83l39mb', nombre: 'Workshop e Ideathon US2025', tipo: 'Hackathon', fecha: '2025-08-01', hora: '09:00', sede: 'Zacatlán de las Manzanas', ciudad: 'Zacatlán, Puebla', zona: 'puebla', imagen: 'd83l39mb', hasta: '2025-08-02' },
  { url: 'lmvlajwz', nombre: 'Ledger Leaders: side event CriptoUNAM', tipo: 'Taller', fecha: '2025-05-19', hora: '16:30', sede: 'Auditorio Raúl J. Marsal, Posgrado de Ingeniería, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'lmvlajwz' },
  { url: '3kiu87vt', nombre: 'Blockchain y finanzas descentralizadas', tipo: 'Taller', fecha: '2025-05-07', hora: '13:00', sede: 'Facultad de Contaduría y Administración, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: '3kiu87vt' },
  { url: 'ry1j1yep', nombre: 'Taller Stellar y CriptoUNAM', tipo: 'Taller', fecha: '2025-04-30', hora: '13:30', sede: 'Facultad de Economía, edificio B, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'ry1j1yep' },
  { url: 'i2w4wyit', nombre: 'CriptoUNAM Tour: Experiencia UNAM', tipo: 'Comunidad', fecha: '2025-04-29', hora: '10:00', sede: 'Ciudad Universitaria, UNAM', ciudad: 'Ciudad de México', zona: 'cu', imagen: 'i2w4wyit' },
]
