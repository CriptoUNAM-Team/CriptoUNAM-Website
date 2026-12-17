/**
 * Escena 3D de las láminas (three.js, corre en el navegador).
 *
 * Lee `window.ESCENA` y dibuja en `#escena` con fondo transparente: el fondo y
 * los textos son HTML, así una cifra gigante puede quedar detrás de las monedas
 * y el titular delante. Al terminar pone `window.__listo = true`.
 *
 * Coordenadas: el plano z = 0 mide 10 unidades de ancho; y crece hacia arriba
 * desde el centro del lienzo. El piso está en y = `piso`.
 */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

const E = window.ESCENA
const TEMAS = {
  plata: { metal: 0xe9edf1, rugosidad: 0.2, brillo: 0x5fd3f0, fondo: 0xeef1f4, sombra: 0.16 },
  oro: { metal: 0xf2bd55, rugosidad: 0.26, brillo: 0xffb640, fondo: 0x050508, sombra: 0.5 },
  claro: { metal: 0xf2bd55, rugosidad: 0.24, brillo: 0xffc861, fondo: 0xffffff, sombra: 0.22 },
  azul: { metal: 0xf2bd55, rugosidad: 0.26, brillo: 0x4f8fe6, fondo: 0x0d1620, sombra: 0.55 },
}
const OSCURO = E.tema === 'oro' || E.tema === 'azul'
const T = TEMAS[E.tema || 'plata']
const lienzo = document.getElementById('escena')
const W = E.ancho
const H = E.alto

/* ---- Render ------------------------------------------------------------ */

const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(E.dpr || 2)
renderer.setSize(W, H, false)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = E.exposicion ?? 1.05
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFSoftShadowMap

const scene = new THREE.Scene()
const pmrem = new THREE.PMREMGenerator(renderer)
/**
 * Estudio fotográfico: cúpula gris oscura con softboxes blancos y acentos de
 * color. El metal refleja bandas claras y oscuras, que es lo que lo hace leer
 * como metal y no como plástico.
 */
function estudio() {
  const s = new THREE.Scene()
  const cupula = new THREE.Mesh(
    new THREE.SphereGeometry(20, 64, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      uniforms: { arriba: { value: new THREE.Color(E.tema === 'oro' ? 0x3a3128 : E.tema === 'azul' ? 0x34558a : 0xf2f5f7) }, abajo: { value: new THREE.Color(E.tema === 'oro' ? 0x060504 : E.tema === 'azul' ? 0x081020 : 0x59626b) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 arriba; uniform vec3 abajo; varying vec3 vP; void main(){ gl_FragColor = vec4(mix(abajo, arriba, smoothstep(-0.4, 0.8, vP.y)), 1.0); }',
    }),
  )
  s.add(cupula)
  const caja = (w, h, color, fuerza, pos, mira = [0, 0, 0]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza), side: THREE.DoubleSide }))
    m.position.set(...pos)
    m.lookAt(...mira)
    s.add(m)
  }
  caja(14, 5, 0xffffff, 3.2, [0, 14, 4])          // cenital
  caja(3, 16, 0xffffff, 2.4, [-14, 4, 6])         // tira izquierda
  caja(3, 16, 0xffffff, 1.8, [14, 4, 2])          // tira derecha
  caja(16, 6, 0xffffff, 1.6, [0, 3, 16])          // frontal suave
  caja(30, 2, 0x5a636c, 1, [0, -2, 15])          // franja oscura: da el contraste del metal
  caja(3, 8, T.brillo, 0.7, [-10, 0, -12])       // acento de color detrás
  caja(3, 8, T.brillo, 0.7, [10, 0, -12])
  // Banderas oscuras alrededor del horizonte: bandas en los cantos de las pilas.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2
    caja(2.2, 9, i % 2 ? 0x2a3036 : 0xffffff, i % 2 ? 1 : 1.5, [Math.cos(a) * 15, 1, Math.sin(a) * 15])
  }
  return s
}
scene.environment = pmrem.fromScene(estudio(), 0.02).texture
scene.environmentIntensity = E.entorno ?? 1

