import React, { useEffect, useRef } from 'react'
import type { MotionValue } from 'framer-motion'
import type { Forma } from './formas'

/** Dónde queda la figura: fracción del ancho, fracción del alto y tamaño. */
export type Encuadre = [x: number, y: number, tamano: number]

type Props = {
  formas: Forma[]
  /** 0 = primera figura, 1 = segunda… Los decimales son el camino entre dos. */
  progreso: MotionValue<number>
  /** Un encuadre por figura en pantalla ancha y otro en celular. */
  ancho: Encuadre[]
  celular: Encuadre[]
  className?: string
}

type V3 = [number, number, number]
type Destino = { p: V3; c: V3; s: number }

const COLOR: Record<string, V3> = { '#': [214, 225, 240], A: [233, 175, 60], B: [70, 136, 226], D: [26, 52, 92] }
const CAMARA = 6
const PISO = -1.28

/** Azar con semilla: las mismas partículas en cada visita. */
const azar = (semilla: number) => () => {
  semilla = (semilla * 16807) % 2147483647
  return semilla / 2147483647
}
const acotar = (v: number) => Math.min(1, Math.max(0, v))
const suave = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const mezcla = (a: number, b: number, t: number) => a + (b - a) * t

/** Convierte el dibujo en cubos de dos capas, centrados y de alto parejo. */
const cubos = (f: Forma): Destino[] => {
  if (!f.length) return []
  const cols = Math.max(...f.map((x) => x.length))
  const lado = Math.min(2.2 / f.length, 3.2 / cols)
  const out: Destino[] = []
  f.forEach((fila, y) =>
    [...fila].forEach((k, x) => {
      if (k === '.') return
      for (const z of [-0.5, 0.5])
        out.push({ p: [(x - (cols - 1) / 2) * lado, ((f.length - 1) / 2 - y) * lado, z * lado], c: COLOR[k], s: lado * 0.46 })
    }),
  )
  return out
}

// Las seis caras: normal y sus cuatro esquinas.
const CARAS: { n: V3; v: V3[] }[] = [
  { n: [0, 0, -1], v: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]] },
  { n: [0, 0, 1], v: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { n: [-1, 0, 0], v: [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]] },
  { n: [1, 0, 0], v: [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]] },
  { n: [0, 1, 0], v: [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]] },
  { n: [0, -1, 0], v: [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]] },
]

/**
 * Cubos en vivo que pasan de una figura a otra con el scroll y se apartan del
 * cursor. Canvas 2D a mano: el sitio no carga una librería 3D por esto. Solo
 * dibuja mientras está en pantalla.
 */
