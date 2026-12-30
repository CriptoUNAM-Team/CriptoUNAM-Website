/** Contenido del Hub universitario. Sale de docs/hub (plan 2027). */

/** Las claves deben coincidir con `UNIVERSIDADES` de api/_lib/hub.ts. */
export const UNIVERSIDADES: { id: string; corto: string; nombre: string }[] = [
  { id: 'unam', corto: 'UNAM', nombre: 'Universidad Nacional Autónoma de México' },
  { id: 'ipn', corto: 'IPN', nombre: 'Instituto Politécnico Nacional' },
  { id: 'uam', corto: 'UAM', nombre: 'Universidad Autónoma Metropolitana' },
  { id: 'uacm', corto: 'UACM', nombre: 'Universidad Autónoma de la Ciudad de México' },
  { id: 'tecnm', corto: 'TecNM', nombre: 'Tecnológico Nacional de México' },
  { id: 'uaemex', corto: 'UAEMéx', nombre: 'Universidad Autónoma del Estado de México' },
  { id: 'buap', corto: 'BUAP', nombre: 'Benemérita Universidad Autónoma de Puebla' },
  { id: 'uaq', corto: 'UAQ', nombre: 'Universidad Autónoma de Querétaro' },
  { id: 'udg', corto: 'UdeG', nombre: 'Universidad de Guadalajara' },
  { id: 'uanl', corto: 'UANL', nombre: 'Universidad Autónoma de Nuevo León' },
  { id: 'uv', corto: 'UV', nombre: 'Universidad Veracruzana' },
  { id: 'uaeh', corto: 'UAEH', nombre: 'Universidad Autónoma del Estado de Hidalgo' },
  { id: 'uaem', corto: 'UAEM', nombre: 'Universidad Autónoma del Estado de Morelos' },
  { id: 'ugto', corto: 'UG', nombre: 'Universidad de Guanajuato' },
  { id: 'uaslp', corto: 'UASLP', nombre: 'Universidad Autónoma de San Luis Potosí' },
  { id: 'uady', corto: 'UADY', nombre: 'Universidad Autónoma de Yucatán' },
  { id: 'uabc', corto: 'UABC', nombre: 'Universidad Autónoma de Baja California' },
  { id: 'itesm', corto: 'Tec', nombre: 'Tecnológico de Monterrey' },
  { id: 'ibero', corto: 'Ibero', nombre: 'Universidad Iberoamericana' },
  { id: 'itam', corto: 'ITAM', nombre: 'Instituto Tecnológico Autónomo de México' },
  { id: 'anahuac', corto: 'Anáhuac', nombre: 'Universidad Anáhuac' },
  { id: 'up', corto: 'UP', nombre: 'Universidad Panamericana' },
  { id: 'lasalle', corto: 'La Salle', nombre: 'Universidad La Salle' },
  { id: 'unitec', corto: 'UNITEC', nombre: 'Universidad Tecnológica de México' },
  { id: 'uvm', corto: 'UVM', nombre: 'Universidad del Valle de México' },
  { id: 'otra', corto: 'Otra', nombre: 'Otra universidad' },
]

/** Nombre del capítulo: quien viene de una universidad sin lista entra al abierto. */
export const capitulo = (id: string | null | undefined) =>
  !id || id === 'otra' ? 'Capítulo Abierto' : UNIVERSIDADES.find((u) => u.id === id)?.corto ?? id.toUpperCase()

/** Con cuántos miembros puede una universidad pedir su capítulo. */
export const MINIMO_CAPITULO = 5

export const SEMESTRES = [
  ...Array.from({ length: 12 }, (_, i) => ({ id: String(i + 1), label: `${i + 1}.º semestre` })),
  { id: 'posgrado', label: 'Posgrado' },
  { id: 'egreso', label: 'Ya egresé' },
]
export const semestreTexto = (id: string) => SEMESTRES.find((s) => s.id === id)?.label ?? id

export const PLANTELES_UNAM = [
  'Facultad de Ingeniería', 'Facultad de Ciencias', 'Facultad de Economía', 'Facultad de Contaduría y Administración',
  'Facultad de Derecho', 'Facultad de Química', 'Facultad de Ciencias Políticas y Sociales', 'Facultad de Arquitectura',
  'Facultad de Filosofía y Letras', 'Facultad de Psicología', 'Facultad de Medicina', 'Facultad de Artes y Diseño',
  'FES Acatlán', 'FES Aragón', 'FES Cuautitlán', 'FES Iztacala', 'FES Zaragoza', 'ENES León', 'ENES Morelia',
  'ENES Juriquilla', 'ENES Mérida', 'CCH', 'Escuela Nacional Preparatoria',
]

export const CARRERAS = [
  'Ingeniería en Computación', 'Ciencias de la Computación', 'Ingeniería en Sistemas', 'Informática', 'Ingeniería de Software',
  'Ciencia de Datos', 'Matemáticas', 'Matemáticas Aplicadas', 'Actuaría', 'Física', 'Ingeniería Eléctrica Electrónica',
  'Ingeniería Mecatrónica', 'Ingeniería Industrial', 'Economía', 'Administración', 'Contaduría', 'Finanzas',
  'Negocios Internacionales', 'Derecho', 'Diseño Gráfico', 'Diseño Industrial', 'Comunicación', 'Relaciones Internacionales',
]