// Cámara: a la distancia D, el plano z = 0 mide exactamente 10 de ancho.
const ANCHO_MUNDO = 10
const altoMundo = (ANCHO_MUNDO * H) / W
const D = E.distancia ?? 22
const fov = (2 * Math.atan(altoMundo / 2 / D) * 180) / Math.PI
const camera = new THREE.PerspectiveCamera(fov, W / H, 0.1, 200)
const cam = E.camara || {}
camera.position.set(cam.x ?? 0, cam.y ?? 0, D)
camera.lookAt(cam.mx ?? 0, cam.my ?? 0, 0)
// Inclinación: rotar la escena da perspectiva de "mirar desde arriba" sin mover el encuadre.
const mundo = new THREE.Group()
mundo.rotation.x = THREE.MathUtils.degToRad(E.inclinacion ?? 14)
scene.add(mundo)

/* ---- Luces ------------------------------------------------------------- */

const clave = new THREE.DirectionalLight(0xffffff, E.luz ?? 2.2)
clave.position.set(-6, 14, 10)
clave.castShadow = true
clave.shadow.mapSize.set(2048, 2048)
clave.shadow.radius = 8
clave.shadow.bias = -0.0004
Object.assign(clave.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 })
scene.add(clave)
scene.add(new THREE.HemisphereLight(E.tema === 'azul' ? 0xdfe9ff : 0xffffff, OSCURO ? 0x0b1a33 : 0xcfe9f2, OSCURO ? 0.6 : 1.1))
// Contraluces de color: dan el filo cian (o ámbar) en los cantos.
for (const [x, y, z, i] of [[-8, 2, -6, 60], [8, 3, -6, 60], [0, -1, 6, 20]]) {
  const l = new THREE.PointLight(T.brillo, (E.contraluz ?? 1) * i, 30, 1.6)
  l.position.set(x, y, z)
  scene.add(l)
}
if (OSCURO) {
  const azul = new THREE.PointLight(0x3870bd, 80, 30, 1.6)
  azul.position.set(6, 6, -4)
  scene.add(azul)
}
if (E.tema === 'azul') {
  const ambar = new THREE.PointLight(0xe9af3c, 45, 26, 1.6)
  ambar.position.set(-7, 1, 5)
  scene.add(ambar)
}

/* ---- Texturas generadas ------------------------------------------------ */

const lienzoTex = (lado, dibujar) => {
  const c = document.createElement('canvas')
  c.width = c.height = lado
  dibujar(c.getContext('2d'), lado)
  const t = new THREE.CanvasTexture(c)
  t.anisotropy = 8
  return t
}

/** Estrías del canto: franjas verticales. */
const texEstrias = (() => {
  const t = lienzoTex(1024, (g, n) => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, n, n)
    const paso = n / 220
    for (let x = 0; x < n; x += paso) {
      const grad = g.createLinearGradient(x, 0, x + paso, 0)
      grad.addColorStop(0, '#000')
      grad.addColorStop(0.5, '#fff')
      grad.addColorStop(1, '#000')
      g.fillStyle = grad
      g.fillRect(x, 0, paso, n)
    }
  })
  t.wrapS = THREE.RepeatWrapping
  return t
})()

