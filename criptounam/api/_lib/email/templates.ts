/**
 * Plantillas de correo. Todo lo que venga de un usuario (nombre, título de un
 * proyecto…) pasa por `esc()` antes de entrar al HTML: las plantillas viejas
 * interpolaban `${name}` crudo, así que un nombre con `<a href=…>` acababa
 * como enlace de phishing firmado por el dominio de CriptoUNAM.
 *
 * Para añadir un correo nuevo: escribe una función que devuelva `Plantilla`
 * usando `layout()` y llámala desde `sendEmail()` en `client.ts`.
 */

export type Plantilla = { subject: string; html: string; text: string }

const ENTIDADES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

export function esc(v: unknown): string {
  return String(v ?? '').replace(/[&<>"']/g, (c) => ENTIDADES[c])
}

export function appUrl(): string {
  return (process.env.APP_URL || 'https://criptounam.xyz').replace(/\/$/, '')
}

/** Colores de la marca (tokens Goya del sitio). */
const GOLD = '#e9af3c'
const NAVY = '#112441'
const PAPER = '#ecf7ff'
const FONDO = '#0d1620'

function boton(href: string, texto: string): string {
  return `<a href="${esc(href)}" style="background:${GOLD};color:${NAVY};padding:14px 28px;text-decoration:none;border-radius:6px;font-weight:bold;display:inline-block">${esc(texto)}</a>`
}

/** Marco común. `cuerpo` ya debe venir escapado. `previa` es el texto gris que muestra la bandeja. */
export function layout(opts: {
  titulo: string
  cuerpo: string
  pie?: string
  previa?: string
  /** Imagen 600×240 (2×) en lugar de la barra con el emblema: p. ej. los monitos de los premios. */
  encabezado?: { src: string; alt: string }
}): string {
  const emblema = `${appUrl()}/images/emblema-criptounam.png`
  const previa = opts.previa
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(opts.previa)}</div>`
    : ''
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>${esc(opts.titulo)}</title></head>
<body style="margin:0;padding:0;background:${FONDO};font-family:Arial,Helvetica,sans-serif">
  ${previa}
  <div style="max-width:600px;margin:0 auto;padding:24px 12px">
    <div style="background:${NAVY};color:#c9d5e6;border:1px solid #284674;border-radius:10px;overflow:hidden">
      ${
        opts.encabezado
          ? `<img src="${esc(opts.encabezado.src)}" width="600" alt="${esc(opts.encabezado.alt)}" style="display:block;width:100%;height:auto;border:0;border-bottom:3px solid ${GOLD};background:#16233A">`
          : `<div style="padding:22px 32px;border-bottom:3px solid ${GOLD};background:linear-gradient(135deg,#204479,${NAVY})">
        <img src="${emblema}" width="44" height="44" alt="" style="vertical-align:middle;border:0">
        <span style="vertical-align:middle;margin-left:10px;color:${PAPER};font-size:18px;font-weight:bold;letter-spacing:3px">CRIPTOUNAM</span>
      </div>`
      }
      <div style="padding:32px;line-height:1.6;font-size:15px">${opts.cuerpo}</div>
    </div>
    <div style="padding:20px;text-align:center;font-size:12px;color:#6f819b">
      ${opts.pie ?? ''}
      <p style="margin:8px 0 0">CriptoUNAM · Comunidad blockchain de la UNAM · <a href="${esc(appUrl())}" style="color:#8fb0dc">criptounam.xyz</a></p>
    </div>
  </div>
</body></html>`
}

function pieBaja(unsubscribeUrl: string): string {
  return `<p style="margin:0">¿No quieres recibir más correos? <a href="${esc(unsubscribeUrl)}" style="color:${GOLD}">Darte de baja</a></p>`
}

/** Doble confirmación: nadie queda suscrito con el correo de otra persona. */
export function confirmarSuscripcion(opts: { confirmUrl: string }): Plantilla {
  const cuerpo = `
    <h2 style="color:${PAPER};margin-top:0">Confirma tu suscripción</h2>
    <p>Alguien (esperamos que tú) pidió recibir el newsletter de CriptoUNAM en este correo.</p>
    <p>Para confirmarlo, pulsa el botón. El enlace caduca en 7 días.</p>
    <p style="text-align:center;margin:32px 0">${boton(opts.confirmUrl, 'Confirmar suscripción')}</p>
    <p style="font-size:13px;color:#888">Si no fuiste tú, ignora este correo: no te vamos a escribir más.</p>`
  return {
    subject: 'Confirma tu suscripción a CriptoUNAM',
    html: layout({ titulo: 'Confirma tu suscripción', cuerpo }),
    text: `Confirma tu suscripción al newsletter de CriptoUNAM:\n${opts.confirmUrl}\n\nEl enlace caduca en 7 días. Si no fuiste tú, ignora este correo.`,
  }
}

export function bienvenida(opts: { unsubscribeUrl: string }): Plantilla {
  const url = `${appUrl()}/newsletter`
  const cuerpo = `
    <h2 style="color:${PAPER};margin-top:0">¡Ya estás dentro!</h2>
    <p>Gracias por unirte a la comunidad blockchain de la UNAM. Te escribiremos con:</p>
    <ul>
      <li>Nuevas entradas del newsletter</li>
      <li>Cursos y certificaciones on-chain</li>
      <li>Eventos, hackathons y talleres</li>
      <li>Recompensas en $PUMA</li>
    </ul>
    <p style="text-align:center;margin:32px 0">${boton(url, 'Ver el newsletter')}</p>`
  return {
    subject: '¡Bienvenido a CriptoUNAM! 🚀',
    html: layout({ titulo: 'Bienvenido a CriptoUNAM', cuerpo, pie: pieBaja(opts.unsubscribeUrl) }),
    text: `¡Bienvenido a CriptoUNAM!\n\nTe escribiremos con nuevas entradas, cursos, eventos y recompensas en $PUMA.\n\n${url}\n\nDarte de baja: ${opts.unsubscribeUrl}`,
  }
}

/** Página HTML mínima que devuelve el propio endpoint (baja / confirmación). */
export function paginaSimple(opts: { titulo: string; mensaje: string; formAction?: string; boton?: string }): string {
  const form = opts.formAction
    ? `<form method="POST" action="${esc(opts.formAction)}"><button type="submit" style="background:${GOLD};color:#000;border:0;padding:14px 28px;border-radius:8px;font-weight:bold;font-size:16px;cursor:pointer">${esc(opts.boton ?? 'Confirmar')}</button></form>`
    : `<p><a href="${esc(appUrl())}" style="color:${GOLD}">Volver a CriptoUNAM</a></p>`
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(opts.titulo)}</title></head>
<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0f0f1a;color:#E0E0E0;font-family:Arial,Helvetica,sans-serif;padding:16px">
  <main style="max-width:480px;text-align:center">
    <h1 style="color:${GOLD}">${esc(opts.titulo)}</h1>
    <p>${esc(opts.mensaje)}</p>
    ${form}
  </main>
</body></html>`
}

/**
 * Aviso a quien ganó la rifa. Los dos premios se pagan igual: transferencia
 * interna de Bitget en USDT al UID que la persona registró en la rifa.
 */
export type PremioCorreo = {
  tipo: 'claude' | 'bitget'
  /** Nombre que dejó en la rifa (puede venir vacío). */
  nombre: string | null
  /** UID de Bitget completo: el correo solo muestra los últimos 4 dígitos. */
  uid: string
  /** USDT a depositar. */
  monto: number
  /** Cuándo llega, en palabras: "antes del 23 de diciembre". */
  plazo: string
  evento: string
}

export function premioRifa(o: PremioCorreo): Plantilla {
  const hola = o.nombre ? `¡Hola, ${o.nombre}!` : '¡Hola!'
  const uid = `···${o.uid.slice(-4)}`
  const usdt = `${o.monto} USDT`
  const rifa = `${appUrl()}/rifa`
  const esClaude = o.tipo === 'claude'

  const premio = esClaude ? 'Un mes de Claude Pro' : `${usdt} en Bitget`
  const subject = esClaude
    ? '¡Ganaste un mes de Claude en la rifa CriptoUNAM × Bitget! 🎄'
    : `¡Ganaste ${usdt} en la rifa CriptoUNAM × Bitget! 🎄`

  const intro = esClaude
    ? `Tu nombre salió en la rifa del ${esc(o.evento)} y te llevas <b style="color:${PAPER}">un mes de Claude Pro</b>, la IA con la que diseñamos las estrategias del taller.`
    : `Tu nombre salió en la rifa del ${esc(o.evento)} y te llevas <b style="color:${PAPER}">${usdt}</b> directo a tu cuenta de Bitget.`

  const como = esClaude
    ? `Para que no dependas de una tarjeta, te depositamos el valor de la membresía, <b style="color:${PAPER}">${usdt}</b>, en tu cuenta de Bitget. Con eso pagas tu suscripción Pro en <a href="https://claude.ai" style="color:${GOLD}">claude.ai</a>.`
    : `Te lo enviamos como transferencia interna de Bitget: sin comisiones y sin tener que hacer nada de tu lado.`

  const extra = esClaude
    ? `<p><b style="color:${PAPER}">Un tip:</b> retoma el bot del taller y pídele a Claude que te ayude a hacer el backtest de tu estrategia antes de operarla con dinero real.</p>`
    : `<p>¿Quieres seguir practicando? Únete al equipo CriptoUNAM en el <a href="${esc(appUrl())}/trading" style="color:${GOLD}">torneo de trading de Bitget</a>.</p>
       <p style="font-size:12px;color:#6f819b">Operar criptoactivos implica riesgo de pérdida. Nada de esto es asesoría financiera.</p>`

  const fila = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;color:#8fa3bf;font-size:13px">${k}</td><td style="padding:6px 0;text-align:right;color:${PAPER};font-weight:bold">${v}</td></tr>`

  const cuerpo = `
    <p style="margin:0 0 6px;font-family:'Courier New',monospace;font-size:12px;letter-spacing:2px;color:${GOLD}">RIFA NAVIDEÑA · CRIPTOUNAM × BITGET</p>
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px">${esc(hola)} Ganaste 🎉</h2>
    <p>${intro}</p>

    <div style="margin:24px 0;padding:20px 22px;background:${FONDO};border:1px solid #284674;border-left:4px solid ${GOLD};border-radius:6px">
      <p style="margin:0;font-size:12px;letter-spacing:2px;color:#8fa3bf">TU PREMIO</p>
      <p style="margin:4px 0 14px;font-size:24px;font-weight:bold;color:${GOLD}">${premio}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #284674">
        ${fila('Monto', usdt)}
        ${fila('Se deposita a', `UID de Bitget ${uid}`)}
        ${fila('Llega', esc(o.plazo))}
      </table>
    </div>

    <p>${como}</p>
    <p>Lo vas a ver en el historial de tu cuenta de Bitget, en <i>Activos</i>. <b style="color:${PAPER}">¿Ese UID no es tuyo o cambiaste de cuenta?</b> Responde a este correo con el UID correcto antes de que hagamos la transferencia.</p>
    ${extra}

    <p style="text-align:center;margin:30px 0">${boton(rifa, 'Ver a los ganadores')}</p>

    <div style="padding:14px 16px;background:rgba(233,175,60,.08);border:1px solid rgba(233,175,60,.35);border-radius:6px;font-size:13px">
      🔒 <b style="color:${PAPER}">Cuida tu cuenta:</b> nunca te vamos a pedir tu contraseña, códigos 2FA, frase semilla ni que nos envíes dinero para liberar el premio. Si alguien te lo pide en nombre de CriptoUNAM, es una estafa.
    </div>

    <p style="margin-top:26px">Gracias por venir a cerrar el año con nosotros. ¡Felices fiestas!<br><b style="color:${PAPER}">Equipo CriptoUNAM</b></p>`

  const text = [
    `${hola} Ganaste en la rifa navideña CriptoUNAM × Bitget.`,
    '',
    `Tu premio: ${premio}`,
    `Monto: ${usdt}`,
    `Se deposita a: UID de Bitget ${uid}`,
    `Llega: ${o.plazo}`,
    '',
    esClaude
      ? `Te depositamos el valor de un mes de Claude Pro (${usdt}) en tu cuenta de Bitget para que pagues tu suscripción en https://claude.ai.`
      : 'Te lo enviamos como transferencia interna de Bitget, sin comisiones.',
    'Lo verás en el historial de tu cuenta de Bitget, en Activos. Si ese UID no es tuyo, responde a este correo con el correcto.',
    '',
    `Ganadores: ${rifa}`,
    '',
    'Nunca te pediremos tu contraseña, códigos 2FA, frase semilla ni dinero para liberar el premio.',
    ...(esClaude ? [] : ['', 'Operar criptoactivos implica riesgo de pérdida. No es asesoría financiera.']),
    '',
    'Equipo CriptoUNAM',
  ].join('\n')

  return {
    subject,
    html: layout({
      titulo: subject,
      cuerpo,
      previa: `${premio} · se deposita en USDT a tu UID de Bitget ${uid}`,
      // Generados con redes/correo-encabezados.mjs
      encabezado: {
        src: `${appUrl()}/images/correo/premio-${o.tipo}.png`,
        alt: esClaude ? 'CriptoUNAM × Claude' : 'CriptoUNAM × Bitget',
      },
    }),
    text,
  }
}

