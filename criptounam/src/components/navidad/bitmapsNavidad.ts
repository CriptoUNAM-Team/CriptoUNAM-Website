/**
 * Pixel art de temporada: el árbol de Navidad y el puma en cuadritos.
 *
 * A diferencia de `goya/bitmaps.ts` (un color + acento), aquí cada carácter es
 * una entrada de paleta, así que una misma figura se pinta de varios colores.
 * '.' es una celda vacía.
 */

export type BitmapColor = readonly string[]
export type Paleta = Readonly<Record<string, string>>

/* ─── Árbol ──────────────────────────────────────────────────────────────── */

const ANCHO_ARBOL = 23
const CENTRO = Math.floor(ANCHO_ARBOL / 2)

/** Las luces: rojo, ámbar, cian Bitget y blanco. Parpadean (ver navidad.css). */
export const LUCES = ['1', '2', '3', '4'] as const

/**
 * Se arma por pisos en vez de escribirse a mano: tres triángulos que se
 * enciman, luces repartidas con una fórmula fija (mismo árbol en cada carga),
 * nieve en el borde de cada piso, tronco y regalos.
 */
const construirArbol = (): BitmapColor => {
  // [fila inicial, filas, medio ancho arriba, medio ancho abajo]
  const pisos: Array<[number, number, number, number]> = [
    [0, 5, 1, 5],
    [5, 6, 3, 8],
    [11, 7, 5, 11],
  ]
  const filas = 22
  const m: string[][] = Array.from({ length: filas }, () => Array(ANCHO_ARBOL).fill('.'))

  for (const [inicio, alto, arriba, abajo] of pisos) {
    for (let k = 0; k < alto; k++) {
      const y = inicio + k
      const medio = Math.round(arriba + ((abajo - arriba) * k) / Math.max(1, alto - 1))
      for (let x = CENTRO - medio; x <= CENTRO + medio; x++) {
        // Lado derecho en sombra: le da volumen sin dibujar contorno.
        let c = x > CENTRO ? 'g' : 'G'
        if (x === CENTRO - medio + 1 && k > 0) c = 'H'
        // Nieve sobre el último renglón de cada piso, en las puntas.
        if (k === alto - 1 && (x <= CENTRO - medio + 1 || x >= CENTRO + medio - 1)) c = 's'
        if (c !== 's' && (x * 7 + y * 13) % 9 === 0) c = LUCES[(x + y) % 4]
        m[y][x] = c
      }
    }
  }

  // Tronco
  for (let y = 18; y < 21; y++) for (let x = CENTRO - 1; x <= CENTRO + 1; x++) m[y][x] = 'T'

  // Regalos: [x, y, ancho, alto, papel, listón]
  const regalos: Array<[number, number, number, number, string, string]> = [
    [2, 18, 5, 4, 'r', 'y'],
    [7, 19, 3, 3, 'c', 'w'],
    [14, 19, 3, 3, 'y', 'r'],
    [17, 18, 5, 4, 'c', 'w'],
  ]
  for (const [rx, ry, rw, rh, papel, liston] of regalos) {
    const mx = rx + Math.floor(rw / 2)
    const my = ry + 1
    for (let y = ry; y < ry + rh; y++) {
      for (let x = rx; x < rx + rw; x++) m[y][x] = x === mx || y === my ? liston : papel
    }
  }

  return m.map((fila) => fila.join(''))
}

export const BITMAP_ARBOL: BitmapColor = construirArbol()

export const PALETA_ARBOL: Paleta = {
  G: '#1F8A4C',
  g: '#13603A',
  H: '#3FC27A',
  s: '#ECF7FF',
  T: '#7A4A26',
  r: '#C8323C',
  y: '#E9AF3C',
  c: '#00B8C4',
  w: '#ECF7FF',
  '1': '#FF5A5F',
  '2': '#FFD36B',
  '3': '#00F0FF',
  '4': '#FFFFFF',
}

/* ─── Puma ───────────────────────────────────────────────────────────────── */

/**
 * La cara del emblema en 16 × 15: escudo con orejas en las esquinas, circuitos
 * claros sobre el fondo y la máscara en T/X al centro.
 *
 * B fondo · b circuito · A máscara.
 */
export const BITMAP_PUMA: BitmapColor = [
  'BB............BB',
  'BBB..........BBB',
  'BBBBBBBBBBBBBBBB',
  'BbBBBbBBBBbBBBbB',
  'BAAAAAABBAAAAAAB',
  'BBbBBAABBAABBbBB',
  'BbBBBAABBAABBBbB',
  'BBBbBBAAAABBbBBB',
  '.BbBBBAAAABBBbB.',
  '.BBBBBBAABBBBBB.',
  '..BBBBAAAABBBB..',
  '..BBbAABBAAbBB..',
  '...BBAAAAAABB...',
  '....BBBbBBBB....',
  '.....BBBBBB.....',
  '......BBBB......',
]

/** Gorro navideño, para poner encima del puma. R rojo · W borla y orilla. */
export const BITMAP_GORRO: BitmapColor = [
  '...........WW...',
  '........RRRWW...',
  '......RRRRRR....',
  '.....RRRRRRRR...',
  '....WWWWWWWWWW..',
]

/** El puma con gorro: el gorro se apoya entre las orejas. */
export const BITMAP_PUMA_GORRO: BitmapColor = [...BITMAP_GORRO, ...BITMAP_PUMA]

const GORRO: Paleta = { R: '#C8323C', W: '#ECF7FF' }

/** Variantes de color de la manada. La primera es la del emblema. */
export const PALETAS_PUMA: Paleta[] = [
  { B: '#0B3F7A', b: '#2BA8FF', A: '#E9AF3C', ...GORRO },
  { B: '#E9AF3C', b: '#F7D27A', A: '#112441', ...GORRO },
  { B: '#ECF7FF', b: '#9FB8D6', A: '#112441', ...GORRO },
  { B: '#00A3AE', b: '#00F0FF', A: '#010004', ...GORRO },
  { B: '#B3262E', b: '#FF7A7A', A: '#ECF7FF', ...GORRO, R: '#1F8A4C' },
  { B: '#1A2F55', b: '#3D5A8C', A: '#E9AF3C', ...GORRO },
]
