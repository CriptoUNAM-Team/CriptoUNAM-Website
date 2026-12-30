/**
 * El dibujo de la constancia, una sola vez para todo: la página la pinta como
 * SVG (`Constancia.tsx`) y el servidor como PDF (`api/_lib/constanciaPdf.ts`).
 * Así lo que se ve en el sitio es lo mismo que llega por correo.
 *
 * Hoja carta horizontal en puntos, con el origen arriba a la izquierda.
 */
import { ANCHOS } from './anchos.js'
import { qr } from './qr.js'

export const HOJA = { w: 792, h: 612 }
export type Fuente = 'titulo' | 'cuerpo'

export type Trazo =
  | { t: 'poly'; p: number[]; c: string; o?: number }
  | { t: 'linea'; p: number[]; c: string; g: number; o?: number; cierra?: boolean }
  | { t: 'texto'; x: number; y: number; s: number; f: Fuente; c: string; v: string }
  | { t: 'logo'; x: number; y: number; w: number; h: number }

export type DatosConstancia = {
  id: string
  nombre: string
  curso: string
  lecciones: number
  /** ISO de la última lección. */
  terminado: string
}

export const FONDO = ['#1f427c', '#0a1424'] as const
const AMBAR = '#e9af3c'
const PAPEL = '#ecf7ff'
const TINTA = '#010004'
const GRIS = '#b9c8dc'
const CARAS: Record<string, [string, string, string]> = {
  // frente, arriba, costado
  A: ['#e9af3c', '#ffd67d', '#a5741d'],
  '#': ['#cfd9e8', '#f5f9ff', '#8695ad'],
  B: ['#3f7fd6', '#76a9f0', '#26559a'],
}

export const enlaceConstancia = (id: string) => `https://criptounam.xyz/constancia/${id}`
export const folio = (id: string) => `CU-${id.replace(/-/g, '').slice(0, 8).toUpperCase()}`

/** Meses a mano: el servidor puede no traer los datos de idioma. Hora del centro de México. */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
export function fechaLarga(iso: string): string {
  const d = new Date(Date.parse(iso) - 6 * 3600e3)
  return `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]} de ${d.getUTCFullYear()}`
}