const EscenaCubos: React.FC<Props> = ({ formas, progreso, ancho, celular, className = '' }) => {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const lienzo = ref.current
    const g = lienzo?.getContext('2d')
    if (!lienzo || !g) return

    const r = azar(77)
    const destinos = formas.map((f) => {
      const c = cubos(f)
      // Barajar hace que cada cubo cruce la figura en vez de solo recorrerse.
      for (let i = c.length - 1; i > 0; i--) {
        const j = Math.floor(r() * (i + 1))
        ;[c[i], c[j]] = [c[j], c[i]]
      }
      return c
    })
    const total = Math.max(...destinos.map((d) => d.length), 240)
    const particulas = Array.from({ length: total }, () => ({
      polvo: { p: [(r() - 0.5) * 7, (r() - 0.42) * 3.6, (r() - 0.3) * 4] as V3, c: COLOR[r() < 0.3 ? 'A' : r() < 0.6 ? 'B' : '#'].map((c) => c * 0.5) as V3, s: 0.01 + r() * 0.022 },
      salto: [(r() - 0.5) * 2.6, (r() - 0.5) * 2.2, (r() - 0.5) * 2.2] as V3,
      espera: r(),
      fase: r() * 6.28,
      giro: r() < 0.5 ? -1 : 1,
    }))
    const pulsos = Array.from({ length: 9 }, () => ({ linea: Math.floor(r() * 17) - 8, vel: 0.5 + r() * 0.8, fase: r() * 10, cruza: r() < 0.4 }))

    let w = 0
    let h = 0
    const medir = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = lienzo.clientWidth
      h = lienzo.clientHeight
      lienzo.width = Math.round(w * dpr)
      lienzo.height = Math.round(h * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const raton = { x: 0, y: 0, sx: 0, sy: 0, fuerza: 0, activo: false }
    const mover = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const c = lienzo.getBoundingClientRect()
      raton.x = e.clientX - c.left
      raton.y = e.clientY - c.top
      raton.activo = raton.y >= 0 && raton.y <= c.height
    }

    let inicio = 0
    const pintar = (ms: number) => {
      if (!inicio) inicio = ms
      const t = ms / 1000
      const entrada = (ms - inicio) / 1900
      const p = Math.min(formas.length - 1, Math.max(0, progreso.get()))
      const i = Math.min(Math.floor(p), Math.max(0, formas.length - 2))
      const j = Math.min(i + 1, formas.length - 1)
      // Cada figura se queda quieta un rato antes de deshacerse.
      const f = acotar((p - i - 0.26) / 0.48)
      const fs = suave(f)

      const enc = w < 900 ? celular : ancho
      const cx = mezcla(enc[i][0], enc[j][0], fs) * w
      const cy = mezcla(enc[i][1], enc[j][1], fs) * h
      const esc = mezcla(enc[i][2], enc[j][2], fs) * (w < 900 ? Math.min(w * 1.03, h * 0.46) : Math.min(h, w * 0.62)) * 0.5

      raton.sx += (raton.x - raton.sx) * 0.12
      raton.sy += (raton.y - raton.sy) * 0.12
      raton.fuerza += ((raton.activo ? 1 : 0) - raton.fuerza) * 0.08
      const mx = raton.fuerza * (raton.sx / w - 0.5)
      const my = raton.fuerza * (raton.sy / h - 0.5)

      const lado = mezcla(enc[i][0], enc[j][0], fs) > 0.5 ? 1 : -1
      const yaw = -0.42 * lado + Math.sin(t * 0.45) * 0.16 + mx * 0.7 + Math.sin(f * Math.PI) * 0.9
      const pitch = 0.2 + my * 0.35
      const [sy, ky, sp, kp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)]
      const girar = (v: V3): V3 => {
        const x = v[0] * ky + v[2] * sy
        const z = -v[0] * sy + v[2] * ky
        return [x, v[1] * kp + z * sp, z * kp - v[1] * sp]
      }

      g.clearRect(0, 0, w, h)

      // Piso: la retícula avanza y por ella corren pulsos de datos.
      const ys = 0.2 + 0.05 * my
      const piso = (x: number, z: number): [number, number, number] => {
        const y = PISO * Math.cos(ys) + z * Math.sin(ys)
        const k = CAMARA / (CAMARA + z * Math.cos(ys) - PISO * Math.sin(ys))
        return [cx + (x - mx * 0.6) * k * esc, cy - y * k * esc, k]
      }
      g.lineWidth = 1
      const corre = (t * 0.22 + p * 1.4) % 0.6
      for (let n = -10; n <= 10; n++) {
        const [a, b] = [piso(n * 0.6, -3), piso(n * 0.6, 6)]
        const deg = g.createLinearGradient(a[0], a[1], b[0], b[1])
        deg.addColorStop(0, 'rgba(110,165,245,.34)')
        deg.addColorStop(1, 'rgba(110,165,245,0)')
        g.strokeStyle = deg
        g.beginPath()
        g.moveTo(a[0], a[1])
        g.lineTo(b[0], b[1])
        g.stroke()
      }
      for (let n = 0; n < 15; n++) {
        const z = -3 + n * 0.6 - corre + 0.6
        const [a, b] = [piso(-6, z), piso(6, z)]
        g.strokeStyle = `rgba(110,165,245,${(0.3 * acotar(1 - (z + 3) / 9)).toFixed(3)})`
        g.beginPath()
        g.moveTo(a[0], a[1])
        g.lineTo(b[0], b[1])
        g.stroke()
      }
      for (const q of pulsos) {
        const a = ((t * q.vel + q.fase) % 9) - 3
        const [x, y, k] = q.cruza ? piso(((t * q.vel + q.fase) % 12) - 6, (q.linea + 6) * 0.3) : piso(q.linea * 0.6, 6 - (a + 3))
        g.fillStyle = `rgba(233,175,60,${Math.min(0.9, k * 0.6).toFixed(2)})`
        g.fillRect(x - 2.5 * k, y - 2.5 * k, 5 * k, 5 * k)
      }

      const lista: { z: number; dibujar: () => void }[] = []
      for (let n = 0; n < total; n++) {
        const q = particulas[n]
        const flota: Destino = { ...q.polvo, p: [q.polvo.p[0], q.polvo.p[1] + Math.sin(t * 0.6 + q.fase) * 0.09, q.polvo.p[2]] }
        const a = destinos[i][n] ?? flota
        const b = destinos[j][n] ?? flota
        const u = suave(acotar(f * 1.55 - q.espera * 0.55))
        const e = suave(acotar(entrada * 1.7 - q.espera * 0.7))
        const arco = Math.sin(u * Math.PI)
        const pos = [0, 1, 2].map((k) => mezcla(flota.p[k], mezcla(a.p[k], b.p[k], u) + q.salto[k] * arco, e)) as V3
        const tam = mezcla(flota.s, mezcla(a.s, b.s, u), e)
        const col = [0, 1, 2].map((k) => mezcla(a.c[k], b.c[k], u))
        const v = girar(pos)
        const k = CAMARA / (CAMARA + v[2])
        let px = cx + v[0] * k * esc
        let py = cy - v[1] * k * esc

        // El cursor abre un hueco entre los cubos.
        const dx = px - raton.sx
        const dy = py - raton.sy
        const d = Math.hypot(dx, dy) || 1
        const empuje = raton.fuerza * Math.pow(acotar(1 - d / 130), 2)
        px += (dx / d) * empuje * 70
        py += (dy / d) * empuje * 70

        // Vuelta completa en el viaje: sale y llega derecho.
        const g1 = (u + e) * Math.PI * 2 * q.giro + empuje * 2.2
        const [s1, c1] = [Math.sin(g1), Math.cos(g1)]
        const local = (c: V3): V3 => {
          const x = c[0] * c1 + c[2] * s1
          const z = -c[0] * s1 + c[2] * c1
          return girar([x, c[1] * c1 - z * s1, c[1] * s1 + z * c1])
        }
        const m = tam * k * esc
        lista.push({
          z: v[2],
          dibujar: () => {
            for (const cara of CARAS) {
              const nn = local(cara.n)
              if (nn[2] > -0.02) continue
              const luz = 0.4 + 0.76 * Math.max(0, nn[0] * -0.22 + nn[1] * 0.64 - nn[2] * 0.72)
              g.fillStyle = `rgb(${col.map((c) => Math.min(255, Math.round(c * luz))).join(',')})`
              g.beginPath()
              cara.v.forEach((esq, x) => {
                const o = local(esq)
                if (x) g.lineTo(px + o[0] * m, py - o[1] * m)
                else g.moveTo(px + o[0] * m, py - o[1] * m)
              })
              g.fill()
            }
          },
        })
      }
      lista.sort((a, b) => b.z - a.z).forEach((x) => x.dibujar())
    }

    let cuadro = 0
    let visible = false
    const ciclo = (ms: number) => {
      pintar(ms)
      cuadro = visible ? requestAnimationFrame(ciclo) : 0
    }
    const ver = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible && !cuadro) cuadro = requestAnimationFrame(ciclo)
    })
    const tamano = new ResizeObserver(medir)
    medir()
    tamano.observe(lienzo)
    ver.observe(lienzo)
    window.addEventListener('pointermove', mover, { passive: true })
    return () => {
      visible = false
      cancelAnimationFrame(cuadro)
      ver.disconnect()
      tamano.disconnect()
      window.removeEventListener('pointermove', mover)
    }
  }, [formas, progreso, ancho, celular])

  return <canvas ref={ref} aria-hidden="true" className={`block h-full w-full ${className}`} />
}

export default EscenaCubos
