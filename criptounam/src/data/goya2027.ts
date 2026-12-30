import type { Parada } from '../components/hub/Recorrido'

/**
 * GOYA HACK 2027. Lo que no esté confirmado se queda en `null` y la página lo
 * muestra como "Por anunciar"; al llenarlo se actualiza solo.
 */
export const GOYA_2027: { fecha: string | null; sede: string | null; retos: string | null; registro: string | null } = {
  fecha: null,
  sede: null,
  retos: null,
  registro: null,
}

/** Cómo se vive un Goya Hack: el recorrido de la portada. */
export const PARADAS_GOYA: Parada[] = [
  {
    id: 'equipo',
    nombre: 'Arma equipo',
    lema: 'Nadie construye solo',
    texto: 'Junta a gente que sepa cosas distintas a ti. Quien programa necesita a quien diseña, y los dos a quien entiende el problema.',
    entregas: ['Código', 'Diseño', 'Negocio'],
    iconos: [
      ['.........', '..#...#..', '.#..A..#.', '#...A...#', '#..A....#', '.#.A...#.', '..#...#..', '.........', '.........'],
      ['.......AA', '......AAA', '.....AAA.', '....AAA..', '...##A...', '..###....', '.###.....', '.##......', '#........'],
      ['.......AA', '......A.A', '.....A...', '..#.A....', '.#.A.....', '#........', '..B..B..B', '..B..B..B', '#########'],
    ],
  },
  {
    id: 'construye',
    nombre: 'Construye',
    lema: 'De la idea al demo',
    texto: 'Llegas con una idea y sales con algo que se puede usar. Hay talleres para arrancar y mentorías para cuando te atoras.',
    entregas: ['Talleres con laptop abierta', 'Mentorías con quien ya lo hizo', 'Un prototipo que funciona'],
    iconos: [
      ['.........', '.#######.', '.#.....#.', '.#.A.A.#.', '.#..A..#.', '.#.....#.', '.#######.', '#########', '.........'],
      ['#######..', '#.....#..', '#.#.#.#..', '#.....#..', '####AAAAA', '.#..AAAAA', '....A.A.A', '....AAAAA', '.......A.'],
      ['#########', '#A.A....#', '#########', '#..A....#', '#..AAA..#', '#..AAAA.#', '#..AAA..#', '#..A....#', '#########'],
    ],
  },
  {
    id: 'demuestra',
    nombre: 'Demuestra',
    lema: 'Súbete al escenario',
    texto: 'Presentas tu proyecto frente al jurado. Y si quieres seguir después del hackathon, la Aceleradora del Hub te ayuda a llevarlo a usuarios reales.',
    entregas: ['Presentación ante el jurado', 'Tu proyecto publicado', 'Camino a la Aceleradora'],
    iconos: [
      ['..AAA....', '..AAA....', '..AAA....', '#.AAA.#..', '#.AAA.#..', '.#...#...', '..###....', '...#.....', '.#####...'],
      ['..#####..', '.#..#..#.', '#...#...#', '#########', '#...#...#', '#...#...#', '#########', '.#..#..#.', '..#####..'],
      ['....#....', '...###...', '...#B#...', '...###...', '..A###A..', '.AA###AA.', '.A.###.A.', '....A....', '...A.A...'],
    ],
  },
]