export type EscuelaId = 'builders' | 'aceleradora' | 'comunidad'

export const ESCUELAS: { id: EscuelaId; nombre: string; lema: string; texto: string; entregas: string[]; imagen: string }[] = [
  {
    id: 'builders',
    nombre: 'Builders',
    lema: 'Aprende a programar y construye',
    texto: 'Desde tu primera línea de código hasta contratos inteligentes, IA aplicada y seguridad. Se trabaja en squads de 3 a 5 personas.',
    entregas: ['Cursos terminados', 'Código en proyectos abiertos', 'Equipos para hackathones'],
    imagen: '/images/hub/builders.webp',
  },
  {
    id: 'aceleradora',
    nombre: 'Aceleradora',
    lema: 'Lleva tu idea a startup',
    texto: 'Cuatro etapas: idea, prototipo, primeros usuarios y tracción. Con mentores y un Demo Day al cerrar cada temporada.',
    entregas: ['10 entrevistas para validar', 'Un demo que funciona', 'Postulación a becas y fondos'],
    imagen: '/images/hub/aceleradora.webp',
  },
  {
    id: 'comunidad',
    nombre: 'Comunidad',
    lema: 'Haz crecer tu universidad',
    texto: 'Eventos, talleres, contenido y capítulos. Aquí se forma a quienes van a llevar la comunidad cuando los demás egresen.',
    entregas: ['Talleres y eventos', 'Miembros nuevos con su primera tarea', 'Un sucesor por cargo'],
    imagen: '/images/hub/comunidad.webp',
  },
]

export const RANGOS: { nombre: string; xp: string; requisito: string; abre: string }[] = [
  { nombre: 'Miembro', xp: '0 XP', requisito: 'Te registras y entregas tu primera tarea.', abre: 'Cursos, squads y oportunidades.' },
  { nombre: 'Builder', xp: '500 XP', requisito: 'Un entregable que se pueda revisar: un curso, código o un hackathon.', abre: 'Equipos de hackathon y etapa Idea de la Aceleradora.' },
  { nombre: 'Mentor', xp: '2,000 XP', requisito: 'Guiaste a un squad y diste un taller.', abre: 'Calificar entregas y dirigir una escuela.' },
  { nombre: 'Embajador', xp: '5,000 XP', requisito: 'Llevaste un cargo una temporada completa y dejaste sucesor.', abre: 'Representar al Hub y fundar capítulos.' },
]
export const XP_BUILDER = 500

export const PASOS_CAPITULO = [
  { titulo: 'Junta a cinco', texto: 'Cinco personas de tu universidad con su ficha del Hub.' },
  { titulo: 'Firma la carta', texto: 'El manifiesto y unas cuantas reglas comunes. Lo demás lo decide tu capítulo.' },
  { titulo: 'Una temporada de prueba', texto: 'Dos eventos, diez miembros con su primera tarea y un líder con sucesor.' },
  { titulo: 'La comunidad vota', texto: 'El Consejo de Capítulos lo confirma y tu universidad tiene asiento propio.' },
]

export const MANIFIESTO: { titulo: string; texto: string }[] = [
  { titulo: 'Aquí se construye, no se escucha.', texto: 'Eres miembro por lo que entregas: un commit, un taller, una postulación, un prototipo.' },
  { titulo: 'Llevamos el nombre, no la frontera.', texto: 'Cualquier universidad que trabaje de forma abierta, rigurosa y en español es casa.' },
  { titulo: 'Todos empiezan por algo pequeño y real.', texto: 'El primer día recibes una tarea, y esa tarea importa.' },
  { titulo: 'El rango se gana; el cargo se presta.', texto: 'Lo que construiste es tuyo para siempre. Los cargos son temporales.' },
  { titulo: 'Nadie se va sin dejar sucesor.', texto: 'Quien lidera forma a quien lo va a reemplazar.' },
  { titulo: 'Una oportunidad compartida es una oportunidad acompañada.', texto: 'No reenviamos becas: las postulamos juntos, con fecha y revisión.' },
  { titulo: 'Intentar cuenta.', texto: 'Una postulación rechazada vale más que una que nunca se envió.' },
  { titulo: 'Del primer taller a la startup.', texto: 'Aprender, construir, competir, fundar. Y regresar a abrir el camino.' },
  { titulo: 'Reconocemos, no compramos.', texto: 'La reputación registra lo que hiciste. No pagamos por asistir.' },
  { titulo: 'Transparencia por defecto.', texto: 'Metas, resultados y cuentas públicas en cada temporada.' },
  { titulo: 'Neutrales con los protocolos, leales con los estudiantes.', texto: 'Trabajamos con muchas marcas; ninguna nos compra la agenda.' },
  { titulo: 'Egresar no es irse.', texto: 'Quien se gradúa pasa a ser mentor, jurado o aliado.' },
]

export const GRUPOS = {
  whatsapp: 'https://chat.whatsapp.com/ItF2XhThb8W5Cd7qvqxFyw?mode=gi_t',
  telegram: 'https://t.me/+US3WLlw1uuU0ZjUx',
}