/** Microrayado circular de la cara (metal torneado). */
const texTorneado = lienzoTex(1024, (g, n) => {
  g.fillStyle = '#808080'
  g.fillRect(0, 0, n, n)
  for (let r = 4; r < n / 2; r += 1.5) {
    g.strokeStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${0.05 + Math.random() * 0.07})`
    g.beginPath()
    g.arc(n / 2, n / 2, r, 0, Math.PI * 2)
    g.stroke()
  }
})

/** Relieve de la cara: un glifo o un texto, desenfocado para que el bisel sea suave. */
const texGlifo = (glifo, escala = 0.5, fuente = 'system-ui') =>
  lienzoTex(1024, (g, n) => {
    g.fillStyle = '#000'
    g.fillRect(0, 0, n, n)
    g.fillStyle = '#fff'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.font = `800 ${n * escala}px ${fuente}`
    g.filter = 'blur(12px)'
    g.fillText(glifo, n / 2, n / 2 + n * 0.03)
    g.filter = 'blur(3px)'
    g.fillText(glifo, n / 2, n / 2 + n * 0.03)
  })

const cargar = (url) =>
  new Promise((ok) => new THREE.TextureLoader().load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; ok(t) }))

/* ---- Materiales -------------------------------------------------------- */

const metal = (extra = {}) =>
  new THREE.MeshPhysicalMaterial({
    color: T.metal,
    metalness: 1,
    roughness: T.rugosidad,
    clearcoat: 0.6,
    clearcoatRoughness: 0.15,
    ...extra,
  })

const matCuerpo = metal()
const matCanto = metal({ bumpMap: texEstrias, bumpScale: 6, roughness: T.rugosidad + 0.1 })
let matCaraLisa = null

/** Filo de luz: fresnel aditivo sobre cantos y bordes. */
const matFilo = new THREE.ShaderMaterial({
  uniforms: { color: { value: new THREE.Color(T.brillo) }, fuerza: { value: E.filo ?? 0.7 } },
  vertexShader: `varying vec3 vN; varying vec3 vV;
    void main(){ vec4 p = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }`,
  fragmentShader: `uniform vec3 color; uniform float fuerza; varying vec3 vN; varying vec3 vV;
    void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.0); gl_FragColor = vec4(color * f * fuerza, f * fuerza); }`,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
})

/* ---- Moneda ------------------------------------------------------------ */
// Radio 1, grosor 0.16 (proporción de una moneda real). Borde levantado y cara hundida.

const R_CARA = 0.82
const MEDIO = 0.08
const perfilSuperior = [
  [0.985, 0.058], [0.975, 0.07], [0.955, 0.079], [0.92, 0.082], [0.88, 0.078], [0.845, 0.066], [R_CARA, 0.06],
].map(([x, y]) => new THREE.Vector2(x, y))
const geoBordeArriba = new THREE.LatheGeometry(perfilSuperior, 160)
const geoBordeAbajo = geoBordeArriba.clone().scale(1, -1, 1)
geoBordeAbajo.index && geoBordeAbajo.setIndex([...geoBordeAbajo.index.array].reverse())
const geoCanto = new THREE.CylinderGeometry(0.985, 0.985, 0.116, 200, 1, true)
// Cara apenas abombada: el reflejo cambia de tono a lo ancho, como en una moneda real.
const geoCara = (() => {
  const g = new THREE.RingGeometry(0.0001, R_CARA, 160, 32).rotateX(-Math.PI / 2)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const r = Math.hypot(p.getX(i), p.getZ(i)) / R_CARA
    p.setY(i, 0.014 * (1 - r * r))
  }
  g.computeVertexNormals()
  return g
})()

/** Anisotropía radial: el brillo corre en círculos, como metal torneado. */
const texAniso = (() => {
  const n = 512
  const c = document.createElement('canvas')
  c.width = c.height = n
  const g = c.getContext('2d')
  const img = g.createImageData(n, n)
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const dx = x - n / 2, dy = y - n / 2
    const l = Math.hypot(dx, dy) || 1
    const i = (y * n + x) * 4
    img.data[i] = ((-dy / l) * 0.5 + 0.5) * 255
    img.data[i + 1] = ((dx / l) * 0.5 + 0.5) * 255
    img.data[i + 2] = 255
    img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.NoColorSpace
  return t
})()

const caraCache = new Map()
const aniso = { anisotropy: E.aniso ?? 0.3, anisotropyMap: texAniso }
async function materialCara(cara, r = 1) {
  if (!cara) return (matCaraLisa ??= metal({ bumpMap: texTorneado, bumpScale: 0.4, ...aniso }))
  const clave = `${cara}@${r}`
  if (caraCache.has(clave)) return caraCache.get(clave)
  let m
  if (cara.startsWith('img:')) {
    const t = await cargar(cara.slice(4))
    // La imagen ya trae su moneda: recortamos al disco interior y usamos su luminancia como relieve.
    t.repeat.set(0.86, 0.86)
    t.offset.set(0.07, 0.07)
    m = metal({ map: t, color: 0xffffff, bumpMap: t, bumpScale: 2.2, metalness: 0.85, roughness: 0.3 })
  } else {
    const [glifo, escala, fuente] = cara.replace(/^texto:/, '').split('|')
    m = metal({ bumpMap: texGlifo(glifo, Number(escala) || 0.5, fuente), bumpScale: (E.relieve ?? 14) * Math.max(1, 2 / r), ...aniso })
  }
  caraCache.set(clave, m)
  return m
}

async function moneda({ cara, caraAbajo, filo = true, r = 1 } = {}) {
  const g = new THREE.Group()
  const partes = [
    new THREE.Mesh(geoBordeArriba, matCuerpo),
    new THREE.Mesh(geoBordeAbajo, matCuerpo),
    new THREE.Mesh(geoCanto, matCanto),
  ]
  const arriba = new THREE.Mesh(geoCara, await materialCara(cara, r))
  arriba.position.y = 0.058
  const abajo = new THREE.Mesh(geoCara, await materialCara(caraAbajo))
  abajo.rotation.x = Math.PI
  abajo.position.y = -0.058
  partes.push(arriba, abajo)
  for (const p of partes) {
    p.castShadow = true
    p.receiveShadow = true
    g.add(p)
  }
  if (filo) {
    const f = new THREE.Mesh(geoCanto, matFilo)
    f.scale.setScalar(1.004)
    g.add(f)
    const fb = new THREE.Mesh(geoBordeArriba, matFilo)
    g.add(fb)
  }
  return g
}

/* ---- Composición ------------------------------------------------------- */

const PISO = E.piso ?? -4
const rnd = (() => { let s = E.semilla ?? 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647) })()
const rad = THREE.MathUtils.degToRad

async function construir() {
  // Pilas: monedas acostadas una sobre otra, con un leve desorden.
  for (const p of E.pilas || []) {
    const r = p.r ?? 1
    for (let i = 0; i < p.n; i++) {
      const esTope = i === p.n - 1
      const m = await moneda({ cara: esTope ? p.cara : null, filo: true, r })
      m.scale.setScalar(r)
      m.position.set(
        p.x + (rnd() - 0.5) * 0.05 * r,
        PISO + r * MEDIO + i * r * 2 * MEDIO * 1.01,
        (p.z ?? 0) + (rnd() - 0.5) * 0.05 * r,
      )
      m.rotation.set((rnd() - 0.5) * 0.02, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.02)
      if (esTope && p.giro != null) m.rotation.y = rad(p.giro)
      mundo.add(m)
    }
  }
  // Monedas sueltas: de canto, flotando o recargadas.
  for (const s of E.monedas || []) {
    const m = await moneda({ cara: s.cara, caraAbajo: s.caraAbajo, r: s.r ?? 1 })
    // La moneda se para de canto con la cara hacia cámara; `giro` gira la cara en su plano.
    m.rotation.set(Math.PI / 2, rad(s.giro ?? 0), 0)
    const g = new THREE.Group()
    g.add(m)
    g.scale.setScalar(s.r ?? 1)
    g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0)
    // rx inclina hacia atrás, ry voltea a los lados, rz ladea.
    g.rotation.set(rad(s.rx ?? 0), rad(s.ry ?? 0), rad(s.rz ?? 0))
    mundo.add(g)
  }
  // Pedestal: disco blanco con aro de luz (estilo "Bitget Onchain").
  if (E.pedestal) {
    const p = E.pedestal
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xf6f8fa, roughness: 0.35, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.2 })
    const base = new THREE.Mesh(new THREE.CylinderGeometry(p.r, p.r * 1.02, p.alto ?? 0.5, 160), mat)
    base.position.set(p.x ?? 0, PISO + (p.alto ?? 0.5) / 2, p.z ?? 0)
    base.castShadow = base.receiveShadow = true
    mundo.add(base)
    const aro = new THREE.Mesh(
      new THREE.TorusGeometry(p.r * 1.005, 0.03, 16, 200),
      new THREE.MeshBasicMaterial({ color: T.brillo }),
    )
    aro.rotation.x = Math.PI / 2
    aro.position.set(p.x ?? 0, PISO + (p.alto ?? 0.5) * 0.35, p.z ?? 0)
    mundo.add(aro)
    const halo = new THREE.Mesh(new THREE.RingGeometry(p.r * 1.02, p.r * 1.6, 160), new THREE.MeshBasicMaterial({
      color: T.brillo, transparent: true, opacity: 0.18, depthWrite: false,
    }))
    halo.rotation.x = -Math.PI / 2
    halo.position.set(p.x ?? 0, PISO + 0.01, p.z ?? 0)
    mundo.add(halo)
  }
  // Losa: placa blanca redondeada (para QR o tarjetas encima, en HTML).
  if (E.losa) {
    const l = E.losa
    const mat = new THREE.MeshPhysicalMaterial({ color: 0xf7f9fb, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1 })
    const b = new THREE.Mesh(new RoundedBoxGeometry(l.w, l.h, l.d ?? 0.6, 6, 0.35), mat)
    b.position.set(l.x ?? 0, l.y ?? 0, l.z ?? 0)
    b.castShadow = b.receiveShadow = true
    mundo.add(b)
    const filo = new THREE.Mesh(new RoundedBoxGeometry(l.w * 1.01, l.h * 1.01, (l.d ?? 0.6) * 1.01, 6, 0.35), matFilo)
    filo.position.copy(b.position)
    mundo.add(filo)
  }
  // Vóxeles: un bitmap de la línea pixel de CriptoUNAM, extruido en cubos.
  if (E.voxeles) {
    const v = E.voxeles
    const celdas = []
    v.bitmap.forEach((fila, y) => [...fila].forEach((c, x) => c === '1' && celdas.push([x, y])))
    const lado = v.lado ?? 0.3
    const geo = new RoundedBoxGeometry(lado * 0.92, lado * 0.92, lado * (v.fondo ?? 1.6), 3, lado * 0.12)
    const mat = new THREE.MeshPhysicalMaterial({
      color: v.color ?? 0xe9af3c, metalness: 0.75, roughness: 0.28, clearcoat: 0.8,
      emissive: v.color ?? 0xe9af3c, emissiveIntensity: v.emisivo ?? 0.08,
    })
    const inst = new THREE.InstancedMesh(geo, mat, celdas.length)
    inst.castShadow = true
    const cols = v.bitmap[0].length
    const filas = v.bitmap.length
    const m4 = new THREE.Matrix4()
    celdas.forEach(([x, y], i) => {
      const dz = (rnd() - 0.5) * (v.desorden ?? 0.12)
      m4.makeTranslation((x - (cols - 1) / 2) * lado, ((filas - 1) / 2 - y) * lado, dz)
      inst.setMatrixAt(i, m4)
    })
    const g = new THREE.Group()
    g.add(inst)
    g.position.set(v.x ?? 0, v.y ?? 0, v.z ?? 0)
    g.rotation.set(rad(v.rx ?? -8), rad(v.ry ?? -18), rad(v.rz ?? 0))
    mundo.add(g)
  }
  // Personajes y piezas pixel: bitmaps de la web ('#' color base, 'A' ámbar) en cubos.
  const matsPixel = {}
  const matPixel = (color) => matsPixel[color] ??= color === 0xe9af3c
    ? new THREE.MeshPhysicalMaterial({ color, metalness: 0.55, roughness: 0.3, clearcoat: 0.8, emissive: color, emissiveIntensity: 0.18 })
    : new THREE.MeshPhysicalMaterial({ color, metalness: 0.15, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3 })
  const BASE_PIXEL = { '#': 0xc9d5e6, A: 0xe9af3c }
  const voxelizar = (bitmap, lado, colores = {}, fondo = 1.2) => {
    const pal = { ...BASE_PIXEL, ...colores }
    const porColor = {}
    const filas = bitmap.length
    const cols = Math.max(...bitmap.map((f) => f.length))
    bitmap.forEach((fila, y) => [...fila].forEach((c, x) => {
      if (c === '.' || c === '0' || c === ' ') return
      const color = pal[c === '1' ? '#' : c] ?? pal['#']
      ;(porColor[color] ??= []).push([x, y])
    }))
    const g = new THREE.Group()
    const geo = new RoundedBoxGeometry(lado * 0.9, lado * 0.9, lado * fondo, 2, lado * 0.1)
    const m4 = new THREE.Matrix4()
    for (const [color, celdas] of Object.entries(porColor)) {
      const inst = new THREE.InstancedMesh(geo, matPixel(Number(color)), celdas.length)
      inst.castShadow = true
      celdas.forEach(([x, y], i) => {
        m4.makeTranslation((x - (cols - 1) / 2) * lado, ((filas - 1) / 2 - y) * lado, 0)
        inst.setMatrixAt(i, m4)
      })
      g.add(inst)
    }
    g.userData.alto = filas * lado
    return g
  }
  for (const f of E.figuras || []) {
    const lado = f.lado ?? 0.12
    const g = voxelizar(f.bitmap, lado, f.colores, f.fondo ?? 1.4)
    if (f.espejo) g.scale.x = -1
    const cuerpo = new THREE.Group()
    cuerpo.add(g)
    g.position.y = PISO + g.userData.alto / 2
    if (f.moneda) {
      const c = voxelizar(f.moneda, lado * 0.8, f.colorMoneda ?? { '#': 0x1a2a44 }, 1.6)
      c.position.y = PISO + g.userData.alto + lado * 1.6 + c.userData.alto / 2
      cuerpo.add(c)
    }
    cuerpo.position.set(f.x ?? 0, 0, f.z ?? 0)
    cuerpo.rotation.y = rad(f.ry ?? 0)
    mundo.add(cuerpo)
  }
  for (const p of E.pixeles || []) {
    const g = voxelizar(p.bitmap, p.lado ?? 0.2, p.colores, p.fondo ?? 1.4)
    g.position.set(p.x ?? 0, p.y ?? 0, p.z ?? 0)
    g.rotation.set(rad(p.rx ?? 0), rad(p.ry ?? 0), rad(p.rz ?? 0))
    if (p.escala) g.scale.setScalar(p.escala)
    mundo.add(g)
  }
  // Retícula del piso: la cuadrícula azul de la web, en perspectiva.
  if (E.rejilla) {
    const r = E.rejilla
    const n = r.celdas ?? 30
    const tex = lienzoTex(2048, (g, lado) => {
      const paso = lado / n
      g.strokeStyle = r.color ?? 'rgba(96,150,230,0.85)'
      g.lineWidth = r.grosor ?? 3
      for (let i = 0; i <= n; i++) {
        g.beginPath(); g.moveTo(i * paso, 0); g.lineTo(i * paso, lado); g.stroke()
        g.beginPath(); g.moveTo(0, i * paso); g.lineTo(lado, i * paso); g.stroke()
      }
      g.globalCompositeOperation = 'destination-in'
      const gr = g.createRadialGradient(lado / 2, lado / 2, 0, lado / 2, lado / 2, lado / 2)
      gr.addColorStop(0, 'rgba(0,0,0,1)')
      gr.addColorStop(0.45, 'rgba(0,0,0,0.7)')
      gr.addColorStop(1, 'rgba(0,0,0,0)')
      g.fillStyle = gr
      g.fillRect(0, 0, lado, lado)
    })
    tex.colorSpace = THREE.SRGBColorSpace
    const tam = n * (r.paso ?? 0.8)
    const plano = new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, opacity: r.opacidad ?? 0.6 }))
    plano.rotation.x = -Math.PI / 2
    plano.position.set(r.x ?? 0, PISO + 0.002, r.z ?? 0)
    mundo.add(plano)
  }
  // Piso que solo recibe sombra (el fondo lo pone el HTML).
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: T.sombra }))
  piso.rotation.x = -Math.PI / 2
  piso.position.y = PISO
  piso.receiveShadow = true
  if (!E.sinPiso) mundo.add(piso)
  // Niebla baja: nubes blancas sobre la base de las pilas.
  if (E.niebla) {
    const tex = lienzoTex(256, (g, n) => {
      const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
      gr.addColorStop(0, 'rgba(255,255,255,0.95)')
      gr.addColorStop(0.5, 'rgba(255,255,255,0.45)')
      gr.addColorStop(1, 'rgba(255,255,255,0)')
      g.fillStyle = gr
      g.fillRect(0, 0, n, n)
    })
    const color = OSCURO ? 0x1a2a44 : 0xffffff
    for (let i = 0; i < (E.niebla.n ?? 26); i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color, transparent: true, opacity: (E.niebla.opacidad ?? 0.7) * (0.5 + rnd() * 0.5), depthWrite: false }))
      const ancho = 3 + rnd() * 4
      s.scale.set(ancho, ancho * 0.28, 1)
      s.position.set(-7 + rnd() * 14, PISO + rnd() * 0.25, -1 + rnd() * 5)
      mundo.add(s)
    }
  }
}

await document.fonts.ready
await construir()
renderer.render(scene, camera)
window.__listo = true
