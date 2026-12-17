/**
 * Encabezados de los correos: premios de la rifa (CriptoUNAM × Claude / Bitget),
 * bienvenida y newsletter semanal.
 *
 *   node correo-encabezados.mjs
 *
 * Dibuja con los mismos monitos pixel y el azul de la web y guarda los PNG
 * (600×240 a 2×) en criptounam/public/images/correo/. Las plantillas de
 * api/_lib/email/templates.ts los enlazan desde criptounam.xyz/images/correo.
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { PERSONA_A, PERSONA_B, PUB } from './lib/plantillas.mjs'
import { buscarChrome } from './lib/render.mjs'

const AQUI = path.dirname(new URL(import.meta.url).pathname)
const SALIDA = path.join(PUB, 'images/correo')
const W = 600
const H = 240

const PAPEL = '#c9d5e6'
const AMBAR = '#e9af3c'

const b64 = (archivo, cambios = []) => {
  let s = fs.readFileSync(archivo, 'utf8')
  for (const [a, b] of cambios) s = s.replaceAll(a, b)
  return `data:image/svg+xml;base64,${Buffer.from(s).toString('base64')}`
}
const EMBLEMA = `data:image/png;base64,${fs.readFileSync(path.join(PUB, 'images/emblema-criptounam.png')).toString('base64')}`
const BITGET = b64(path.join(PUB, 'images/trading/bitget-logo.svg'))
// Solo el símbolo de Bitget (las dos flechas), recortando el viewBox del logo completo; en el cian de la marca.
const BITGET_SIMBOLO = b64(path.join(PUB, 'images/trading/bitget-logo.svg'), [['viewBox="0 0 512 155"', 'viewBox="-2 -2 126 133"'], ['#FFFFFF', '#00F0FF']])
// Logo de Claude (Wikimedia Commons): la palabra va en claro sobre el azul.
const CLAUDE = b64(path.join(AQUI, 'assets/claude-logo.svg'), [['#0f0f0d', '#ecf7ff']])
const CHISPA = b64(path.join(AQUI, 'assets/claude-simbolo.svg'))


/** Tres bloques encadenados para el semanal: la "cadena" de bloques en pixel. */
function cadena(cx, y) {
  const t = 5
  const B = ['AAAAAAA', 'A#####A', 'A#A#A#A', 'A#####A', 'A#A#A#A', 'A#####A', 'AAAAAAA']
  const ancho = 7 * t
  const sep = 14
  const total = 3 * ancho + 2 * sep
  let r = ''
  for (let i = 0; i < 3; i++) {
    const x = cx - total / 2 + i * (ancho + sep)
    r += bitmap(B, x, y, t, { cuerpo: '#16233A', acento: AMBAR })
    if (i < 2) r += `<rect x="${x + ancho}" y="${y + 3 * t}" width="${sep}" height="${t}" fill="${AMBAR}" opacity=".8"/>`
  }
  return r
}

/** Un bitmap como rects SVG. '#' y '1' = cuerpo, 'A' = acento ámbar. */
function bitmap(filas, x, y, px, { cuerpo = PAPEL, acento = AMBAR, espejo = false } = {}) {
  let r = ''
  filas.forEach((fila, j) => {
    ;[...fila].forEach((c, i) => {
      if (c === '.') return
      const col = c === 'A' ? acento : cuerpo
      const xi = espejo ? fila.length - 1 - i : i
      r += `<rect x="${x + xi * px}" y="${y + j * px}" width="${px}" height="${px}" fill="${col}"/>`
    })
  })
  return r
}

/** Fila de monitos caminando sobre el piso, con el premio flotando al centro. */
function multitud(socio) {
  const px = 4
  const piso = H - 18
  const xs = [34, 92, 150, 208, 266, 334, 392, 450, 508, 556]
  let s = ''
  xs.forEach((x, i) => {
    const bm = i % 2 ? PERSONA_B : PERSONA_A
    const lejos = i === 0 || i === xs.length - 1
    s += `<g opacity="${lejos ? 0.55 : 0.92}">${bitmap(bm, x, piso - bm.length * px, px, { espejo: i >= 5, acento: i % 3 === 0 ? AMBAR : PAPEL })}</g>`
  })
  if (socio === 'semanal') {
    s += cadena(W / 2, piso - 14 * px - 58)
  } else if (socio === 'bienvenida') {
    // Sin objeto flotante: el halo y los monitos bastan.
  } else if (socio === 'claude') {
    s += `<image href="${CHISPA}" x="${W / 2 - 24}" y="${piso - 14 * px - 64}" width="48" height="48"/>`
  } else {
    s += `<image href="${BITGET_SIMBOLO}" x="${W / 2 - 29}" y="${piso - 14 * px - 66}" width="58" height="60"/>`
  }
  return s
}

