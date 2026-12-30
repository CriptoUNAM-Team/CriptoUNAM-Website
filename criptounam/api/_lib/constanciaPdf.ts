/**
 * Constancia en PDF. Escribe el archivo directo, sin librerías: una hoja, dos
 * tipografías y el logo. El dibujo sale de `src/constancia/dibujo.ts`.
 */
import { deflateSync } from 'node:zlib'
import { ANCHOS } from '../../src/constancia/anchos.js'
import { codigo, dibujar, enlaceConstancia, folio, FONDO, HOJA, limpiar, type DatosConstancia, type Fuente } from '../../src/constancia/dibujo.js'
import { FUENTES, LOGO } from './constanciaRecursos.js'

const n = (v: number) => String(+v.toFixed(2))
const rgb = (hex: string) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255).toFixed(3)).join(' ')
const hexa = (v: string) => `<${[...v].map((c) => codigo(c).toString(16).padStart(2, '0')).join('')}>`
/** Texto de los metadatos en UTF-16, que admite acentos. */
const meta = (v: string) => `<feff${[...v].map((c) => c.charCodeAt(0).toString(16).padStart(4, '0')).join('')}>`

export function constanciaPdf(d: DatosConstancia): Buffer {
  const { w, h } = HOJA
  const opacidades = new Map<number, string>()
  const gs = (o = 1) => {
    if (!opacidades.has(o)) opacidades.set(o, `G${opacidades.size}`)
    return `/${opacidades.get(o)} gs`
  }
  const camino = (p: number[]) => {
    let s = ''
    for (let i = 0; i < p.length; i += 2) s += `${n(p[i])} ${n(h - p[i + 1])} ${i ? 'l' : 'm'} `
    return s
  }

  const c: string[] = ['/Fondo sh']
  for (const t of dibujar(d)) {
    if (t.t === 'poly') c.push(`${gs(t.o)} ${rgb(t.c)} rg ${camino(t.p)}h f`)
    else if (t.t === 'linea') c.push(`${gs(t.o)} ${rgb(t.c)} RG ${n(t.g)} w ${camino(t.p)}${t.cierra ? 'h ' : ''}S`)
    else if (t.t === 'logo') c.push(`q ${gs()} ${n(t.w)} 0 0 ${n(t.h)} ${n(t.x)} ${n(h - t.y - t.h)} cm /Logo Do Q`)
    else c.push(`${gs()} BT /${t.f} ${n(t.s)} Tf ${rgb(t.c)} rg ${n(t.x)} ${n(h - t.y)} Td ${hexa(t.v)} Tj ET`)
  }

  const objetos: Buffer[] = []
  const obj = (cuerpo: string, datos?: Buffer) => {
    objetos.push(datos ? Buffer.concat([Buffer.from(cuerpo + '\nstream\n', 'latin1'), datos, Buffer.from('\nendstream')]) : Buffer.from(cuerpo, 'latin1'))
    return `${objetos.length} 0 R`
  }

  const contenido = deflateSync(Buffer.from(c.join('\n'), 'latin1'))
  const rContenido = obj(`<</Length ${contenido.length}/Filter/FlateDecode>>`, contenido)

  const fuente = (f: Fuente) => {
    const { largo, datos, caja, sube, baja } = FUENTES[f]
    const z = Buffer.from(datos, 'base64')
    const nombre = f === 'titulo' ? 'Tektur-Medium' : 'Outfit-Regular'
    const archivo = obj(`<</Length ${z.length}/Length1 ${largo}/Filter/FlateDecode>>`, z)
    const desc = obj(`<</Type/FontDescriptor/FontName/${nombre}/Flags 32/FontBBox[${caja.join(' ')}]/ItalicAngle 0/Ascent ${sube}/Descent ${baja}/CapHeight 700/StemV 90/FontFile2 ${archivo}>>`)
    return obj(`<</Type/Font/Subtype/TrueType/BaseFont/${nombre}/Encoding/WinAnsiEncoding/FirstChar 32/LastChar 255/Widths[${ANCHOS[f].join(' ')}]/FontDescriptor ${desc}>>`)
  }
  const titulo = fuente('titulo')
  const cuerpo = fuente('cuerpo')

  const imagen = (color: string, z: Buffer, extra = '') =>
    obj(`<</Type/XObject/Subtype/Image/Width ${LOGO.w}/Height ${LOGO.h}/ColorSpace/${color}/BitsPerComponent 8/Filter/FlateDecode${extra}/Length ${z.length}>>`, z)
  const alfa = imagen('DeviceGray', Buffer.from(LOGO.alfa, 'base64'))
  const logo = imagen('DeviceRGB', Buffer.from(LOGO.rgb, 'base64'), `/SMask ${alfa}`)

  const url = enlaceConstancia(d.id)
  // La zona del QR también es un enlace, para quien lo abre en pantalla.
  const liga = obj(`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${w - 177} ${h - 556} ${w - 54} ${h - 414}]/A<</S/URI/URI(${url})>>>>`)
  const estados = [...opacidades].map(([o, k]) => `/${k}<</ca ${o}/CA ${o}>>`).join('')
  const fondo = `<</ShadingType 2/ColorSpace/DeviceRGB/Coords[0 ${h} 0 0]/Function<</FunctionType 2/Domain[0 1]/C0[${rgb(FONDO[0])}]/C1[${rgb(FONDO[1])}]/N 1>>>>`
  const paginas = `${objetos.length + 2} 0 R`
  const pagina = obj(
    `<</Type/Page/Parent ${paginas}/MediaBox[0 0 ${w} ${h}]/Contents ${rContenido}/Annots[${liga}]/Resources<</Font<</titulo ${titulo}/cuerpo ${cuerpo}>>/XObject<</Logo ${logo}>>/Shading<</Fondo ${fondo}>>/ExtGState<<${estados}>>>>>>`
  )
  obj(`<</Type/Pages/Kids[${pagina}]/Count 1>>`)
  const raiz = obj(`<</Type/Catalog/Pages ${paginas}/Lang(es-MX)/ViewerPreferences<</DisplayDocTitle true>>>>`)
  const info = obj(`<</Title ${meta(`Constancia ${folio(d.id)} · ${limpiar(d.nombre)}`)}/Author ${meta('CriptoUNAM')}/Subject ${meta(limpiar(d.curso))}>>`)

  const partes: Buffer[] = [Buffer.from('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', 'latin1')]
  let pos = partes[0].length
  const tabla: number[] = []
  objetos.forEach((o, i) => {
    tabla.push(pos)
    const b = Buffer.concat([Buffer.from(`${i + 1} 0 obj\n`), o, Buffer.from('\nendobj\n')])
    partes.push(b)
    pos += b.length
  })
  partes.push(
    Buffer.from(
      `xref\n0 ${tabla.length + 1}\n0000000000 65535 f \n${tabla.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${tabla.length + 1}/Root ${raiz}/Info ${info}>>\nstartxref\n${pos}\n%%EOF\n`
    )
  )
  return Buffer.concat(partes)
}
