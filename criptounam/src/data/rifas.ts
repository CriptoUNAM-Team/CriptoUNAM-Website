/**
 * Textos de cada rifa en el sitio. El servidor (api/_lib/rifa.ts → RIFAS)
 * decide premios, cierre y sorteo; aquí solo vive lo que se pinta.
 */
import { BITGET_REFERIDO } from './bitget'

export type TextosRifa = {
  slug: string
  /** Ruta pública de inscripción. */
  ruta: string
  /** Texto del enlace que se muestra en pantalla y QR que apunta a él. */
  rutaCorta: string
  qr: string
  /** Pestaña del navegador y etiqueta del selector de la tómbola. */
  nombre: string
  antetitulo: string
  titulo: [string, string]
  intro: string
  /** Pasos previos a inscribirse (además de entrar e indicar el UID). */
  requisitos?: { t: string; d: string; enlace?: { href: string; texto: string } }[]
  /** Botón para entrar con Privy. */
  botonEntrar?: string
  /** Qué ve quien ganó. */
  gane: string
  /** Mientras espera el sorteo. */
  espera: string
  /** Letra chica bajo el formulario. */
  notas?: string[]
}

export const RIFAS_SITIO: Record<string, TextosRifa> = {
  'bitget-navidad-2026': {
    slug: 'bitget-navidad-2026',
    ruta: '/rifa',
    rutaCorta: 'criptounam.xyz/rifa',
    qr: '/images/rifa/qr-rifa.svg',
    nombre: 'Rifa del taller (15 dic)',
    antetitulo: '15 de diciembre · Comunal Insurgentes',
    titulo: ['Rifa', 'navideña'],
    intro:
      'Dos pasos: entra con Privy (correo o wallet) y escribe tu UID de Bitget. Con eso ya estás en la tómbola, un boleto por persona. Quédate cerca: cantamos a los ganadores en vivo.',
    gane: 'Acércate con el equipo de CriptoUNAM para reclamarlo',
    espera: 'Deja esta página abierta: si sales sorteado te avisamos aquí.',
  },
  'bitget-activacion-navidad-2026': {
    slug: 'bitget-activacion-navidad-2026',
    ruta: '/activacion',
    rutaCorta: 'criptounam.xyz/activacion',
    qr: '/images/rifa/qr-activacion.svg',
    nombre: 'Activación navideña (17–31 dic)',
    antetitulo: 'Ampliada: hasta el jueves 31 de diciembre',
    titulo: ['Activación', 'navideña'],
    botonEntrar: 'Participar',
    intro:
      'Sorteamos 3 kits de merch de Bitget entre quienes hagan su primer trade de al menos 20 USD con su cuenta abierta con el link de CriptoUNAM. Si abriste tu cuenta en el taller y aún no operas, también participas.',
    requisitos: [
      {
        t: 'Abre tu cuenta con el link de CriptoUNAM',
        d: 'Si la abriste en el taller del 15 de diciembre, ya la tienes.',
        enlace: { href: BITGET_REFERIDO.link, texto: 'Crear mi cuenta en Bitget' },
      },
      {
        t: 'Haz tu primer trade de al menos 20 USD',
        d: 'Antes de que termine el jueves 31 de diciembre (hora del centro de México).',
      },
      {
        t: 'Registra tu UID aquí',
        d: 'Así sabemos a quién avisarle. Validamos con Bitget que cumplas los dos pasos anteriores.',
      },
    ],
    gane: 'Te escribimos al correo de tu cuenta para coordinar el envío de tu kit',
    espera: 'La campaña cierra el jueves 31 de diciembre y sorteamos en enero, después de validar los UID con Bitget. Si ganas, te avisamos aquí y por correo.',
    notas: [
      'Solo mayores de 18 años. Un boleto por persona y por UID.',
      'Validamos con Bitget que la cuenta esté bajo el link de CriptoUNAM y que el primer trade sea de al menos 20 USD; quien no cumpla sale de la tómbola antes del sorteo.',
      'Operar criptoactivos implica riesgo de pérdida. No es asesoría financiera. El link de Bitget es un link de afiliado de CriptoUNAM.',
    ],
  },
}