function html(socio) {
  const propio = socio === 'semanal' || socio === 'bienvenida'
  const logo =
    socio === 'claude'
      ? `<img src="${CLAUDE}" style="height:30px">`
      : `<img src="${BITGET}" style="height:26px">`
  const lema = socio === 'semanal' ? 'NEWSLETTER SEMANAL' : 'BIENVENIDA'
  const par = propio
    ? `<div class="par col"><div class="cu"><img src="${EMBLEMA}">CRIPTOUNAM</div><span class="lema">${lema}</span></div>`
    : `<div class="par"><div class="cu"><img src="${EMBLEMA}">CRIPTOUNAM</div><span class="x">×</span>${logo}</div>`
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden}
  body{position:relative;font-family:'Arial Black',Arial,sans-serif;
    background:linear-gradient(180deg,#284674 0%,#204479 18%,#16233A 62%,#0D1620 100%)}
  .rejilla{position:absolute;inset:0;
    background-image:linear-gradient(rgba(56,112,189,.16) 1px,transparent 1px),linear-gradient(90deg,rgba(56,112,189,.16) 1px,transparent 1px);
    background-size:24px 24px;-webkit-mask-image:linear-gradient(180deg,#000 0%,rgba(0,0,0,.35) 100%)}
  .halo{position:absolute;left:50%;top:92px;width:420px;height:200px;transform:translateX(-50%);
    background:radial-gradient(ellipse at center,rgba(233,175,60,.26),rgba(233,175,60,0) 62%)}
  .piso{position:absolute;left:0;right:0;bottom:17px;height:1px;background:linear-gradient(90deg,transparent,rgba(233,175,60,.7),transparent)}
  .par{position:absolute;left:0;right:0;top:30px;display:flex;align-items:center;justify-content:center;gap:16px}
  .cu{display:flex;align-items:center;gap:9px;color:#ecf7ff;font-size:17px;letter-spacing:3px}
  .cu img{height:40px}
  .x{color:${AMBAR};font-size:22px;font-family:Arial,sans-serif}
  .col{flex-direction:column;gap:8px;top:24px}
  .lema{color:${AMBAR};font-family:'Courier New',monospace;font-weight:bold;font-size:13px;letter-spacing:5px}
  svg{position:absolute;left:0;top:0}
</style></head><body>
  <div class="rejilla"></div><div class="halo"></div><div class="piso"></div>
  ${par}
  <svg width="${W}" height="${H}" shape-rendering="crispEdges">${multitud(socio)}</svg>
</body></html>`
}

fs.mkdirSync(SALIDA, { recursive: true })
const chrome = buscarChrome()
if (!chrome) throw new Error('No encontré Chrome de Playwright (o pon CHROME=ruta)')
const tmp = fs.mkdtempSync(path.join(fs.realpathSync(process.env.TMPDIR || '/tmp'), 'correo-'))
for (const socio of ['claude', 'bitget', 'semanal', 'bienvenida']) {
  const f = path.join(tmp, `${socio}.html`)
  fs.writeFileSync(f, html(socio))
  const nombre = socio === 'semanal' || socio === 'bienvenida' ? socio : `premio-${socio}`
  const png = path.join(SALIDA, `${nombre}.png`)
  // Chrome escribe en la carpeta temporal y de ahí se copia al proyecto.
  const captura = path.join(tmp, `${socio}.png`)
  try {
    execFileSync(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=2', `--window-size=${W},${H}`, `--screenshot=${captura}`, `file://${f}`], { stdio: 'ignore' })
  } catch {
    // Chrome a veces sale con código ≠ 0 (llavero de macOS) aunque sí guardó la captura.
  }
  if (!fs.existsSync(captura)) throw new Error(`Chrome no generó ${socio}.png`)
  fs.copyFileSync(captura, png)
  console.log('✓', path.relative(process.cwd(), png))
}