const EXTRA = '€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ'
const EXTRA_COD = [128, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 142, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155, 156, 158, 159]
/** Código de la letra en Windows-1252, o 0 si la tipografía no la tiene. */
export function codigo(c: string): number {
  const u = c.codePointAt(0)!
  if ((u >= 32 && u < 127) || (u >= 160 && u < 256)) return u
  const i = EXTRA.indexOf(c)
  return i >= 0 ? EXTRA_COD[i] : 0
}
/** Deja solo letras que se pueden dibujar: a lo demás se le quita el adorno. */
export function limpiar(v: string): string {
  return [...v.normalize('NFC')]
    .map((c) => (codigo(c) ? c : [...c.normalize('NFD')].filter((x) => codigo(x)).join('')))
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

export function ancho(v: string, f: Fuente, s: number): number {
  let a = 0
  for (const c of v) a += ANCHOS[f][codigo(c) - 32] ?? 0
  return (a * s) / 1000
}

/** El texto más grande que cabe, en una o dos líneas. */
function caber(v: string, f: Fuente, max: number, min: number, w: number): { lineas: string[]; s: number } {
  const palabras = v.split(' ')
  for (let s = max; ; s -= 1) {
    if (ancho(v, f, s) <= w) return { lineas: [v], s }
    if (s <= max * 0.8 || s <= min) {
      let mejor: string[] | null = null
      for (let i = 1; i < palabras.length; i++) {
        const l = [palabras.slice(0, i).join(' '), palabras.slice(i).join(' ')]
        const peor = Math.max(...l.map((x) => ancho(x, f, s)))
        if (peor <= w && (!mejor || peor < Math.max(...mejor.map((x) => ancho(x, f, s))))) mejor = l
      }
      if (mejor) return { lineas: mejor, s }
      if (s <= 7) return { lineas: [v], s }
    }
  }
}

/** Figura de mapa de bits en cubos. Primero los costados, luego los frentes. */
export function cubos(forma: readonly string[], x0: number, y0: number, t: number): Trazo[] {
  const fondo: Trazo[] = []
  const frente: Trazo[] = []
  const dx = t * 0.42
  const dy = t * 0.3
  const hay = (x: number, y: number) => (forma[y]?.[x] ?? '.') !== '.'
  forma.forEach((fila, y) =>
    [...fila].forEach((c, x) => {
      if (c === '.') return
      const [f, a, l] = CARAS[c] ?? CARAS['#']
      const X = x0 + x * t
      const Y = y0 + y * t
      if (!hay(x, y - 1)) fondo.push({ t: 'poly', p: [X, Y, X + dx, Y - dy, X + t + dx, Y - dy, X + t, Y], c: a })
      if (!hay(x + 1, y)) fondo.push({ t: 'poly', p: [X + t, Y, X + t + dx, Y - dy, X + t + dx, Y + t - dy, X + t, Y + t], c: l })
      frente.push({ t: 'poly', p: [X, Y, X + t, Y, X + t, Y + t, X, Y + t], c: l })
      const m = t * 0.045
      frente.push({ t: 'poly', p: [X + m, Y + m, X + t - m, Y + m, X + t - m, Y + t - m, X + m, Y + t - m], c: f })
    })
  )
  return [...fondo, ...frente]
}

type Voxel = [x: number, y: number, z: number, color: string]

/** Birrete: tapa cuadrada, casquete, botón y borla. */
export const BIRRETE: Voxel[] = (() => {
  const v: Voxel[] = []
  for (let x = 0; x < 9; x++) for (let y = 0; y < 9; y++) v.push([x, y, 3, 'A'])
  for (let z = -2; z < 3; z++) for (let x = 2; x < 7; x++) for (let y = 2; y < 7; y++) v.push([x, y, z, '#'])
  for (let y = 4; y < 9; y++) v.push([4, y, 4, y === 4 ? '#' : 'B'])
  for (let z = 4; z > -2; z--) v.push([4, 9, z, 'B'])
  for (const x of [3, 4, 5]) for (const z of [-2, -3]) v.push([x, 9, z, 'B'])
  return v
})()

/** Figura en isométrico. `t` es el lado del cubo y (cx, cy) el punto donde cae el origen. */
export function isometrico(figura: Voxel[], cx: number, cy: number, t: number): Trazo[] {
  const r: Trazo[] = []
  const k = t * 0.866
  const ocupado = new Set(figura.map(([x, y, z]) => `${x},${y},${z}`))
  const cara = (vertices: number[][], c: string, borde: string) => {
    const p = vertices.map(([x, y, z]) => [cx + (x - y) * k, cy + (x + y) * t * 0.5 - z * t])
    const mx = (p[0][0] + p[2][0]) / 2
    const my = (p[0][1] + p[2][1]) / 2
    r.push({ t: 'poly', p: p.flat(), c: borde })
    r.push({ t: 'poly', p: p.flatMap(([x, y]) => [mx + (x - mx) * 0.93, my + (y - my) * 0.93]), c })
  }
  for (const [x, y, z, color] of [...figura].sort((a, b) => a[0] + a[1] + a[2] - (b[0] + b[1] + b[2]))) {
    const [frente, arriba, lado] = CARAS[color] ?? CARAS['#']
    const X = x + 1
    const Y = y + 1
    const Z = z + 1
    if (!ocupado.has(`${x},${Y},${z}`)) cara([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], frente, lado)
    if (!ocupado.has(`${X},${y},${z}`)) cara([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], lado, lado)
    if (!ocupado.has(`${x},${y},${Z}`)) cara([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], arriba, frente)
  }
  return r
}

/** Recuadro con dos esquinas cortadas, como las placas del sitio. */
const placa = (x: number, y: number, w: number, h: number, k: number) => [x + k, y, x + w, y, x + w, y + h - k, x + w - k, y + h, x, y + h, x, y + k]

export function dibujar(d: DatosConstancia): Trazo[] {
  const { w, h } = HOJA
  const r: Trazo[] = []
  const texto = (v: string, x: number, y: number, s: number, f: Fuente, c: string) => r.push({ t: 'texto', x, y, s, f, c, v })

  // Piso en perspectiva, el mismo de las escenas del sitio.
  const horizonte = 430
  for (let i = 0; i < 9; i++) {
    const y = horizonte + (h - horizonte) * (i / 8) ** 1.9
    r.push({ t: 'linea', p: [0, y, w, y], c: '#5f93dc', g: 0.6, o: 0.05 + i * 0.022 })
  }
  for (let i = -16; i <= 16; i++) r.push({ t: 'linea', p: [w / 2 + i * 34, horizonte, w / 2 + i * 118, h], c: '#5f93dc', g: 0.6, o: 0.13 })

  // Cubos sueltos.
  for (const [x, y, t, c] of [[498, 92, 9, 'B'], [744, 66, 8, 'A'], [512, 300, 7, 'A'], [738, 322, 11, 'B'], [470, 196, 6, '#'], [748, 214, 7, '#'], [454, 60, 6, 'A'], [668, 338, 6, 'A']] as [number, number, number, string][])
    r.push(...cubos([c], x, y, t))
  r.push(...isometrico(BIRRETE, 626, 170, 14))

  r.push({ t: 'linea', p: placa(22, 22, w - 44, h - 44, 20), c: AMBAR, g: 1.2, cierra: true, o: 0.75 })
  r.push({ t: 'logo', x: 50, y: 46, w: 124, h: 59 })

  const x = 54
  const col = 440
  texto('CONSTANCIA', x, 172, 58, 'titulo', PAPEL)
  const sub = 'CURSO COMPLETADO'
  const pw = ancho(sub, 'titulo', 18) + 28
  r.push({ t: 'poly', p: placa(x, 188, pw, 32, 8), c: AMBAR })
  texto(sub, x + 14, 210.4, 18, 'titulo', TINTA)

  texto('Se otorga a', x, 262, 13, 'cuerpo', GRIS)
  const nombre = caber(limpiar(d.nombre).toUpperCase(), 'titulo', 34, 20, col)
  let y = 268
  for (const l of nombre.lineas) texto(l, x, (y += nombre.s * 1.02), nombre.s, 'titulo', PAPEL)
  y += 16
  r.push({ t: 'poly', p: [x, y, x + col, y, x + col, y + 2, x, y + 2], c: AMBAR })
  y += 26
  texto(`Por completar ${d.lecciones === 1 ? 'la lección' : `las ${d.lecciones} lecciones`} del curso`, x, y, 13, 'cuerpo', GRIS)
  const curso = caber(limpiar(d.curso), 'titulo', 23, 15, col)
  y += 3
  for (const l of curso.lineas) texto(l, x, (y += curso.s * 1.16), curso.s, 'titulo', AMBAR)

  texto('Terminado el', x, 500, 11, 'cuerpo', GRIS)
  texto(fechaLarga(d.terminado), x, 518, 15, 'titulo', PAPEL)
  texto('Folio', x + 220, 500, 11, 'cuerpo', GRIS)
  texto(folio(d.id), x + 220, 518, 15, 'titulo', PAPEL)
  texto('CriptoUNAM es una comunidad estudiantil independiente. Esta constancia reconoce tu avance en el curso;', x, 552, 8.6, 'cuerpo', GRIS)
  texto('no es un documento oficial de la UNAM ni tiene valor curricular.', x, 564, 8.6, 'cuerpo', GRIS)

  // QR sobre papel, con su margen en blanco para que cualquier cámara lo lea.
  const m = qr(enlaceConstancia(d.id))
  const mod = 3
  const lado = (m.length + 8) * mod
  const qx = w - 54 - lado
  const qy = 414
  r.push({ t: 'poly', p: placa(qx, qy, lado, lado, 10), c: '#ffffff' })
  m.forEach((fila, f) => {
    for (let c = 0; c < fila.length; c++) {
      if (!fila[c]) continue
      let fin = c
      while (fila[fin + 1]) fin++
      const X = qx + (c + 4) * mod
      const Y = qy + (f + 4) * mod
      const X2 = qx + (fin + 5) * mod
      r.push({ t: 'poly', p: [X, Y, X2, Y, X2, Y + mod, X, Y + mod], c: TINTA })
      c = fin
    }
  })
  const leyenda = 'Escanea para verificarla'
  texto(leyenda, qx + (lado - ancho(leyenda, 'cuerpo', 10)) / 2, qy + lado + 15, 10, 'cuerpo', PAPEL)
  return r
}
