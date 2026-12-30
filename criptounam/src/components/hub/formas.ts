import { BITMAP_G } from '../goya/bitmaps'

/**
 * Figuras del Hub en mapa de bits, las mismas de sus portadas.
 * '#' claro · A ámbar · B azul · D marino · '.' vacío
 */
export type Forma = string[]

export const CAMPUS: Forma = ['.....AAA.....', '...AAAAAAA...', '.AAAAAAAAAAA.', '#############', '..##..#..##..', '..##..#..##..', '..##..#..##..', '..##..#..##..', '..##..#..##..', '.###########.', '#############']
export const CODIGO: Forma = ['#############', '#A.A.A......#', '#############', '#...........#', '#..B.....B..#', '#.B...A...B.#', '#B...A.....B#', '#.B.A.....B.#', '#..B.....B..#', '#...........#', '#############', '.....###.....', '...#######...']
export const COHETE: Forma = ['.....#.....', '....###....', '...#####...', '...#BB##...', '...#BB##...', '...#####...', '...#####...', '.A.#####.A.', 'AA.#####.AA', 'AAA#####AAA', 'A..#####..A', '....###....', '....AAA....', '.....A.....']
export const CHARLA: Forma = ['..#######....', '.#########...', '.#.##.##.#...', '.#########...', '.#########...', '..#######....', '...##..AAAAA.', '..##..AAAAAAA', '......A.A.A.A', '......AAAAAAA', '.......AAAAA.', '.........AA..', '..........AA.']
export const LETRAS: Forma = ['##..##.AA..AA.BBBBB.', '##..##.AA..AA.BB..BB', '##..##.AA..AA.BB..BB', '######.AA..AA.BBBBB.', '##..##.AA..AA.BB..BB', '##..##.AA..AA.BB..BB', '##..##..AAAA..BBBBB.']
/** Sin figura: todos los cubos quedan flotando. */
export const POLVO: Forma = []

/** Goya Hack: la G del cartel, tres personas, la copa y el año. */
export const LETRA_G: Forma = BITMAP_G.map((f) => f.replace(/#/g, 'A'))
export const EQUIPO: Forma = ['......AA......', '......AA......', '.##..AAAA..BB.', '.##.AAAAAA.BB.', '####A.AA.ABBBB', '#.##..AA..BB.B', '..##..AA..BB..', '.#.#.AAAA.B.B.', '.#.#.A..A.B.B.', '##.#AA..AAB.BB']
export const COPA: Forma = ['.AAAAAAAAA.', '#AAAAAAAAA#', '#.AAAAAAA.#', '#.AAAAAAA.#', '.#AAAAAAA#.', '...AAAAA...', '....AAA....', '.....A.....', '.....A.....', '...BBBBB...', '..BBBBBBB..']
export const ANIO_2027: Forma = ['AAAA.####.AAAA.####', '...A.#..#....A....#', '...A.#..#....A....#', 'AAAA.#..#.AAAA...#.', 'A....#..#.A......#.', 'A....#..#.A.....#..', 'AAAA.####.AAAA..#..']

/** Eventos y tablero de ideas. */
export const CALENDARIO: Forma = ['..#.....#..', 'AAAAAAAAAAA', 'AAAAAAAAAAA', '#.........#', '#.BB.BB.BB#', '#.BB.BB.BB#', '#.........#', '#.BB.AA.BB#', '#.BB.AA.BB#', '#.........#', '###########']
export const FOCO: Forma = ['...AAAAA...', '..AAAAAAA..', '.AAA###AAA.', '.AA#AAA#AA.', '.AA#AAA#AA.', '.AAA#A#AAA.', '..AA#A#AA..', '...A#A#A...', '...#####...', '...BBBBB...', '...#####...', '....BBB....']
/** Credencial con foto, datos y barra de avance: el perfil. */
export const CREDENCIAL: Forma = ['......AAA......', '......A.A......', '###############', '#.............#', '#..AA....BBBB.#', '#..AA.........#', '#.AAAA...BBB..#', '#.AAAA........#', '#.............#', '#.AAAAAAAA###.#', '#.............#', '###############']
export const URNA: Forma = ['....AAAA....', '....A##A....', '....A##A....', '....AAAA....', '.#####A####.', '############', '#..........#', '#....BB....#', '#...BBBB...#', '#..BB..BB..#', '#..........#', '############']

/* Figuras del newsletter: una por tema. */
export const PERIODICO: Forma = ['##############.', '#AAA.AA.AA.AA#.', '#AAA.AA.AA.AA#.', '#............##', '#BBBBB.#####.##', '#BBBBB.......##', '#BBBBB.#####.##', '#BBBBB.......##', '#............##', '#.##########.##', '#............##', '##############.']
export const PLANETA: Forma = ['....BBBBB....', '..BBAABBBBB..', '.BAAAAABBBAB.', '.BAAAABBBAAB.', 'BBBAABBBAAAAB', 'BBBBABBBBAAAB', 'BBBBAAABBBAAB', 'BBBBAAAABBBBB', '.BBBAAABBBAB.', '.BBBAABBBBBB.', '..BBABBBBBB..', '....BBBBB....']
export const ESCUDO: Forma = ['.....###.....', '#############', '#BBBBBBBBBBB#', '#BBBBBBBBBAB#', '#BBBBBBBBAAB#', '#BABBBBBAABB#', '#BAABBBAABBB#', '#BBAABAABBBB#', '.#BBAAABBBB#.', '.#BBBABBBBB#.', '..#BBBBBBB#..', '...##BBB##...', '.....###.....']
export const BITCOIN: Forma = ['....AAAAA....', '..AAA#A#AAA..', '.AA######AAA.', '.AAA##AA##AA.', 'AAAA##AA##AAA', 'AAAA#####AAAA', 'AAAA##AA##AAA', 'AAAA##AA##AAA', '.AA######AAA.', '.AAAA#A#AAAA.', '..AAAAAAAAA..', '....AAAAA....']
export const LIBRO: Forma = ['.######.######.', '#......#......#', '#.BBBB.#.AAAA.#', '#......#......#', '#.BBBB.#.AAAA.#', '#......#......#', '#.BBB..#.AAA..#', '#......#......#', '#.######.####.#', '##.....#.....##', '.......#.......']