/** Los mismos datos que muestra /trading (TORNEO en src/pages/TorneoTrading.tsx). */
const TORNEO_CORREO = {
  referido: 'https://partner.bitget.com/bg/7FFP58',
  competencia:
    'https://www.bitget.com/es/activity/competitionNew/f81cc854704753a88164042c970fe69d?teamId=1530&name=BGUSER-8N38YYRS&clacCode=8N38YYRS',
  codigoEquipo: '8N38YYRS',
}

/**
 * Confirmación de inscripción al Torneo de Trading. No repite nada que haya
 * escrito la persona (el formulario es público): solo el track, el final del
 * UID y si su cuenta quedó bajo el link de CriptoUNAM.
 */
export function inscripcionTorneo(o: {
  track: 'api' | 'manual'
  uid: string
  referido: 'verificado' | 'no_referido' | 'pendiente'
}): Plantilla {
  const pagina = `${appUrl()}/trading`
  const track = o.track === 'api' ? 'API y bots' : 'Trading manual'
  const uid = `···${o.uid.slice(-4)}`
  const estado = {
    verificado: {
      chip: 'Cuenta verificada',
      color: '#5fd39a',
      texto: 'Tu UID está registrado bajo el link de CriptoUNAM: compites por premios.',
    },
    pendiente: {
      chip: 'Verificación pendiente',
      color: GOLD,
      texto: 'Todavía no confirmamos tu UID con Bitget. Lo revisamos en los próximos días y, si algo falta, te escribimos.',
    },
    no_referido: {
      chip: 'Falta el link de CriptoUNAM',
      color: '#ff8a8f',
      texto: `Tu UID no aparece bajo el link de CriptoUNAM, así que por ahora no puedes recibir premios. Crea tu cuenta con <a href="${TORNEO_CORREO.referido}" style="color:${GOLD}">nuestro link de afiliado</a> y vuelve a inscribirte con el UID nuevo.`,
    },
  }[o.referido]

  const fila = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;color:#8fa3bf;font-size:13px">${k}</td><td style="padding:6px 0;text-align:right;color:${PAPER};font-weight:bold">${v}</td></tr>`
  const paso = (n: string, t: string) =>
    `<tr><td style="padding:8px 12px 8px 0;vertical-align:top;font-family:'Courier New',monospace;color:${GOLD};font-weight:bold">${n}</td><td style="padding:8px 0">${t}</td></tr>`

  const subject = 'Tu inscripción al Torneo de Trading CriptoUNAM × Bitget'
  const cuerpo = `
    <p style="margin:0 0 6px;font-family:'Courier New',monospace;font-size:12px;letter-spacing:2px;color:${GOLD}">TORNEO DE TRADING · EDICIÓN 2027</p>
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px">Tu inscripción quedó registrada</h2>
    <p>Gracias por sumarte al equipo CriptoUNAM en el torneo de trading con Bitget.</p>

    <div style="margin:24px 0;padding:20px 22px;background:${FONDO};border:1px solid #284674;border-left:4px solid ${estado.color};border-radius:6px">
      <p style="margin:0 0 12px"><span style="display:inline-block;padding:4px 10px;border:1px solid ${estado.color};border-radius:99px;color:${estado.color};font-size:12px;font-weight:bold">${estado.chip}</span></p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #284674">
        ${fila('Track', track)}
        ${fila('UID de Bitget', uid)}
      </table>
      <p style="margin:14px 0 0;font-size:14px">${estado.texto}</p>
    </div>

    <p style="color:${PAPER};font-weight:bold;margin-bottom:4px">Lo que sigue</p>
    <table role="presentation" cellpadding="0" cellspacing="0">
      ${paso('01', `Únete al equipo en la <a href="${TORNEO_CORREO.competencia}" style="color:${GOLD}">competencia de Bitget</a> con el código <b style="color:${PAPER}">${TORNEO_CORREO.codigoEquipo}</b>.`)}
      ${paso('02', 'Completa la verificación (KYC) y activa 2FA en Bitget: sin eso no hay premio.')}
      ${paso('03', 'Las fechas y premios se anuncian pronto: te avisamos por este correo.')}
    </table>

    <p style="text-align:center;margin:30px 0">${boton(pagina, 'Ver reglas del torneo')}</p>

    <div style="padding:14px 16px;background:rgba(233,175,60,.08);border:1px solid rgba(233,175,60,.35);border-radius:6px;font-size:13px">
      🔒 Nunca te vamos a pedir tu contraseña, códigos 2FA, llaves API ni que nos envíes dinero. Si alguien te lo pide en nombre de CriptoUNAM, es una estafa.
    </div>
    <p style="font-size:12px;color:#6f819b;margin-top:18px">Operar criptoactivos implica riesgo de pérdida; nada de esto es asesoría financiera. El link de Bitget de este correo es un link de afiliado de CriptoUNAM.</p>
    <p style="font-size:12px;color:#6f819b">¿No te inscribiste tú? Ignora este correo.</p>`

  const text = [
    'Tu inscripción al Torneo de Trading CriptoUNAM × Bitget quedó registrada.',
    '',
    `Track: ${track}`,
    `UID de Bitget: ${uid}`,
    `Estado: ${estado.chip}`,
    estado.texto.replace(/<[^>]+>/g, '') + (o.referido === 'no_referido' ? ` ${TORNEO_CORREO.referido}` : ''),
    '',
    'Lo que sigue:',
    `1. Únete al equipo en la competencia de Bitget con el código ${TORNEO_CORREO.codigoEquipo}: ${TORNEO_CORREO.competencia}`,
    '2. Completa KYC y activa 2FA en Bitget.',
    '3. Te avisamos por este correo cuando se anuncien fechas y premios.',
    '',
    `Reglas: ${pagina}`,
    '',
    'Nunca te pediremos contraseña, 2FA, llaves API ni dinero.',
    'Operar criptoactivos implica riesgo de pérdida. No es asesoría financiera. El link de Bitget es de afiliado.',
    '¿No te inscribiste tú? Ignora este correo.',
  ].join('\n')

  return { subject, html: layout({ titulo: subject, cuerpo, previa: `${track} · ${estado.chip}` }), text }
}
