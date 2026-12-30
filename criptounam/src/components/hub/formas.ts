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
