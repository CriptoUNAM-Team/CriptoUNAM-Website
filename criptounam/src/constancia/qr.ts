/**
 * QR versión 4, corrección L, modo byte: hasta 78 caracteres, justo lo que mide
 * el enlace de una constancia. Fijo a ese tamaño para no traer una librería.
 */
const N = 33
const DATOS = 80
const EC = 20

const EXP: number[] = []
const LOG: number[] = []
for (let i = 0, x = 1; i < 255; i++) {
  EXP[i] = x
  LOG[x] = i
  x = (x << 1) ^ (x & 0x80 ? 0x11d : 0)
}
const por = (a: number, b: number) => (a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0)

function correccion(datos: number[]): number[] {
  let g = [1]
  for (let i = 0; i < EC; i++) {
    const s = [...g, 0]
    g.forEach((c, j) => (s[j + 1] ^= por(c, EXP[i])))
    g = s
  }
  const r = [...datos, ...Array(EC).fill(0)]
  for (let i = 0; i < datos.length; i++) {
    const f = r[i]
    if (f) g.forEach((c, j) => (r[i + j] ^= por(c, f)))
  }
  return r.slice(datos.length)
}

/** Matriz de módulos: `true` es oscuro. */
export function qr(texto: string): boolean[][] {
  const bytes = [...new TextEncoder().encode(texto)]
  if (bytes.length > 78) throw new Error('El enlace no cabe en el QR')
  let bits = '0100' + bytes.length.toString(2).padStart(8, '0') + bytes.map((b) => b.toString(2).padStart(8, '0')).join('') + '0000'
  bits = bits.slice(0, DATOS * 8)
  bits += '0'.repeat((8 - (bits.length % 8)) % 8)
  const datos = bits.match(/.{8}/g)!.map((b) => parseInt(b, 2))
  for (let i = 0; datos.length < DATOS; i++) datos.push(i % 2 ? 0x11 : 0xec)
  const flujo = [...datos, ...correccion(datos)].map((b) => b.toString(2).padStart(8, '0')).join('')

  const m: (boolean | null)[][] = Array.from({ length: N }, () => Array(N).fill(null))
  const pon = (f: number, c: number, v: boolean) => {
    if (f >= 0 && c >= 0 && f < N && c < N) m[f][c] = v
  }
  for (const [f0, c0] of [[0, 0], [0, N - 7], [N - 7, 0]])
    for (let f = -1; f < 8; f++)
      for (let c = -1; c < 8; c++) {
        const d = Math.max(Math.abs(f - 3), Math.abs(c - 3))
        pon(f0 + f, c0 + c, d !== 2 && d < 4)
      }
  for (let f = -2; f < 3; f++) for (let c = -2; c < 3; c++) pon(26 + f, 26 + c, Math.max(Math.abs(f), Math.abs(c)) !== 1)
  for (let i = 8; i < N - 8; i++) m[6][i] = m[i][6] = i % 2 === 0

  // Formato: nivel L (01) y máscara 0, con su BCH.
  let r = 0b01000 << 10
  for (let i = 14; i >= 10; i--) if ((r >> i) & 1) r ^= 0x537 << (i - 10)
  const formato = ((0b01000 << 10) | r) ^ 0x5412
  for (let i = 0; i < 15; i++) {
    const v = ((formato >> i) & 1) === 1
    pon(i < 6 ? i : i < 8 ? i + 1 : N - 15 + i, 8, v)
    pon(8, i < 8 ? N - 1 - i : i === 8 ? 7 : 14 - i, v)
  }
  m[N - 8][8] = true

  let k = 0
  let sube = true
  for (let c = N - 1; c > 0; c -= 2) {
    if (c === 6) c--
    for (let i = 0; i < N; i++) {
      const f = sube ? N - 1 - i : i
      for (const x of [c, c - 1]) {
        if (m[f][x] !== null) continue
        m[f][x] = (flujo[k++] === '1') !== ((f + x) % 2 === 0)
      }
    }
    sube = !sube
  }
  return m as boolean[][]
}
