/**
 * Plantillas de las láminas. Cada una recibe `datos` y devuelve
 * `{ html, escena }`: el HTML pone fondo y textos, `escena` (opcional) es la
 * configuración 3D que lee lib/escena.js.
 *
 * Capas: .fondo → .detras (p. ej. una cifra gigante) → canvas 3D → .frente.
 *
 * Dos líneas gráficas:
 *   b*  Bitget × CriptoUNAM: plata, blanco y cian; grotesca pesada.
 *   c*  CriptoUNAM: negro, ámbar y retícula azul; Chakra Petch y mono.
 */
import fs from 'node:fs'
import path from 'node:path'
import QRCode from 'qrcode'

export const PUB = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../../criptounam/public')

const BITGET_SVG = fs.readFileSync(path.join(PUB, 'images/trading/bitget-logo.svg'), 'utf8')
const bitget = (color) => `data:image/svg+xml;base64,${Buffer.from(BITGET_SVG.replaceAll('#FFFFFF', color)).toString('base64')}`
const EMBLEMA = '/pub/images/emblema-criptounam.png'
const MARCA = '/pub/images/logo-criptounam-marca.png'
/** El logo completo (circuitos + CRIPTOUNAM / COMUNIDAD WEB 3.0) en negro de una tinta, para fondos claros junto al logo negro de Bitget. */
const MARCA_TINTA = '/assets/logo-criptounam-negro.png'
/** La misma, a color (circuitos ámbar), para la variante a color de la alianza. */
const MARCA_COLOR = '/assets/logo-criptounam-tinta.png'
const PUMA = 'img:/pub/images/puma-token-v2.png'

const CIAN = '#45B4CF'
const TINTA = '#15181C'
const AMBAR = '#E9AF3C'

/** Pixeles → coordenadas de escena (10 unidades de ancho, origen al centro). */
const mundo = (w, h) => ({ x: (px) => ((px - w / 2) / w) * 10, y: (py) => ((h / 2 - py) / w) * 10 })

const qr = (texto, oscuro = TINTA) =>
  QRCode.toString(texto, { type: 'svg', errorCorrectionLevel: 'M', margin: 0, color: { dark: oscuro, light: '#ffffff' } })

/* ---- Página base -------------------------------------------------------- */

const FUENTES = [
  'inter/400', 'inter/500', 'inter/600', 'inter/700', 'inter/800', 'inter/900',
  'chakra-petch/500', 'chakra-petch/600', 'chakra-petch/700',
  'jetbrains-mono/400', 'jetbrains-mono/700',
].map((f) => `<link rel="stylesheet" href="/node_modules/@fontsource/${f}.css">`).join('')

const BASE = `
*{box-sizing:border-box;margin:0;padding:0}
body{width:var(--w);height:var(--h);overflow:hidden;-webkit-font-smoothing:antialiased}
.lienzo{position:relative;width:100%;height:100%;overflow:hidden}
.fondo,.detras,.frente{position:absolute;inset:0}
.detras{z-index:1}.frente{z-index:3}
#escena{position:absolute;inset:0;width:100%;height:100%;z-index:2;display:block}
.abs{position:absolute}
`

