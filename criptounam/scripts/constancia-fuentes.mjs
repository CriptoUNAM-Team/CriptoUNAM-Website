/**
 * Prepara lo que la constancia en PDF lleva incrustado: las dos tipografías
 * (OFL, en public/fonts) y el logo. Se corre solo si cambia alguno:
 *
 *   node scripts/constancia-fuentes.mjs
 *
 * Los binarios van en base64 dentro de un módulo para que la función de Vercel
 * no dependa de encontrar archivos sueltos en el servidor.
 */
import fs from 'node:fs'
import { inflateSync, deflateSync } from 'node:zlib'

const leer = (n) => fs.readFileSync(new URL(`../public/fonts/${n}.ttf`, import.meta.url))
// Los códigos 128 a 159 de Windows-1252 (en Latin-1 son de control); 0 = sin letra.
const ALTOS = [0x20ac, 0, 0x201a, 0x192, 0x201e, 0x2026, 0x2020, 0x2021, 0x2c6, 0x2030, 0x160, 0x2039, 0x152, 0, 0x17d, 0, 0, 0x2018, 0x2019, 0x201c, 0x201d, 0x2022, 0x2013, 0x2014, 0x2dc, 0x2122, 0x161, 0x203a, 0x153, 0, 0x17e, 0x178]
const unicode = (c) => (c >= 128 && c < 160 ? ALTOS[c - 128] : c)

function medidas(b) {
  const tablas = {}
  for (let i = 0; i < b.readUInt16BE(4); i++) {
    const o = 12 + i * 16
    tablas[b.toString('latin1', o, o + 4)] = b.readUInt32BE(o + 8)
  }
  if (!tablas.glyf) throw new Error('Se esperaba una fuente TrueType')
  const { head, hhea, hmtx, cmap } = tablas
  const em = b.readUInt16BE(head + 18)
  const n = b.readUInt16BE(hhea + 34)
  // Subtabla formato 4 (BMP).
  let sub = 0
  for (let i = 0; i < b.readUInt16BE(cmap + 2); i++) {
    const o = cmap + b.readUInt32BE(cmap + 4 + i * 8 + 4)
    if (b.readUInt16BE(o) === 4) sub = o
  }
  const seg = b.readUInt16BE(sub + 6) / 2
  const glifo = (u) => {
    for (let i = 0; i < seg; i++) {
      if (u > b.readUInt16BE(sub + 14 + i * 2)) continue
      const ini = b.readUInt16BE(sub + 16 + seg * 2 + i * 2)
      if (u < ini) return 0
      const delta = b.readUInt16BE(sub + 16 + seg * 4 + i * 2)
      const pr = sub + 16 + seg * 6 + i * 2
      const r = b.readUInt16BE(pr)
      if (!r) return (u + delta) & 0xffff
      const g = b.readUInt16BE(pr + r + (u - ini) * 2)
      return g ? (g + delta) & 0xffff : 0
    }
    return 0
  }
  const mil = (v) => Math.round((v * 1000) / em)
  const anchos = Array.from({ length: 224 }, (_, i) => {
    const g = glifo(unicode(i + 32))
    return g ? mil(b.readUInt16BE(hmtx + Math.min(g, n - 1) * 4)) : 0
  })
  return { anchos, caja: [0, 1, 2, 3].map((i) => mil(b.readInt16BE(head + 36 + i * 2))), sube: mil(b.readInt16BE(hhea + 4)), baja: mil(b.readInt16BE(hhea + 6)) }
}

/** PNG RGBA de 8 bits → RGB y alfa por separado, como los pide el PDF. */
function png(archivo) {
  const b = fs.readFileSync(archivo)
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20)
  if (b[24] !== 8 || b[25] !== 6) throw new Error('El logo debe ser PNG RGBA de 8 bits')
  const idat = []
  for (let o = 8; o < b.length; ) {
    const l = b.readUInt32BE(o)
    if (b.toString('latin1', o + 4, o + 8) === 'IDAT') idat.push(b.subarray(o + 8, o + 8 + l))
    o += l + 12
  }
  const crudo = inflateSync(Buffer.concat(idat)), px = Buffer.alloc(w * h * 4), f = w * 4
  for (let y = 0; y < h; y++)
    for (let x = 0; x < f; x++) {
      const a = x >= 4 ? px[y * f + x - 4] : 0, up = y ? px[(y - 1) * f + x] : 0, c = x >= 4 && y ? px[(y - 1) * f + x - 4] : 0
      const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c)
      const suma = [0, a, up, (a + up) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? up : c][crudo[y * (f + 1)]]
      px[y * f + x] = crudo[y * (f + 1) + 1 + x] + suma
    }
  const rgb = Buffer.alloc(w * h * 3), alfa = Buffer.alloc(w * h)
  for (let i = 0; i < w * h; i++) { px.copy(rgb, i * 3, i * 4, i * 4 + 3); alfa[i] = px[i * 4 + 3] }
  const z = (d) => deflateSync(d, { level: 9 }).toString('base64')
  return { w, h, rgb: z(rgb), alfa: z(alfa) }
}

const titulo = leer('Tektur-Medium'), cuerpo = leer('Outfit-Regular')
const m = { titulo: medidas(titulo), cuerpo: medidas(cuerpo) }
const nota = '// Generado por scripts/constancia-fuentes.mjs. No editar a mano.\n'
fs.writeFileSync(
  new URL('../src/constancia/anchos.ts', import.meta.url),
  `${nota}/** Ancho de cada letra (milésimas de em), del código 32 al 255 de Windows-1252. */\nexport const ANCHOS = ${JSON.stringify({ titulo: m.titulo.anchos, cuerpo: m.cuerpo.anchos })}\n`
)
const archivo = (b, x) => ({ largo: b.length, datos: deflateSync(b, { level: 9 }).toString('base64'), caja: x.caja, sube: x.sube, baja: x.baja })
fs.writeFileSync(
  new URL('../api/_lib/constanciaRecursos.ts', import.meta.url),
  `${nota}export const FUENTES = ${JSON.stringify({ titulo: archivo(titulo, m.titulo), cuerpo: archivo(cuerpo, m.cuerpo) })}\nexport const LOGO = ${JSON.stringify(png(new URL('../public/images/constancia-logo.png', import.meta.url)))}\n`
)
