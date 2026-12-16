import React from 'react'
import type { BitmapColor, Paleta } from './bitmapsNavidad'

const PASO = 10

type Props = {
  bitmap: BitmapColor
  paleta: Paleta
  className?: string
  /** Etiqueta accesible. Sin ella el sprite sale del árbol de accesibilidad. */
  titulo?: string
  /** Separación entre celdas, en unidades de la retícula (10 = una celda). */
  separacion?: number
  /**
   * Clase extra por carácter, p. ej. `{ '1': 'nv-luz' }` para que las luces
   * parpadeen. Esas celdas reciben además `--k`, un índice para escalonar.
   */
  clases?: Readonly<Record<string, string>>
  /** Escalona la entrada de las celdas en diagonal (`--d`, ver navidad.css). */
  escalonado?: boolean
}

/**
 * Como `goya/PixelSprite`, pero con paleta: cada carácter del mapa es un color.
 * Un solo `<svg>` con un `<rect>` por celda, nítido a cualquier tamaño.
 */
const PixelColor: React.FC<Props> = ({
  bitmap,
  paleta,
  className = '',
  titulo,
  separacion = 1.2,
  clases,
  escalonado = false,
}) => {
  const columnas = Math.max(...bitmap.map((f) => f.length))
  const filas = bitmap.length
  const lado = PASO - separacion

  const celdas: React.ReactNode[] = []
  let k = 0
  bitmap.forEach((fila, y) => {
    ;[...fila].forEach((c, x) => {
      const color = paleta[c]
      if (c === '.' || !color) return
      const extra = clases?.[c]
      const estilo: Record<string, string | number> = {}
      if (extra) estilo['--k'] = k++
      if (escalonado) estilo['--d'] = `${(x + y) * 22}ms`
      celdas.push(
        <rect
          key={`${x}-${y}`}
          x={x * PASO}
          y={y * PASO}
          width={lado}
          height={lado}
          fill={color}
          className={[extra, escalonado ? 'nv-celda' : ''].filter(Boolean).join(' ') || undefined}
          style={Object.keys(estilo).length ? (estilo as React.CSSProperties) : undefined}
        />
      )
    })
  })

  return (
    <svg
      viewBox={`0 0 ${columnas * PASO - separacion} ${filas * PASO - separacion}`}
      className={className}
      role={titulo ? 'img' : 'presentation'}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      focusable="false"
      shapeRendering="crispEdges"
    >
      {celdas}
    </svg>
  )
}

export default PixelColor