export function pagina({ w, h, css = '', fondo = '', detras = '', frente = '', escena = null, clase = '' }) {
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">${FUENTES}
<script type="importmap">{"imports":{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}</script>
<style>:root{--w:${w}px;--h:${h}px}${BASE}${css}</style></head>
<body><div class="lienzo ${clase}">
<div class="fondo">${fondo}</div><div class="detras">${detras}</div>
${escena ? '<canvas id="escena"></canvas>' : ''}
<div class="frente">${frente}</div></div>
${escena ? `<script>window.ESCENA=${JSON.stringify({ ancho: w, alto: h, ...escena })}</script><script type="module" src="/lib/escena.js"></script>` : ''}
</body></html>`
}

/* =========================================================================
   LÍNEA BITGET × CRIPTOUNAM
   ========================================================================= */

const B_CSS = `
.lienzo{font-family:Inter,system-ui,sans-serif;color:${TINTA};background:radial-gradient(ellipse 85% 60% at 50% 36%,#fff 0%,#eef1f4 55%,#dde3e8 100%)}
.h{font-weight:800;letter-spacing:-.04em;line-height:.98}
.cian{color:${CIAN}}
.cifra{font-weight:800;letter-spacing:-.065em;line-height:.8;background:linear-gradient(180deg,#38a7c4 0%,#5cc3dc 55%,#b3e7f3 100%);-webkit-background-clip:text;color:transparent}
.rayo{position:absolute;top:-40px;width:2px;transform-origin:top;background:linear-gradient(180deg,rgba(255,255,255,0),rgba(120,220,245,.85) 60%,rgba(255,255,255,0))}
.dato p{border-left:3px solid ${TINTA};padding-left:12px;font-size:27px;font-weight:500;color:#3a4048}
.dato b{display:block;margin-top:10px;font-size:56px;font-weight:800;letter-spacing:-.03em}
.dato b small{font-size:26px}
.pildora{padding:22px 42px;border-radius:0 60px 60px 0;background:linear-gradient(90deg,#55bfd9,#8dd8ea);color:#fff;font-size:38px;font-weight:700;letter-spacing:-.01em}
.rasgos{display:flex;gap:20px;justify-content:center}
.rasgos div{padding:20px 26px;border:2px solid rgba(69,180,207,.45);border-radius:10px;background:rgba(220,240,247,.6);font-size:27px;font-weight:600;color:#2a3038;display:flex;align-items:center;gap:12px;backdrop-filter:blur(6px)}
.rasgos i{width:28px;height:28px;border-radius:50%;border:2.5px solid ${CIAN}}
.linea{text-align:center;font-size:30px;color:#3a4048}
.linea::before,.linea::after{content:'';display:inline-block;width:110px;height:1.5px;background:#7b838c;vertical-align:middle;margin:0 24px}
.firma{display:flex;align-items:center;gap:14px}
.firma img{height:54px}.firma .bg{height:30px}
.firma b{font-size:25px;font-weight:800;letter-spacing:-.02em}.firma span{font-size:22px;opacity:.5}
.vidrio{display:grid;grid-template-columns:200px 1fr;align-items:center;gap:26px;padding:34px 36px;border-radius:20px;background:rgba(255,255,255,.66);border:1.5px solid #fff;box-shadow:0 10px 30px rgba(70,90,110,.12),0 0 0 1px rgba(69,180,207,.25),inset 0 0 30px rgba(130,215,240,.18);backdrop-filter:blur(10px)}
.vidrio .cuando{font-size:26px;font-weight:800;color:${CIAN};line-height:1.1}
.vidrio h3{font-size:34px;font-weight:800;letter-spacing:-.025em;line-height:1.08}
.vidrio p{margin-top:6px;font-size:23px;color:#4a525c;line-height:1.3}
.qr-caja{background:#fff;border-radius:24px;padding:30px;box-shadow:0 16px 34px rgba(60,80,100,.22),inset 0 0 0 2px #eef1f3}
.qr-caja svg{display:block;width:100%;height:100%}
.oscuro{background:#000;color:#fff}
.oscuro::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:.18;z-index:4;background-image:radial-gradient(rgba(255,255,255,.5) .6px,transparent .7px);background-size:5px 5px}
.lente{position:absolute;top:50%;border-radius:50%;transform:translateY(-50%);background:radial-gradient(circle at 50% 50%,#05080c 0%,#070b11 62%,#0b1420 82%,#10202e 100%)}
.lente::before{content:'';position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 0 0 1.5px rgba(190,235,255,.25)}
.lente--a{box-shadow:inset 26px -6px 40px -14px rgba(120,210,255,.85),inset 6px 0 10px -4px rgba(220,245,255,.9),inset -10px 0 30px -18px rgba(60,140,220,.6)}
.lente--b{box-shadow:inset -26px 6px 40px -14px rgba(120,210,255,.85),inset -6px 0 10px -4px rgba(220,245,255,.9),inset 10px 0 30px -18px rgba(60,140,220,.6)}
`

const rayos = (xs) => xs.map(([x, h, r]) => `<i class="rayo" style="left:${x}px;height:${h}px;transform:rotate(${r}deg)"></i>`).join('')
const logoBitget = (pos, alto = 40) => `<img class="abs" src="${bitget(TINTA)}" style="${pos};height:${alto}px">`
/** Sello de las dos marcas: va en todas las láminas de Bitget. */
const selloB = (pos, alto = 50) => `<div class="firma abs" style="${pos}"><img src="${EMBLEMA}" style="height:${alto}px"><b>CriptoUNAM</b><span>×</span><img class="bg" src="${bitget(TINTA)}" style="height:${alto * 0.56}px"></div>`
const firmaB = (pos) => `<div class="firma abs" style="${pos}"><img src="${EMBLEMA}"><b>CriptoUNAM</b><span>×</span><img class="bg" src="${bitget(TINTA)}"></div>`

/** Pilas al pie: un horizonte de monedas, de más alta al centro a más bajas a los lados. */
const horizonte = (escala = 1, cara = 'texto:₿|0.55') => [
  { x: -4.3, z: 0.6, n: Math.round(8 * escala), r: 1.15 },
  { x: -2.1, z: -1.4, n: Math.round(13 * escala), r: 0.95 },
  { x: 0.1, z: 0.6, n: Math.round(20 * escala), r: 1.15, cara },
  { x: 2.4, z: -1.2, n: Math.round(11 * escala), r: 1 },
  { x: 4.4, z: 0.9, n: Math.round(7 * escala), r: 1.2 },
  { x: -2.6, z: 2.6, n: Math.round(3 * escala), r: 1.35 },
  { x: 2.6, z: 2.8, n: Math.round(2 * escala) || 1, r: 1.3 },
]

/** Anuncio de alianza: dos lentes que se cruzan (sin 3D). */
export function bAlianza({ w = 1080, h = 1350, rotulo = 'ALIANZA 2027' }) {
  const d = Math.min(h * 0.86, w * 0.53)
  const cruce = d * 0.12
  const xa = w / 2 - d + cruce
  const xb = w / 2 - cruce
  const lh = d * 0.17
  return {
    html: pagina({
      w, h, css: B_CSS, clase: 'oscuro',
      frente: `
      <div class="lente lente--a" style="left:${xa}px;width:${d}px;height:${d}px"></div>
      <div class="lente lente--b" style="left:${xb}px;width:${d}px;height:${d}px;mix-blend-mode:screen"></div>
      <img class="abs" src="${MARCA}" style="left:${xa + d * 0.47 - lh * 1.5 * 1.046}px;top:${h / 2 - lh * 0.75}px;height:${lh * 1.5}px">
      <img class="abs" src="${bitget('#ffffff')}" style="left:${xb + d * 0.53 - lh * 0.75 * 1.68}px;top:${h / 2 - lh * 0.375}px;height:${lh * 0.75}px">
      <p class="abs" style="left:0;right:0;bottom:${h * 0.05}px;text-align:center;font-size:${h * 0.022}px;letter-spacing:.42em;font-weight:600;color:rgba(255,255,255,.7)">${rotulo}</p>`,
    }),
  }
}

/** Cifra gigante detrás de pilas de monedas (estilo "200M"). */
export function bCifra({ w = 1080, h = 1350, titulo, cifra, tamCifra = 470, datos = [], cara }) {
  return {
    html: pagina({
      w, h, css: B_CSS,
      fondo: rayos([[160, 900, 8], [430, 700, -4], [790, 820, 6], [1000, 600, -10]]),
      detras: `<div class="cifra abs" style="left:46px;top:230px;font-size:${tamCifra}px">${cifra}</div>`,
      frente: `
        <h1 class="h abs" style="left:64px;top:150px;font-size:62px">${titulo}</h1>
        ${datos.map((d, i) => `<div class="dato abs" style="left:${64 + i * 500}px;top:1150px"><p>${d.k}</p><b>${d.v}${d.s ? ` <small>${d.s}</small>` : ''}</b></div>`).join('')}
        ${selloB('right:60px;top:70px')}`,
      escena: { tema: 'plata', piso: -2.9, inclinacion: 14, niebla: { n: 30 }, pilas: horizonte(1, cara) },
    }),
  }
}

/** Moneda protagonista con cinta, titular abajo y tres rasgos (estilo "Super Earn"). */
export function bMoneda({ w = 1080, h = 1350, pildora, glifo = 'API|0.34', linea, titular, rasgos = [] }) {
  const m = mundo(w, h)
  return {
    html: pagina({
      w, h, css: B_CSS,
      fondo: rayos([[150, 760, 7], [940, 700, -8]]),
      detras: `<svg class="abs" style="left:0;top:330px" width="1080" height="420" viewBox="0 0 1080 420">
          <defs><linearGradient id="cinta" x1="0" x2="1"><stop offset="0" stop-color="#5cc3dc"/><stop offset=".5" stop-color="#a3e0ee"/><stop offset="1" stop-color="#3fa9c6"/></linearGradient></defs>
          <path d="M-20 300 C 180 120, 320 360, 520 230 S 860 40, 1100 150 L 1100 200 C 860 100, 700 300, 520 290 S 170 190, -20 350 Z" fill="url(#cinta)" opacity=".92"/></svg>`,
      frente: `
        <div class="pildora abs" style="left:0;top:70px">${pildora}</div>
        ${selloB('right:56px;top:80px')}
        <p class="linea abs" style="left:0;right:0;top:1000px">${linea}</p>
        <h1 class="h abs" style="left:0;right:0;top:1058px;text-align:center;font-size:104px">${titular}</h1>
        <div class="rasgos abs" style="left:40px;right:40px;top:1210px">${rasgos.map((r) => `<div><i></i>${r}</div>`).join('')}</div>`,
      escena: {
        tema: 'plata', piso: -2.7, inclinacion: 12,
        monedas: [{ x: m.x(540), y: m.y(470), z: 0, r: 2.05, cara: `texto:${glifo}`, ry: -24, rz: -5 }],
        pilas: [
          { x: -3.6, z: 0, n: 6, r: 0.8 }, { x: -2, z: -0.8, n: 10, r: 0.85 }, { x: -0.2, z: 0, n: 8, r: 0.9 },
          { x: 1.6, z: -0.6, n: 11, r: 0.85 }, { x: 3.3, z: 0.1, n: 7, r: 0.8 },
        ],
        niebla: { n: 16, opacidad: 0.5 },
      },
    }),
  }
}

/** Título centrado, losa 3D y QR encima (estilo "Keep Your Custodian"). */
export async function bQR({ w = 1080, h = 1350, titulo, sub, link, textoLink }) {
  const svg = await qr(link)
  const m = mundo(w, h)
  const lado = 560
  const cx = 540
  const cy = 860
  return {
    html: pagina({
      w, h, css: B_CSS,
      fondo: rayos([[130, 700, 6], [960, 650, -6]]),
      frente: `
        <h1 class="h abs" style="left:0;right:0;top:86px;text-align:center;font-size:84px">${titulo}</h1>
        <div class="abs" style="left:430px;top:298px;width:220px;height:7px;background:${CIAN}"></div>
        <p class="abs" style="left:110px;right:110px;top:342px;text-align:center;font-size:31px;line-height:1.35;color:#2a3038">${sub}</p>
        <div class="qr-caja abs" style="left:${cx - lado * 0.39}px;top:${cy - lado * 0.39}px;width:${lado * 0.78}px;height:${lado * 0.78}px">${svg}</div>
        <p class="abs" style="left:0;right:0;top:1178px;text-align:center;font-size:28px;font-weight:600;color:${CIAN}">${textoLink}</p>
        ${firmaB('left:0;right:0;justify-content:center;top:1238px')}`,
      escena: {
        tema: 'plata', inclinacion: 0, piso: -6, sinPiso: true,
        losa: { x: m.x(cx), y: m.y(cy), z: -0.4, w: (lado / w) * 10, h: (lado / w) * 10, d: 0.5 },
        monedas: [
          { x: m.x(170), y: m.y(980), z: 0.6, r: 0.78, cara: 'texto:₿|0.55', ry: 28, rz: -12 },
          { x: m.x(930), y: m.y(850), z: 0.5, r: 0.66, cara: 'texto:₮|0.55', ry: -30, rz: 10 },
          { x: m.x(890), y: m.y(1060), z: 0.8, r: 0.5, cara: 'texto:Ξ|0.55', ry: -20, rz: -8 },
        ],
      },
    }),
  }
}

/** Lista de eventos en tarjetas de vidrio, con monedas al pie. */
export function bLista({ w = 1080, h = 1350, titulo, sub, items }) {
  return {
    html: pagina({
      w, h, css: B_CSS,
      fondo: rayos([[200, 800, 5], [880, 760, -7]]),
      frente: `
        <h1 class="h abs" style="left:64px;top:140px;font-size:96px">${titulo}</h1>
        <p class="abs" style="left:66px;top:258px;font-size:34px;color:#3a4048">${sub}</p>
        ${selloB('right:60px;top:40px', 44)}
        <div class="abs" style="left:64px;right:64px;top:350px;display:flex;flex-direction:column;gap:26px">
          ${items.map((e) => `<div class="vidrio"><div class="cuando">${e.cuando}</div><div><h3>${e.t}</h3><p>${e.d}</p></div></div>`).join('')}
        </div>`,
      escena: {
        tema: 'plata', piso: -5.2, inclinacion: 10, niebla: { n: 10, opacidad: 0.6 },
        pilas: [{ x: 2.2, z: 0.4, n: 5, r: 0.75 }, { x: 3.4, z: -0.5, n: 9, r: 0.85 }, { x: 4.5, z: 0.6, n: 4, r: 0.7 }],
      },
    }),
  }
}

/** Titular arriba y tres monedas de pie sobre un pedestal (estilo "Bitget Onchain"). */
export function bPedestal({ w = 1080, h = 1350, kicker, titulo, sub, glifos = ['₿', 'Ξ', '₮'], notas = [] }) {
  return {
    html: pagina({
      w, h, css: B_CSS + `.nota{position:absolute;top:1172px;width:300px;text-align:center}.nota b{display:block;font-size:30px;font-weight:800;letter-spacing:-.02em}.nota span{display:block;margin-top:6px;font-size:22px;color:#4a525c;line-height:1.3}`,
      fondo: `<div class="abs" style="left:-10%;right:-10%;top:380px;height:560px;border-radius:50%;border:2px solid rgba(255,255,255,.9);box-shadow:0 0 0 30px rgba(255,255,255,.35),inset 0 0 80px rgba(255,255,255,.9)"></div>`,
      frente: `
        ${kicker ? `<p class="abs" style="left:66px;top:56px;font-size:26px;font-weight:700;letter-spacing:.18em;color:${CIAN}">${kicker}</p>` : ''}
        <h1 class="h abs" style="left:64px;top:112px;font-size:96px;width:880px">${titulo}</h1>
        <p class="abs" style="left:66px;top:${titulo.includes('<br') ? 330 : 230}px;font-size:36px;line-height:1.3;color:#2a3038;width:760px">${sub}</p>
        ${selloB('right:60px;top:40px', 44)}
        ${notas.map((n, i) => `<div class="nota" style="left:${90 + i * 315}px"><b>${n.t}</b><span>${n.d}</span></div>`).join('')}`,
      escena: {
        tema: 'plata', piso: -3, inclinacion: 14,
        pedestal: { r: 4.6, alto: 0.6, z: -0.6 },
        monedas: glifos.map((g, i) => ({ x: (i - 1) * 3.05, y: -1.05, z: i === 1 ? 0.7 : -0.3, r: 1.3, cara: `texto:${g.includes('|') ? g : `${g}|0.55`}`, ry: (i - 1) * -28 })),
      },
    }),
  }
}

/** Rayas verticales de luz (estilo "Bitget Wallet × …"): deterministas, sin azar. */
function rayasPlata(w, h) {
  let s = 11
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  let x = 0
  const out = []
  while (x < w) {
    const a = 1 + r() * 7
    const t = x / w
    const tipo = r()
    const blanca = tipo > 0.45
    const op = blanca ? 0.45 + r() * 0.5 : tipo > 0.2 ? 0.25 + r() * 0.3 : 0.18 + r() * 0.22
    const color = blanca ? '255,255,255' : tipo > 0.2 ? '110,200,228' : '104,118,130'
    const top = r() * 30
    out.push(`<i style="left:${x.toFixed(1)}px;width:${a.toFixed(1)}px;background:linear-gradient(180deg,rgba(${color},0) ${top}%,rgba(${color},${op.toFixed(2)}) 50%,rgba(${color},0) ${100 - r() * 30}%)"></i>`)
    x += a + r() * 14
  }
  return out.join('')
}

/** Alianza sobre plata: los dos logos al centro, sin lentes, con rayas de luz. */
export function bAlianzaPlata({ w = 1080, h = 1350, rotulo = 'Alianza 2027', sub = 'Talleres · Torneo de trading · Comunidad UNAM', marca = 'negro' }) {
  const u = Math.min(w, h * 1.25) / 1080
  return {
    html: pagina({
      w, h, css: B_CSS + `
.plata{background:linear-gradient(100deg,#9fabb5 0%,#c3cbd2 30%,#e4e9ed 62%,#f8fafb 100%)}
.rayas i{position:absolute;top:0;bottom:0}
.velo{position:absolute;inset:0;background:radial-gradient(60% 45% at 50% 48%,rgba(255,255,255,.55),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.25),transparent 30%,transparent 70%,rgba(160,172,182,.25))}
.par{position:absolute;left:0;right:0;top:50%;transform:translateY(-72%);display:flex;align-items:center;justify-content:center;gap:${46 * u}px}
.cu{height:${170 * u}px;filter:drop-shadow(0 6px 14px rgba(40,60,80,.18))}
.bg-principal{height:${118 * u}px}
.x{font-size:${70 * u}px;font-weight:300;color:${TINTA};opacity:.85}
`,
      clase: 'plata',
      fondo: `<div class="rayas abs" style="inset:0">${rayasPlata(w, h)}</div><div class="velo"></div>`,
      frente: `
        <div class="par"><img class="bg-principal" src="${bitget(TINTA)}" alt="Bitget"><span class="x">×</span><img class="cu" src="${marca === 'color' ? MARCA_COLOR : MARCA_TINTA}" alt="CriptoUNAM"></div>
        <p class="abs" style="left:0;right:0;top:${h / 2 + 120 * u}px;text-align:center;font-size:${62 * u}px;font-weight:500;letter-spacing:-.02em;color:${TINTA}">${rotulo}</p>
        <p class="abs" style="left:0;right:0;bottom:${h * 0.06}px;text-align:center;font-size:${24 * u}px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:rgba(21,24,28,.55)">${sub}</p>`,
    }),
  }
}


/* =========================================================================
   LÍNEA CRIPTOUNAM
   Tres tonos de la marca que rotan en el feed (ver plan-marketing.md):
     azul    el degradado de la web, texto claro, cifras en ámbar
     dorado  fondo ámbar, texto y cifras en marino, paneles marinos
     blanco  papel con retícula azul, texto marino, cifras en azul
   Los personajes pixel salen solo en posts de gente (comunidad, talleres,
   eventos). Datos y proyectos llevan una pieza: moneda, puma o ícono pixel.
   ========================================================================= */

/** Las dos poses de caminata, copiadas de criptounam/src/components/goya/bitmaps.ts. */
export const PERSONA_A = ['...##.', '...##.', '...#..', '..###.', '..#A#.', '..#A#.', '..#AAA', '..###.', '...##.', '...##.', '..##..', '##.#..', '#..#..', '...##.']
export const PERSONA_B = ['...##...', '...##...', '...#....', '..###...', '.#####.#', '#.###.#.', '.####...', '..###...', '..#.#...', '..#.#...', '.#...#..', '.#...#..', '#.....##', '##....#.']
const PERSONA_A_LISA = PERSONA_A.map((f) => f.replaceAll('A', '#'))
const PERSONA_B_ACENTO = PERSONA_B.map((f) => f.replaceAll('#', 'A'))
/** Moneda $PUMA pixel: la que cargan algunas figuras en la web. */
export const MONEDA_PX = ['..AAA..', '.AAAAA.', 'AA#A#AA', 'AAAAAAA', 'AA###AA', '.AAAAA.', '..AAA..']

/** Íconos pixel de la web (bitmaps.ts). */
export const BITMAP_G = [
  '001111111100', '011111111110', '111000000111', '110000000011', '110000000011', '110000000000', '110000000000',
  '110000111111', '110000111111', '110000000011', '110000000011', '110000000011', '110000000011', '110000000011',
  '111000000111', '011111111110', '001111111100',
]
const ICONOS = {
  g: BITMAP_G,
  orbita: ['##...........##', '#.............#', '...###...###...', '..#...#.#...#..', '.#.....#.....#.', '.#.....#.....#.', '.#.....#.....#.', '...###...###...', '.#.....#.....#.', '.#.....#.....#.', '.#.....#.....#.', '..#...#.#...#..', '...###...###...', '#.............#', '##...........##'],
  diamante: ['.....#.....', '....###....', '...##.##...', '..##...##..', '.##.....##.', '##.......##', '.##.....##.', '..##...##..', '...##.##...', '....###....', '.....#.....'],
  cruz: ['....###....', '....###....', '....###....', '....###....', '###########', '###########', '###########', '....###....', '....###....', '....###....', '....###....'],
}

/** Colores de cada tono: CSS y piezas 3D. */
const TONOS = {
  azul: {
    fondo: 'linear-gradient(180deg,#204479 0%,#16233A 24%,#0D1620 48%,#101B2B 62%,#1B355C 84%,#284674 100%)',
    tx: '#ecf7ff', mut: '#c3d3e8', fuerte: '#ffffff', cifra: AMBAR, brilloCifra: 'rgba(233,175,60,.35)', kick: '#cfe3ff', barra: AMBAR, acento: AMBAR,
    rej: 'rgba(56,112,189,.22)', panel: 'rgba(10,22,42,.9)', borde: 'linear-gradient(135deg,rgba(142,194,255,.55),rgba(56,112,189,.35) 50%,rgba(233,175,60,.45))',
    ptx: '#c3d3e8', pfuerte: '#ffffff', pmut: '#7f9bc2', boton: AMBAR, botonTx: '#0d1620', web: 'rgba(236,247,255,.75)', halo: 'rgba(90,150,240,.28)',
    tema: 'azul', px: { '#': 0xc9d5e6, A: 0xe9af3c }, ojo: 0x1a2a44, rejilla: 'rgba(96,150,230,0.85)', suelo: 'rgba(40,70,116,.55)',
  },
  dorado: {
    fondo: 'linear-gradient(165deg,#f5c869 0%,#e9af3c 45%,#d9981f 100%)',
    tx: '#0d1620', mut: 'rgba(13,22,32,.8)', fuerte: '#0d1620', cifra: '#112441', brilloCifra: 'rgba(255,240,200,.0)', kick: '#0d1620', barra: '#112441', acento: '#112441',
    rej: 'rgba(13,22,32,.09)', panel: '#0d1620', borde: '#0d1620',
    ptx: '#c3d3e8', pfuerte: AMBAR, pmut: '#7f9bc2', boton: '#0d1620', botonTx: AMBAR, web: 'rgba(13,22,32,.7)', halo: 'rgba(255,246,220,.45)',
    tema: 'claro', px: { '#': 0x112441, A: 0xf4f8fc }, ojo: 0xf4f8fc, rejilla: 'rgba(13,22,32,0.55)', suelo: 'rgba(160,100,10,.25)',
  },
  blanco: {
    fondo: 'linear-gradient(180deg,#ffffff 0%,#f1f6fc 60%,#e3edf8 100%)',
    tx: '#0d1620', mut: '#3d4d63', fuerte: '#0d1620', cifra: '#204479', brilloCifra: 'rgba(32,68,121,0)', kick: '#204479', barra: AMBAR, acento: AMBAR,
    rej: 'rgba(56,112,189,.13)', panel: '#ffffff', borde: 'linear-gradient(135deg,rgba(32,68,121,.45),rgba(233,175,60,.6))',
    ptx: '#3d4d63', pfuerte: '#0d1620', pmut: '#7a8aa0', boton: '#204479', botonTx: '#ffffff', web: 'rgba(13,22,32,.6)', halo: 'rgba(120,170,240,.25)',
    tema: 'claro', px: { '#': 0x204479, A: 0xe9af3c }, ojo: 0x112441, rejilla: 'rgba(32,68,121,0.6)', suelo: 'rgba(32,68,121,.08)',
  },
}

/**
 * Multitud que cruza el pie de la lámina. Determinista (sin azar): la misma
 * semilla da la misma fila. Alterna poses, salpica el acento como el cartel y
 * pone la moneda $PUMA sobre algunas cabezas.
 */
function multitud({ n = 9, desde = -4.25, hasta = 4.25, lado = 0.115, filas = 2, monedas = [2, 6], ambar = [1, 5], semilla = 0 } = {}, T) {
  const fig = []
  for (let i = 0; i < n; i++) {
    const fila = i % filas
    const t = n === 1 ? 0.5 : i / (n - 1)
    const jitter = (((i + semilla) * 37) % 11) / 11 - 0.5
    const pose = (i + semilla) % 2 === 0 ? PERSONA_A_LISA : PERSONA_B
    fig.push({
      bitmap: ambar.includes(i) ? (pose === PERSONA_B ? PERSONA_B_ACENTO : PERSONA_A) : pose,
      x: desde + (hasta - desde) * t + jitter * 0.35,
      z: fila === 0 ? 0.6 + jitter * 0.3 : -1.1 + jitter * 0.4,
      lado: lado * (fila === 0 ? 1 : 0.92),
      ry: jitter * 30,
      colores: T.px,
      moneda: monedas.includes(i) ? MONEDA_PX : null,
      colorMoneda: { A: 0xe9af3c, '#': T.ojo },
    })
  }
  return fig
}

/**
 * La pieza 3D de la lámina, al pie y a la derecha:
 *   'gente'         la multitud sobre la retícula
 *   'moneda:₿'      moneda dorada con glifo (y una chica de compañía)
 *   'puma'          moneda $PUMA con el puma real
 *   'pixel:orbita'  ícono pixel en cubos (g, orbita, diamante, cruz, moneda)
 */
function escenaC(objeto, T, { piso = -5.2, gente = {}, y = -3.75 } = {}) {
  if (!objeto) return null
  const base = { tema: T.tema === 'azul' ? 'azul' : 'claro', exposicion: 1.1 }
  if (objeto === 'gente') {
    return {
      ...base, piso, inclinacion: 16,
      rejilla: { celdas: 36, paso: 0.62, opacidad: 0.55, color: T.rejilla },
      figuras: multitud(gente, T),
    }
  }
  const sinPiso = { inclinacion: 0, piso: -20, sinPiso: true }
  if (objeto === 'puma' || objeto.startsWith('moneda:')) {
    const cara = objeto === 'puma' ? PUMA : `texto:${objeto.slice(7)}|0.55`
    return {
      ...base, ...sinPiso, tema: base.tema === 'azul' ? 'oro' : 'claro',
      monedas: [
        { x: 2.55, y, z: 0, r: 1.6, cara, ry: -28, rz: 9 },
        { x: -0.2, y: y - 1.05, z: -1, r: 0.72, cara: 'texto:₿|0.55', ry: 30, rz: -14 },
      ],
    }
  }
  const nombre = objeto.slice(6)
  const bitmap = nombre === 'moneda' ? MONEDA_PX : ICONOS[nombre]
  const ancho = Math.max(...bitmap.map((f) => f.length))
  return {
    ...base, ...sinPiso,
    pixeles: [{ bitmap, lado: 2.9 / ancho, x: 2.75, y, z: 0, ry: -26, rx: -8, rz: 4, colores: nombre === 'moneda' ? { A: 0xe9af3c, '#': T.ojo } : { '#': T.tema === 'azul' ? 0xe9af3c : T.px['#'] } }],
  }
}

const cssC = (T) => `
.lienzo{color:${T.tx};font-family:Inter,system-ui,sans-serif;background:${T.fondo}}
.fondo::before{content:'';position:absolute;inset:0;background-image:repeating-linear-gradient(to right,${T.rej} 0 1px,transparent 1px 54px),repeating-linear-gradient(to bottom,${T.rej} 0 1px,transparent 1px 54px);-webkit-mask-image:radial-gradient(115% 85% at 50% 0%,rgba(0,0,0,.95) 0%,rgba(0,0,0,.5) 55%,rgba(0,0,0,.2) 90%)}
.fondo::after{content:'';position:absolute;inset:0;background:radial-gradient(70% 40% at 85% 6%,${T.halo},transparent 70%)}
.mono{font-family:'JetBrains Mono',monospace;text-transform:uppercase;letter-spacing:.16em}
.display{font-family:'Chakra Petch',sans-serif;text-transform:uppercase;line-height:.95;letter-spacing:.005em}
.ac{color:${T.acento}}
.cut{clip-path:polygon(var(--cut,18px) 0,100% 0,100% calc(100% - var(--cut,18px)),calc(100% - var(--cut,18px)) 100%,0 100%,0 var(--cut,18px))}
.panel{background:${T.borde}}
.panel:not(.abs){position:relative}
.panel::before{content:'';position:absolute;inset:1.5px;background:${T.panel};clip-path:inherit}
.panel>*{position:relative}
.barras{display:inline-flex;flex-direction:column;gap:5px;vertical-align:middle}
.barras i{display:block;width:40px;height:5px;background:${T.barra}}
.kicker{display:flex;align-items:center;gap:18px;font-size:22px;color:${T.kick}}
.kicker b{color:${T.acento};font-weight:700}
.marca{position:absolute;right:60px;top:52px;display:flex;align-items:center;gap:14px}
.marca img{height:60px}
.marca b{font-family:'Chakra Petch',sans-serif;font-size:26px;letter-spacing:.14em;text-transform:uppercase}
.web{position:absolute;left:0;right:0;bottom:34px;text-align:center;font-size:18px;color:${T.web};letter-spacing:.3em}
.texto{font-size:31px;line-height:1.45;color:${T.mut}}
.texto b{color:${T.fuerte}}
.panel .texto{color:${T.ptx}}
.panel .texto b{color:${T.pfuerte}}
.pila{position:absolute;display:flex;flex-direction:column}
.fila{display:grid;grid-template-columns:repeat(3,1fr);gap:1.5px;background:${T.borde}}
.fila>div{background:${T.panel};padding:22px 24px}
.fila .k{font-size:17px;color:${T.tema === 'azul' ? '#8ec2ff' : T.pmut}}
.fila .v{margin-top:8px;font-family:'Chakra Petch',sans-serif;font-size:32px;text-transform:uppercase;line-height:1.05;color:${T.panel === '#ffffff' ? T.tx : '#ecf7ff'}}
.foto{position:absolute;overflow:hidden}
.foto img{width:100%;height:100%;object-fit:cover;display:block}
.foto::after{content:'';position:absolute;inset:0;box-shadow:inset 0 0 0 2px ${T.tema === 'azul' ? 'rgba(142,194,255,.6)' : 'rgba(13,22,32,.35)'};background:linear-gradient(180deg,transparent 55%,rgba(13,22,32,.45))}
.punto{display:flex;gap:18px;align-items:baseline;font-size:29px;line-height:1.35;color:${T.mut}}
.punto i{flex:none;width:14px;height:14px;background:${T.barra};transform:translateY(-3px)}
.suelo{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,transparent,${T.suelo})}
`

const kicker = (txt, acento) => `<div class="kicker mono"><span class="barras"><i></i><i></i><i></i></span>${txt}${acento ? ` · <b>${acento}</b>` : ''}</div>`
const marcaC = `<div class="marca"><img src="${EMBLEMA}"><b>CriptoUNAM</b></div>`
const webC = `<p class="web mono">criptounam.xyz</p>`

/** Dato curioso: título, cifra enorme, explicación y una pieza 3D al pie. */
export function cDato({ w = 1080, h = 1350, tono = 'azul', numero, etiqueta = 'Dato curioso', titulo, cifra, tamCifra = 300, texto, fuente, objeto = 'moneda:₿' }) {
  const T = TONOS[tono]
  return {
    html: pagina({
      w, h, css: cssC(T),
      fondo: objeto === 'gente' ? `<div class="suelo" style="height:420px"></div>` : '',
      frente: `
        <div class="abs" style="left:64px;top:68px">${kicker(etiqueta, numero ? `#${numero}` : '')}</div>
        ${marcaC}
        <div class="pila" style="left:64px;right:64px;top:170px;gap:26px">
          <h2 class="display" style="font-size:58px;font-weight:600;max-width:900px">${titulo}</h2>
          <div class="display" style="color:${T.cifra};font-size:${tamCifra}px;font-weight:700;line-height:.9;margin-left:-6px;text-shadow:0 0 50px ${T.brilloCifra}">${cifra}</div>
          <div class="panel cut" style="--cut:20px;padding:36px 42px;margin-top:10px">
            <p class="texto">${texto}</p>
            ${fuente ? `<p class="mono" style="margin-top:20px;font-size:16px;color:${T.pmut}">Fuente · ${fuente}</p>` : ''}
          </div>
        </div>
        ${webC}`,
      escena: escenaC(objeto, T, { gente: { n: 9, semilla: Number(numero) || 0 } }),
    }),
  }
}

/** Noticia: foto, titular y tres puntos; con gente al pie si es de comunidad. */
export function cNoticia({ w = 1080, h = 1350, tono = 'azul', fecha, titular, foto, puntos = [], etiqueta = 'Noticias', posFoto = 'center', objeto = null }) {
  const T = TONOS[tono]
  const gente = objeto === 'gente'
  const altoFoto = gente ? 380 : 470
  return {
    html: pagina({
      w, h, css: cssC(T),
      fondo: gente ? `<div class="suelo" style="height:300px"></div>` : '',
      frente: `
        <div class="abs" style="left:64px;top:68px">${kicker(etiqueta)}</div>
        ${marcaC}
        <div class="foto cut abs" style="--cut:26px;left:64px;right:64px;top:148px;height:${altoFoto}px"><img src="${foto}" style="object-position:${posFoto}"></div>
        ${fecha ? `<p class="mono abs" style="left:64px;top:${148 + altoFoto - 46}px;font-size:18px;color:${tono === 'blanco' ? '#fff' : AMBAR};background:${tono === 'blanco' ? '#204479' : 'rgba(10,22,42,.92)'};padding:10px 18px 10px 28px">${fecha}</p>` : ''}
        <div class="pila" style="left:64px;right:64px;top:${148 + altoFoto + 34}px;gap:22px">
          <h1 class="display" style="font-size:70px;font-weight:700">${titular}</h1>
          <div style="display:flex;flex-direction:column;gap:16px;margin-top:6px">
            ${puntos.map((p) => `<div class="punto"><i></i><span>${p}</span></div>`).join('')}
          </div>
        </div>
        ${webC}`,
      escena: escenaC(objeto, T, { piso: -5.75, gente: { n: 11, lado: 0.085, monedas: [3, 7], ambar: [1, 5, 9] } }),
    }),
  }
}

/** Nuevo taller: título, ficha de fecha/hora/sede, CTA; ícono pixel arriba y gente al pie. */
export function cTaller({ w = 1080, h = 1350, tono = 'azul', titulo, sub, fecha, hora, sede, para, cta, imagen, icono = 'orbita', gente = true }) {
  const T = TONOS[tono]
  const esc = gente ? escenaC('gente', T, { piso: -5.6, gente: { n: 10, lado: 0.095, monedas: [4], ambar: [2, 7] } }) : { tema: T.tema === 'azul' ? 'azul' : 'claro', inclinacion: 0, piso: -20, sinPiso: true }
  const bm = ICONOS[icono]
  esc.pixeles = [{ bitmap: bm, lado: 2.3 / Math.max(...bm.map((f) => f.length)), x: 3.0, y: 3.0, z: 0, ry: -24, rx: -6, colores: { '#': T.tema === 'azul' ? 0xe9af3c : T.px['#'] } }]
  return {
    html: pagina({
      w, h, css: cssC(T),
      fondo: `${imagen ? `<div class="abs" style="inset:0;background:url(${imagen}) center/cover;opacity:${T.tema === 'azul' ? 0.16 : 0.08};filter:grayscale(1)"></div>` : ''}${gente ? `<div class="suelo" style="height:330px"></div>` : ''}`,
      frente: `
        <div class="abs" style="left:64px;top:68px">${kicker('Nuevo taller')}</div>
        ${marcaC}
        <div class="pila" style="left:64px;width:640px;top:170px;gap:26px">
          <h1 class="display" style="font-size:92px;font-weight:700">${titulo}</h1>
          <p class="texto">${sub}</p>
        </div>
        <div class="pila" style="left:64px;right:64px;top:${titulo.length > 22 ? 700 : 640}px;gap:22px">
          <div class="fila cut" style="--cut:18px">
            <div><p class="k mono">Fecha</p><p class="v">${fecha}</p></div>
            <div><p class="k mono">Hora</p><p class="v">${hora}</p></div>
            <div><p class="k mono">Sede</p><p class="v">${sede}</p></div>
          </div>
          ${para ? `<p style="font-size:27px;color:${T.mut};line-height:1.4"><span class="ac mono" style="font-size:18px;font-weight:700">Para quién · </span>${para}</p>` : ''}
          <div class="cut" style="--cut:12px;align-self:flex-start;background:${T.boton};color:${T.botonTx};padding:20px 34px;font-family:'Chakra Petch',sans-serif;font-weight:700;font-size:30px;text-transform:uppercase;letter-spacing:.06em">${cta}</div>
        </div>
        ${webC}`,
      escena: esc,
    }),
  }
}

/** Bots del torneo: dos terminales (ROI y volumen) con sus comandos (línea Bitget × CriptoUNAM). */
export function bBots({ w = 1080, h = 1350, pildora, titulo, terminales = [], datos = [], pie }) {
  const m = mundo(w, h)
  const css = B_CSS + `
.term{border-radius:18px;background:#0d1117;box-shadow:0 18px 40px rgba(30,50,70,.28),0 0 0 1px rgba(69,180,207,.4);overflow:hidden}
.term .barra{display:flex;align-items:center;gap:9px;padding:13px 18px;background:#161b22}
.term .barra i{width:13px;height:13px;border-radius:50%;background:#3a4048}
.term .barra i:nth-child(1){background:#ff5f57}.term .barra i:nth-child(2){background:#febc2e}.term .barra i:nth-child(3){background:#28c840}
.term .barra b{margin-left:14px;font-family:'JetBrains Mono',monospace;font-size:20px;color:${CIAN};letter-spacing:.02em}
.term .barra span{margin-left:auto;font-family:Inter;font-size:19px;color:#8b949e}
.term pre{padding:16px 24px 20px;font-family:'JetBrains Mono',monospace;font-size:19.5px;line-height:1.7;color:#e6edf3;white-space:pre}
.term .p{color:${CIAN}}.term .c{color:#6e7681}.term .v{color:#febc2e}
.bots{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.bots div{padding:20px 22px;border-radius:14px;background:rgba(255,255,255,.7);border:1.5px solid #fff;box-shadow:0 8px 22px rgba(70,90,110,.12),0 0 0 1px rgba(69,180,207,.3)}
.bots b{display:block;font-family:'JetBrains Mono',monospace;font-size:19px;color:${CIAN};font-weight:700}
.bots h3{margin-top:6px;font-size:40px;font-weight:800;letter-spacing:-.03em}
.bots p{margin-top:2px;font-size:19px;color:#4a525c;line-height:1.3}`
  return {
    html: pagina({
      w, h, css,
      fondo: rayos([[150, 760, 7], [940, 700, -8]]),
      frente: `
        <div class="pildora abs" style="left:0;top:70px">${pildora}</div>
        ${selloB('right:56px;top:80px')}
        <h1 class="h abs" style="left:64px;top:205px;font-size:88px;width:640px">${titulo}</h1>
        <div class="abs" style="left:48px;right:48px;top:470px;display:flex;flex-direction:column;gap:26px">
          ${terminales.map((t) => `<div class="term"><div class="barra"><i></i><i></i><i></i><b>${t.tag}</b><span>${t.nota}</span></div><pre>${t.lineas.join('\n')}</pre></div>`).join('')}
        </div>
        <div class="bots abs" style="left:48px;right:48px;top:1012px">${datos.map((d) => `<div><b>${d.tag}</b><h3>${d.t}</h3><p>${d.d}</p></div>`).join('')}</div>
        <p class="linea abs" style="left:0;right:0;top:1262px;font-size:25px">${pie}</p>`,
      escena: {
        tema: 'plata', piso: -6, sinPiso: true, inclinacion: 0,
        monedas: [
          { x: m.x(860), y: m.y(300), z: 0, r: 1.2, cara: 'texto:BOT|0.3', ry: -24, rz: -6 },
        ],
      },
    }),
  }
}
