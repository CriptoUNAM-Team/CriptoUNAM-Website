import React from 'react'
import type { EscuelaId } from '../../data/hub'

/** Dibuja un mapa de bits: '#' claro · A ámbar · B azul. */
export const Pixel: React.FC<{ mapa: string[]; className?: string }> = ({ mapa, className = '' }) => (
  <svg viewBox={`0 0 ${mapa[0].length} ${mapa.length}`} className={`block ${className}`} shapeRendering="crispEdges" aria-hidden="true">
    {mapa.flatMap((f, y) =>
      [...f].map((c, x) => c !== '.' && <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={c === 'A' ? '#E9AF3C' : c === 'B' ? '#4688E2' : '#EAF1FB'} />),
    )}
  </svg>
)

/** Un ícono por entrega, en el mismo orden que `entregas` de data/hub.ts. */
export const ICONOS: Record<EscuelaId, string[][]> = {
  builders: [
    ['.........', '.......AA', '......AA.', 'AA...AA..', '.AA.AA...', '..AAA....', '...A.....', '.........', '#########'],
    ['.........', '..#..A#..', '.#...A.#.', '#...A...#', '#...A...#', '.#.A...#.', '..#A..#..', '.........', '.........'],
    ['.AAAAAAA.', 'A.AAAAA.A', 'A.AAAAA.A', '.AAAAAAA.', '...AAA...', '....A....', '....A....', '..#####..', '..#####..'],
  ],
  aceleradora: [
    ['#######..', '#.....#..', '#.#.#.#..', '#.....#..', '####AAAAA', '.#..AAAAA', '....A.A.A', '....AAAAA', '.......A.'],
    ['#########', '#A.A....#', '#########', '#..A....#', '#..AAA..#', '#..AAAA.#', '#..AAA..#', '#..A....#', '#########'],
    ['..AAAAA..', '.A.....A.', 'A...#...A', 'A..###..A', 'A..#....A', 'A..###..A', 'A....#..A', '.A.###.A.', '..AAAAA..'],
  ],
  comunidad: [
    ['.#.....#.', '#########', '#########', '#.......#', '#.AA.AA.#', '#.AA.AA.#', '#.......#', '#.AA....#', '#########'],
    ['...##....', '...##....', '..####...', '.######..', '.#.##.#.A', '...##..AA', '..#..#.A.', '..#..#...', '.##..##..'],
    ['.##......', '.##...AA.', '####..AA.', '.##..AAAA', '.##...AA.', '#..#..AA.', '#..#.A..A', '.....A..A', '.........'],
  ],
}
