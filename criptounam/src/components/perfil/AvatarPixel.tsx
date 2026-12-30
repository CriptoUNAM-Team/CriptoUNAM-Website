import React from 'react'

/** Avatar de píxeles que sale siempre igual para la misma cuenta. */
const AvatarPixel: React.FC<{ semilla: string; className?: string }> = ({ semilla, className = '' }) => {
  let h = 2166136261
  for (const c of semilla) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  const azar = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ (h >>> 13)) >>> 0) / 4294967296
  const celdas: React.ReactNode[] = []
  // Mitad izquierda al azar y la otra en espejo: así se lee como una cara.
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 4; x++) {
      const r = azar()
      if (r < 0.42) continue
      const color = r > 0.86 ? '#ecf7ff' : r > 0.7 ? '#3f7fd6' : '#e9af3c'
      for (const cx of [x, 7 - x]) celdas.push(<rect key={`${cx}-${y}`} x={cx * 10 + 0.7} y={y * 10 + 0.7} width={8.6} height={8.6} fill={color} />)
    }
  return (
    <svg viewBox="-10 -10 100 100" className={className} aria-hidden="true">
      <rect x={-10} y={-10} width={100} height={100} fill="#112441" />
      {celdas}
    </svg>
  )
}

export default AvatarPixel
