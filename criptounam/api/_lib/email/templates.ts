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

/** Etiqueta pequeña en mayúsculas, como en las láminas de redes. */
function etiqueta(texto: string): string {
  return `<p style="margin:0 0 6px;font-family:'Courier New',monospace;font-size:12px;letter-spacing:2px;color:${GOLD}">${esc(texto)}</p>`
}

/** Lista numerada 01, 02, 03 con el número en ámbar. `html` ya debe venir escapado. */
function pasos(items: string[]): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 4px">${items
    .map(
      (html, i) =>
        `<tr><td style="vertical-align:top;padding:7px 14px 7px 0;font-family:'Courier New',monospace;font-weight:bold;color:${GOLD}">${String(i + 1).padStart(2, '0')}</td><td style="padding:7px 0">${html}</td></tr>`
    )
    .join('')}</table>`
}

function avisoSeguridad(): string {
  return `<div style="padding:14px 16px;background:rgba(233,175,60,.08);border:1px solid rgba(233,175,60,.35);border-radius:6px;font-size:13px">
      <b style="color:${PAPER}">Cuida tu cuenta:</b> nunca te vamos a pedir tu contraseña, códigos 2FA, frase semilla ni que nos envíes dinero. Si alguien te lo pide en nombre de CriptoUNAM, es una estafa.
    </div>`
}

const SEGURIDAD_TXT = 'Nunca te pediremos tu contraseña, códigos 2FA, frase semilla ni dinero. Si alguien lo hace en nombre de CriptoUNAM, es una estafa.'

/** Encabezados con los monitos (marketing/redes/correo-encabezados.mjs). */
function cabecera(nombre: 'bienvenida' | 'semanal' | 'curso' | 'constancia' | 'hub' | 'goya', alt: string) {
  return { src: `${appUrl()}/images/correo/${nombre}.png`, alt }
}

/** Qué trae el newsletter: lo mismo en la confirmación y en la bienvenida. */
const QUE_TRAE = [
  'Lo más importante de la semana en el ecosistema cripto, explicado sin tecnicismos.',
  'Un dato o concepto para entender mejor lo que pasa en el mercado y en la tecnología.',
  'Eventos, talleres, cursos y hackathones de CriptoUNAM antes que nadie.',
]

/** Doble confirmación: nadie queda suscrito con el correo de otra persona. */
export function confirmarSuscripcion(opts: { confirmUrl: string }): Plantilla {
  const subject = 'Confirma tu suscripción al newsletter de CriptoUNAM'
  const cuerpo = `
    ${etiqueta('NEWSLETTER SEMANAL · CRIPTOUNAM')}
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px">Confirma tu suscripción</h2>
    <p>Recibimos una solicitud para enviar el newsletter de CriptoUNAM a este correo. Solo falta un clic para activarla.</p>
    <p style="text-align:center;margin:30px 0">${boton(opts.confirmUrl, 'Confirmar suscripción')}</p>
    <p style="color:${PAPER};font-weight:bold;margin-bottom:4px">Cada semana vas a recibir</p>
    ${pasos(QUE_TRAE.map(esc))}
    <p style="font-size:13px;color:#8fa3bf;margin-top:22px">El enlace caduca en 7 días. Si no pediste esto, ignora este correo: no quedarás suscrito y no te volveremos a escribir.</p>`
  return {
    subject,
    html: layout({ titulo: subject, cuerpo, previa: 'Un clic para empezar a recibir el newsletter semanal de CriptoUNAM' }),
    text: [
      'Confirma tu suscripción al newsletter de CriptoUNAM:',
      opts.confirmUrl,
      '',
      'Cada semana vas a recibir:',
      ...QUE_TRAE.map((t, i) => `${i + 1}. ${t}`),
      '',
      'El enlace caduca en 7 días. Si no pediste esto, ignora este correo.',
    ].join('\n'),
  }
}

/** Después de confirmar la suscripción. */
export function bienvenida(opts: { unsubscribeUrl: string }): Plantilla {
  const url = `${appUrl()}/newsletter`
  const subject = 'Ya estás suscrito al newsletter de CriptoUNAM'
  const cuerpo = `
    ${etiqueta('SUSCRIPCIÓN CONFIRMADA')}
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px">Bienvenido a la comunidad</h2>
    <p>Tu correo ya está en la lista. Desde el próximo envío vas a recibir, una vez por semana, lo que está pasando en el ecosistema cripto contado por la comunidad blockchain de la UNAM.</p>
    ${pasos(QUE_TRAE.map(esc))}
    <p>Mientras llega el primero, puedes leer las notas anteriores en el sitio.</p>
    <p style="text-align:center;margin:30px 0">${boton(url, 'Leer el newsletter')}</p>
    <p style="font-size:13px;color:#8fa3bf">Para que no se pierda en promociones o spam, agrega esta dirección a tus contactos.</p>`
  return {
    subject,
    html: layout({
      titulo: subject,
      cuerpo,
      pie: pieBaja(opts.unsubscribeUrl),
      previa: 'Desde el próximo envío recibirás lo más importante del ecosistema cripto cada semana',
      encabezado: cabecera('bienvenida', 'Bienvenido a CriptoUNAM'),
    }),
    text: [
      'Ya estás suscrito al newsletter de CriptoUNAM.',
      '',
      'Cada semana vas a recibir:',
      ...QUE_TRAE.map((t, i) => `${i + 1}. ${t}`),
      '',
      `Notas anteriores: ${url}`,
      '',
      `Darte de baja: ${opts.unsubscribeUrl}`,
    ].join('\n'),
  }
}

/**
 * Bienvenida al crear la cuenta en el sitio (primer inicio de sesión con Privy).
 * `suscribirUrl` solo se pasa si el correo aún no está en el newsletter: es el
 * mismo enlace firmado de la confirmación, así que basta un clic.
 */
export function bienvenidaCuenta(opts: { suscribirUrl?: string }): Plantilla {
  const base = appUrl()
  const subject = 'Tu cuenta de CriptoUNAM está lista'
  const enlace = (ruta: string, texto: string) => `<a href="${esc(base + ruta)}" style="color:${GOLD};font-weight:bold">${esc(texto)}</a>`
  const cuerpo = `
    ${etiqueta('CUENTA CREADA')}
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px">Bienvenido a CriptoUNAM</h2>
    <p>Ya tienes cuenta en la comunidad blockchain de la UNAM. Con ella guardas tu avance, tus constancias y tus proyectos en un solo perfil.</p>
    <p style="color:${PAPER};font-weight:bold;margin:22px 0 4px">Por dónde empezar</p>
    ${pasos([
      `${enlace('/perfil#hub', 'Únete al Hub')}: di de qué escuela eres y encuentra con quién construir.`,
      `${enlace('/cursos', 'Toma un curso')}: desde cero, a tu ritmo y con constancia al terminar.`,
      `${enlace('/eventos', 'Ven a un evento')}: talleres, charlas y hackathones en CU y en otras universidades.`,
    ])}
    ${
      opts.suscribirUrl
        ? `<div style="margin:26px 0;padding:20px 22px;background:${FONDO};border:1px solid #284674;border-left:4px solid ${GOLD};border-radius:6px">
      ${etiqueta('NEWSLETTER SEMANAL')}
      <p style="margin:0 0 16px">Lo más importante del ecosistema cripto cada semana, explicado sin tecnicismos. Es opcional y te puedes dar de baja cuando quieras.</p>
      ${boton(opts.suscribirUrl, 'Quiero recibirlo')}
    </div>`
        : `<p style="text-align:center;margin:30px 0">${boton(base + '/perfil', 'Ir a mi perfil')}</p>`
    }
    ${avisoSeguridad()}
    <p style="font-size:12px;color:#6f819b;margin-top:18px">Recibes este correo porque se creó una cuenta en criptounam.xyz con esta dirección. Si no fuiste tú, ignóralo.</p>`
  return {
    subject,
    html: layout({
      titulo: subject,
      cuerpo,
      previa: 'El Hub, los cursos y los eventos, en un solo perfil',
      encabezado: cabecera('bienvenida', 'Bienvenido a CriptoUNAM'),
    }),
    text: [
      'Tu cuenta de CriptoUNAM está lista.',
      '',
      'Por dónde empezar:',
      `1. Únete al Hub: ${base}/perfil#hub`,
      `2. Toma un curso: ${base}/cursos`,
      `3. Ven a un evento: ${base}/eventos`,
      ...(opts.suscribirUrl ? ['', `Newsletter semanal (opcional): ${opts.suscribirUrl}`] : []),
      '',
      SEGURIDAD_TXT,
      'Si no creaste esta cuenta, ignora este correo.',
    ].join('\n'),
  }
}

/* ------------------------------------------------------------------ */
/* Avisos de la cuenta: Hub, hackathon, cursos y constancia            */
/* ------------------------------------------------------------------ */

const titular = (t: string) => `<h2 style="color:${PAPER};margin:0 0 16px;font-size:26px;line-height:1.25">${esc(t)}</h2>`
const accion = (href: string, texto: string) => `<p style="text-align:center;margin:30px 0">${boton(href, texto)}</p>`
const porQue = (t: string) => `<p style="font-size:12px;color:#6f819b;margin:22px 0 0">${esc(t)}</p>`
const primerNombre = (n: string) => n.trim().split(/\s+/)[0] ?? ''

/** Al llenar la ficha del Hub por primera vez. */
export function bienvenidaHub(o: { nombre: string; universidad: string; escuelas: string[] }): Plantilla {
  const base = appUrl()
  const subject = 'Ya eres parte del Hub de CriptoUNAM'
  const que = [
    ['Propón una idea', 'un taller, un proyecto o un evento que haga falta en tu escuela.', '/hub#ideas'],
    ['Vota las de los demás', 'los votos ayudan a decidir qué hacemos primero.', '/hub#ideas'],
    ['Empieza un curso', 'cada lección suma puntos rumbo a Builder.', '/cursos'],
  ]
  const cuerpo = `
    ${etiqueta('HUB UNIVERSITARIO DE TECNOLOGÍA')}
    ${titular(`${primerNombre(o.nombre)}, ya estás dentro`)}
    <p>Te sumaste al capítulo de <b style="color:${PAPER}">${esc(o.universidad)}</b>. Tus escuelas: ${o.escuelas.map((e) => `<b style="color:${GOLD}">${esc(e)}</b>`).join(', ')}.</p>
    <p style="color:${PAPER};font-weight:bold;margin:22px 0 4px">Qué puedes hacer desde hoy</p>
    ${pasos(que.map(([t, d, r]) => `<a href="${esc(base + r)}" style="color:${GOLD};font-weight:bold">${esc(t)}</a>: ${esc(d)}`))}
    ${accion(`${base}/perfil#hub`, 'Ver mi lugar en el Hub')}
    ${porQue('Recibes este correo porque te uniste al Hub con tu cuenta de criptounam.xyz. Desde tu perfil puedes cambiar tu ficha o salir cuando quieras.')}`
  return {
    subject,
    html: layout({ titulo: subject, cuerpo, previa: 'Propón, vota y construye con gente de tu universidad', encabezado: cabecera('hub', 'Hub de CriptoUNAM') }),
    text: [
      `${primerNombre(o.nombre)}, ya estás dentro del Hub de CriptoUNAM.`,
      `Capítulo: ${o.universidad}. Escuelas: ${o.escuelas.join(', ')}.`,
      '',
      ...que.map(([t, d, r], i) => `${i + 1}. ${t}: ${d} ${base}${r}`),
      '',
      `Tu lugar en el Hub: ${base}/perfil#hub`,
    ].join('\n'),
  }
}

/** Al inscribirse al hackathon activo. */
export function registroHackathon(o: { nombre: string; hackathon: string }): Plantilla {
  const base = appUrl()
  const subject = `Tu registro a ${o.hackathon} quedó listo`
  const que = [
    ['Arma equipo', 'crea el tuyo o únete a uno con su código.', '/hackathon/equipos'],
    ['Sube tu proyecto', 'puedes guardarlo como borrador y seguir después.', '/hackathon/dashboard'],
    ['Resuelve tus dudas', 'pregunta lo que necesites al equipo organizador.', '/hackathon/dudas'],
  ]
  const cuerpo = `
    ${etiqueta('REGISTRO CONFIRMADO')}
    ${titular(`${primerNombre(o.nombre)}, ya tienes lugar`)}
    <p>Quedaste registrado en <b style="color:${PAPER}">${esc(o.hackathon)}</b>. Lo que sigue:</p>
    ${pasos(que.map(([t, d, r]) => `<a href="${esc(base + r)}" style="color:${GOLD};font-weight:bold">${esc(t)}</a>: ${esc(d)}`))}
    ${accion(`${base}/hackathon/dashboard`, 'Ir a mi panel')}
    ${avisoSeguridad()}
    ${porQue('Recibes este correo porque te registraste con tu cuenta de criptounam.xyz.')}`
  return {
    subject,
    html: layout({ titulo: subject, cuerpo, previa: 'Arma equipo y empieza tu proyecto', encabezado: cabecera('goya', 'Goya Hack') }),
    text: [
      `${primerNombre(o.nombre)}, tu registro a ${o.hackathon} quedó listo.`,
      '',
      ...que.map(([t, d, r], i) => `${i + 1}. ${t}: ${d} ${base}${r}`),
      '',
      SEGURIDAD_TXT,
    ].join('\n'),
  }
}

/** Al inscribirse a un curso. */
export function inscripcionCurso(o: { nombre: string; cursoId: string; curso: string; lecciones: number; primera: string }): Plantilla {
  const url = `${appUrl()}/registro-curso/${o.cursoId}`
  const subject = `Ya estás en el curso: ${o.curso}`
  const que = [
    'Ve a tu ritmo: tu avance se guarda en tu cuenta.',
    'Cada lección suma 10 puntos y el curso completo, 50 más.',
    'Al terminar te llega tu constancia a este correo.',
  ]
  const cuerpo = `
    ${etiqueta('INSCRIPCIÓN CONFIRMADA')}
    ${titular(o.curso)}
    <p>${o.nombre ? `${esc(primerNombre(o.nombre))}, ya` : 'Ya'} tienes tu lugar. Son <b style="color:${PAPER}">${o.lecciones} lecciones</b> y la primera es <b style="color:${PAPER}">${esc(o.primera)}</b>.</p>
    ${pasos(que.map(esc))}
    ${accion(url, 'Empezar el curso')}
    ${porQue('Recibes este correo porque te inscribiste con tu cuenta de criptounam.xyz.')}`
  return {
    subject,
    html: layout({ titulo: subject, cuerpo, previa: `${o.lecciones} lecciones a tu ritmo, con constancia al terminar`, encabezado: cabecera('curso', 'Cursos de CriptoUNAM') }),
    text: [`Ya estás en el curso ${o.curso}. Son ${o.lecciones} lecciones y la primera es: ${o.primera}.`, '', ...que.map((q) => `- ${q}`), '', `Empezar: ${url}`].join('\n'),
  }
}

/** Al completar un curso: la constancia va adjunta en PDF. */
export function cursoCompletado(o: { nombre: string; curso: string; lecciones: number; folio: string; fecha: string; url: string }): Plantilla {
  const base = appUrl()
  const subject = `Tu constancia de ${o.curso}`
  const cuerpo = `
    ${etiqueta('CURSO COMPLETADO')}
    ${titular(`${primerNombre(o.nombre)}, lo lograste`)}
    <p>Completaste las ${o.lecciones} lecciones. Tu constancia va adjunta en PDF y también queda guardada en tu perfil.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;background:${FONDO};border:1px solid ${GOLD};border-radius:6px"><tr><td style="padding:24px 26px">
      <span style="display:inline-block;background:${GOLD};color:${NAVY};font-weight:bold;font-size:12px;letter-spacing:1px;padding:5px 12px">CONSTANCIA</span>
      <p style="margin:16px 0 4px;font-size:22px;line-height:1.25;font-weight:bold;color:${PAPER}">${esc(o.nombre)}</p>
      <p style="margin:0 0 16px;font-size:16px;color:${GOLD};font-weight:bold">${esc(o.curso)}</p>
      <p style="margin:0;font-size:13px">${esc(o.fecha)} · Folio ${esc(o.folio)}</p>
    </td></tr></table>
    ${accion(o.url, 'Ver mi constancia')}
    <p>El QR y ese enlace sirven para comprobar que es auténtica. Quien lo tenga puede ver tu nombre y el curso, así que compártelo solo con quien quieras.</p>
    <p>¿Qué sigue? <a href="${esc(base)}/cursos" style="color:${GOLD};font-weight:bold">Elige tu próximo curso</a> o <a href="${esc(base)}/hub#ideas" style="color:${GOLD};font-weight:bold">propón un proyecto en el Hub</a>.</p>
    ${porQue('CriptoUNAM es una comunidad estudiantil independiente. Esta constancia no es un documento oficial de la UNAM.')}`
  return {
    subject,
    html: layout({ titulo: subject, cuerpo, previa: 'Va adjunta en PDF y también está en tu perfil', encabezado: cabecera('constancia', 'Curso completado') }),
    text: [
      `${primerNombre(o.nombre)}, completaste ${o.curso}.`,
      `Tu constancia va adjunta en PDF. Folio ${o.folio}, ${o.fecha}.`,
      '',
      `Verla o compartirla: ${o.url}`,
      'Quien tenga ese enlace puede ver tu nombre y el curso.',
      '',
      'CriptoUNAM es una comunidad estudiantil independiente. Esta constancia no es un documento oficial de la UNAM.',
    ].join('\n'),
  }
}

/**
 * Edición del newsletter semanal. Todo es texto plano: se escapa al armar el
 * HTML, así que el contenido no puede meter enlaces ni etiquetas por su cuenta.
 */
export type EdicionSemanal = {
  /** Número de edición: 1, 2, 3… También sirve para no mandar la misma dos veces. */
  numero: number
  /** Fecha en palabras: "22 de diciembre de 2026". */
  fecha: string
  /** Tema principal: va en el asunto. */
  titulo: string
  /** Párrafo de apertura. */
  intro: string
  /** De 3 a 6 noticias. */
  noticias: { etiqueta: string; titulo: string; resumen: string; url: string; fuente: string }[]
  /** Opcional: una cifra destacada y qué significa. */
  dato?: { cifra: string; texto: string; fuente?: string }
  /** Opcional: concepto de la semana para quien va empezando. */
  concepto?: { termino: string; explicacion: string }
  /** Opcional: próximos eventos de CriptoUNAM. */
  agenda?: { fecha: string; titulo: string; url?: string }[]
  cierre?: string
}

export function newsletterSemanal(e: EdicionSemanal, opts: { unsubscribeUrl: string }): Plantilla {
  const subject = `${e.titulo} | CriptoUNAM Semanal #${e.numero}`
  const linea = `border-top:1px solid #284674;margin:26px 0`

  const noticias = e.noticias
    .map(
      (n) => `
    <div style="padding:18px 0;border-top:1px solid #284674">
      ${etiqueta(n.etiqueta.toUpperCase())}
      <p style="margin:0 0 8px;font-size:18px;font-weight:bold;line-height:1.35"><a href="${esc(n.url)}" style="color:${PAPER};text-decoration:none">${esc(n.titulo)}</a></p>
      <p style="margin:0 0 8px">${esc(n.resumen)}</p>
      <p style="margin:0;font-size:13px"><a href="${esc(n.url)}" style="color:${GOLD}">Leer en ${esc(n.fuente)}</a></p>
    </div>`
    )
    .join('')

  const dato = e.dato
    ? `<div style="margin:26px 0;padding:22px;background:${FONDO};border:1px solid #284674;border-left:4px solid ${GOLD};border-radius:6px">
      ${etiqueta('EL DATO DE LA SEMANA')}
      <p style="margin:4px 0 8px;font-size:30px;font-weight:bold;color:${GOLD};line-height:1.1">${esc(e.dato.cifra)}</p>
      <p style="margin:0">${esc(e.dato.texto)}</p>
      ${e.dato.fuente ? `<p style="margin:8px 0 0;font-size:12px;color:#6f819b">Fuente: ${esc(e.dato.fuente)}</p>` : ''}
    </div>`
    : ''

  const concepto = e.concepto
    ? `<div style="${linea}"></div>
    ${etiqueta('CONCEPTO DE LA SEMANA')}
    <p style="margin:0 0 6px;font-size:18px;font-weight:bold;color:${PAPER}">${esc(e.concepto.termino)}</p>
    <p style="margin:0">${esc(e.concepto.explicacion)}</p>`
    : ''

  const agenda = e.agenda?.length
    ? `<div style="${linea}"></div>
    ${etiqueta('AGENDA CRIPTOUNAM')}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${e.agenda
      .map(
        (a) =>
          `<tr><td style="padding:8px 14px 8px 0;vertical-align:top;white-space:nowrap;font-family:'Courier New',monospace;font-size:13px;color:${GOLD}">${esc(a.fecha)}</td><td style="padding:8px 0">${
            a.url ? `<a href="${esc(a.url)}" style="color:${PAPER}">${esc(a.titulo)}</a>` : esc(a.titulo)
          }</td></tr>`
      )
      .join('')}</table>`
    : ''

  const cuerpo = `
    ${etiqueta(`CRIPTOUNAM SEMANAL #${e.numero} · ${e.fecha.toUpperCase()}`)}
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px;line-height:1.25">${esc(e.titulo)}</h2>
    <p style="margin:0 0 22px">${esc(e.intro)}</p>
    ${noticias}
    ${dato}
    ${concepto}
    ${agenda}
    <div style="${linea}"></div>
    <p>${esc(e.cierre ?? '¿Te sirvió? Reenvíalo a alguien que quiera entender lo que pasa en cripto. Y si tienes una nota o un proyecto que debamos contar, responde a este correo.')}</p>
    <p style="margin-top:22px">Nos leemos la próxima semana.<br><b style="color:${PAPER}">Equipo CriptoUNAM</b></p>
    <p style="font-size:12px;color:#6f819b;margin-top:22px">Contenido informativo y educativo. No es asesoría financiera: invertir en criptoactivos implica riesgo de pérdida.</p>`

  const text = [
    `CRIPTOUNAM SEMANAL #${e.numero} · ${e.fecha}`,
    '',
    e.titulo,
    '',
    e.intro,
    '',
    ...e.noticias.flatMap((n) => [`[${n.etiqueta}] ${n.titulo}`, n.resumen, `${n.fuente}: ${n.url}`, '']),
    ...(e.dato ? ['EL DATO DE LA SEMANA', `${e.dato.cifra}: ${e.dato.texto}`, ''] : []),
    ...(e.concepto ? ['CONCEPTO DE LA SEMANA', `${e.concepto.termino}: ${e.concepto.explicacion}`, ''] : []),
    ...(e.agenda?.length ? ['AGENDA CRIPTOUNAM', ...e.agenda.map((a) => `${a.fecha}  ${a.titulo}${a.url ? ` ${a.url}` : ''}`), ''] : []),
    'No es asesoría financiera: invertir en criptoactivos implica riesgo de pérdida.',
    '',
    `Darte de baja: ${opts.unsubscribeUrl}`,
  ].join('\n')

  return {
    subject,
    html: layout({
      titulo: subject,
      cuerpo,
      pie: pieBaja(opts.unsubscribeUrl),
      previa: e.noticias.map((n) => n.titulo).slice(0, 2).join(' · '),
      encabezado: cabecera('semanal', 'CriptoUNAM Semanal'),
    }),
    text,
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
  // Completo: el ganador tiene que reconocer su cuenta exacta para confirmarla.
  const uid = o.uid.trim()
  const usdt = `${o.monto} USDT`
  const rifa = `${appUrl()}/rifa`
  const esClaude = o.tipo === 'claude'

  const premio = esClaude ? 'Un mes de Claude Pro' : `${usdt} en Bitget`
  const subject = esClaude
    ? '¡Ganaste un mes de Claude en la rifa CriptoUNAM × Bitget!'
    : `¡Ganaste ${usdt} en la rifa CriptoUNAM × Bitget!`

  const intro = esClaude
    ? `Tu nombre salió en la rifa del ${esc(o.evento)} y te llevas <b style="color:${PAPER}">un mes de Claude Pro</b>, la IA con la que diseñamos las estrategias del taller.`
    : `Tu nombre salió en la rifa del ${esc(o.evento)} y te llevas <b style="color:${PAPER}">${usdt}</b> directo a tu cuenta de Bitget.`

  const como = esClaude
    ? `Para que no dependas de una tarjeta, te depositamos el valor de la membresía, <b style="color:${PAPER}">${usdt}</b>, en tu cuenta de Bitget. Con eso pagas tu suscripción Pro en <a href="https://claude.ai" style="color:${GOLD}">claude.ai</a>.`
    : `Te lo enviamos como transferencia interna de Bitget: sin comisiones y sin tener que hacer nada de tu lado.`

  const torneo = `<p>${esClaude ? '¿Quieres poner a prueba tu estrategia?' : '¿Quieres seguir practicando?'} Únete al equipo CriptoUNAM en el <a href="${esc(TORNEO_CORREO.competencia)}" style="color:${GOLD}">torneo de trading de Bitget</a> con el código de equipo <b style="color:${PAPER}">${TORNEO_CORREO.codigoEquipo}</b>.</p>
       <p style="font-size:12px;color:#6f819b">Operar criptoactivos implica riesgo de pérdida. Nada de esto es asesoría financiera.</p>`
  const extra = esClaude
    ? `<p><b style="color:${PAPER}">Un tip:</b> retoma el bot del taller y pídele a Claude que te ayude a hacer el backtest de tu estrategia antes de operarla con dinero real.</p>
       ${torneo}`
    : torneo

  const fila = (k: string, v: string) =>
    `<tr><td style="padding:6px 0;color:#8fa3bf;font-size:13px">${k}</td><td style="padding:6px 0;text-align:right;color:${PAPER};font-weight:bold">${v}</td></tr>`

  const cuerpo = `
    <p style="margin:0 0 6px;font-family:'Courier New',monospace;font-size:12px;letter-spacing:2px;color:${GOLD}">RIFA NAVIDEÑA · CRIPTOUNAM × BITGET</p>
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px">${esc(hola)} Ganaste</h2>
    <p>${intro}</p>

    <div style="margin:24px 0;padding:20px 22px;background:${FONDO};border:1px solid #284674;border-left:4px solid ${GOLD};border-radius:6px">
      <p style="margin:0;font-size:12px;letter-spacing:2px;color:#8fa3bf">TU PREMIO</p>
      <p style="margin:4px 0 14px;font-size:24px;font-weight:bold;color:${GOLD}">${premio}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #284674">
        ${fila('Monto', usdt)}
        ${fila('Se deposita a', `UID de Bitget <span style="font-family:'Courier New',monospace;letter-spacing:1px;color:${GOLD}">${esc(uid)}</span>`)}
        ${fila('Llega', 'Al confirmar tu UID, o en 24 h')}
      </table>
    </div>

    <p>${como}</p>
    <div style="margin:24px 0;padding:18px 20px;background:${FONDO};border:1px solid ${GOLD};border-radius:6px">
      <p style="margin:0 0 10px;font-size:12px;letter-spacing:2px;color:${GOLD}">REVISA TU UID · TIENES 24 HORAS</p>
      <p style="margin:0 0 10px">Revisa que <b style="color:${PAPER};font-family:'Courier New',monospace">${esc(uid)}</b> sea exactamente el UID de tu cuenta de Bitget (lo ves en tu perfil, arriba a la izquierda en la app).</p>
      <p style="margin:0 0 6px"><b style="color:${PAPER}">Si es correcto:</b> responde a este correo con un <i>"Sí, es correcto"</i> y te enviamos el premio de inmediato.</p>
      <p style="margin:0 0 6px"><b style="color:${PAPER}">Si es incorrecto:</b> responde con tu UID correcto en las próximas <b style="color:${PAPER}">24 horas</b>.</p>
      <p style="margin:0"><b style="color:${PAPER}">Si no respondes:</b> pasadas las 24 horas hacemos la transferencia directa a ese UID.</p>
    </div>
    <p>Lo vas a ver en el historial de tu cuenta de Bitget, en <i>Activos</i>.</p>
    ${extra}

    <p style="text-align:center;margin:30px 0">${boton(rifa, 'Ver a los ganadores')}</p>

    <div style="padding:14px 16px;background:rgba(233,175,60,.08);border:1px solid rgba(233,175,60,.35);border-radius:6px;font-size:13px">
      <b style="color:${PAPER}">Cuida tu cuenta:</b> nunca te vamos a pedir tu contraseña, códigos 2FA, frase semilla ni que nos envíes dinero para liberar el premio. Si alguien te lo pide en nombre de CriptoUNAM, es una estafa.
    </div>

    <p style="margin-top:26px">Gracias por venir a cerrar el año con nosotros. ¡Felices fiestas!<br><b style="color:${PAPER}">Equipo CriptoUNAM</b></p>`

  const text = [
    `${hola} Ganaste en la rifa navideña CriptoUNAM × Bitget.`,
    '',
    `Tu premio: ${premio}`,
    `Monto: ${usdt}`,
    `Se deposita a: UID de Bitget ${uid}`,
    'Llega: al confirmar tu UID, o en 24 horas',
    '',
    esClaude
      ? `Te depositamos el valor de un mes de Claude Pro (${usdt}) en tu cuenta de Bitget para que pagues tu suscripción en https://claude.ai.`
      : 'Te lo enviamos como transferencia interna de Bitget, sin comisiones.',
    '',
    'REVISA TU UID · TIENES 24 HORAS',
    `Revisa que ${uid} sea exactamente el UID de tu cuenta de Bitget.`,
    '- Si es correcto: responde a este correo con "Sí, es correcto" y te enviamos el premio de inmediato.',
    '- Si es incorrecto: responde con tu UID correcto en las próximas 24 horas.',
    '- Si no respondes: pasadas las 24 horas hacemos la transferencia directa a ese UID.',
    '',
    'Lo verás en el historial de tu cuenta de Bitget, en Activos.',
    '',
    `Ganadores: ${rifa}`,
    '',
    'Nunca te pediremos tu contraseña, códigos 2FA, frase semilla ni dinero para liberar el premio.',
    '',
    `Únete al equipo CriptoUNAM en el torneo de trading de Bitget (código ${TORNEO_CORREO.codigoEquipo}): ${TORNEO_CORREO.competencia}`,
    'Operar criptoactivos implica riesgo de pérdida. No es asesoría financiera.',
    '',
    'Equipo CriptoUNAM',
  ].join('\n')

  return {
    subject,
    html: layout({
      titulo: subject,
      cuerpo,
      previa: `${premio} · confirma tu UID de Bitget ${uid} (tienes 24 h)`,
      // Generados con marketing/redes/correo-encabezados.mjs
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
      <b style="color:${PAPER}">Cuida tu cuenta:</b> nunca te vamos a pedir tu contraseña, códigos 2FA, llaves API ni que nos envíes dinero. Si alguien te lo pide en nombre de CriptoUNAM, es una estafa.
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

/**
 * Gracias por venir al taller y a la posada (15 dic 2026) + la activación
 * navideña con Bitget (17–21 dic). Va a quienes se inscribieron en la rifa del
 * taller: son justo las cuentas que Bitget quiere activar.
 */
export const ACTIVACION_CORREO = {
  cuenta: 'https://partner.bitget.com/bg/7FFP58',
  registro: 'https://criptounam.xyz/activacion',
  torneo: TORNEO_CORREO.competencia,
  cierre: 'jueves 31 de diciembre a las 23:59 (hora del centro de México)',
}

export function agradecimientoTaller(o: { nombre?: string | null }): Plantilla {
  const hola = o.nombre ? `Hola, ${o.nombre}:` : 'Hola:'
  const a = ACTIVACION_CORREO
  const subject = 'Gracias por cerrar el año con CriptoUNAM (y un regalo de Bitget)'
  const cuerpo = `
    ${etiqueta('TALLER Y POSADA · 15 DE DICIEMBRE')}
    <h2 style="color:${PAPER};margin:0 0 16px;font-size:26px">Gracias por venir</h2>
    <p>${esc(hola)}</p>
    <p>Gracias por acompañarnos en el taller de trading algorítmico con Bitget y en la posada de nuestro cuarto aniversario en Comunal Insurgentes. Armamos bots con la API de Bitget, diseñamos estrategias con Claude y cerramos el año con la comunidad que hace posible CriptoUNAM.</p>
    <p>Cuatro años después seguimos aquí por ustedes. Gracias.</p>

    <div style="margin:28px 0 8px;padding:22px;background:${FONDO};border:1px solid #284674;border-left:4px solid ${GOLD};border-radius:6px">
      ${etiqueta('ACTIVACIÓN NAVIDEÑA · HASTA EL 31 DE DICIEMBRE')}
      <p style="margin:4px 0 6px;font-size:22px;font-weight:bold;color:${PAPER};line-height:1.3">Bitget y CriptoUNAM se adelantan a Santa</p>
      <p style="margin:0 0 16px">Sorteamos <b style="color:${GOLD}">3 kits de merch de Bitget</b> entre quienes hagan su primer trade de al menos 20 USD. Si abriste tu cuenta en el taller y aún no has operado, esta es tu oportunidad.</p>
      <a href="${esc(a.registro)}"><img src="${appUrl()}/images/correo/activacion-navidad.jpg" width="496" alt="Bitget × CriptoUNAM: participa por uno de los 3 kits de merch. Haz un trade de al menos USD 20." style="display:block;width:100%;height:auto;border:0;border-radius:6px"></a>
      <p style="color:${PAPER};font-weight:bold;margin:20px 0 4px">Cómo participar</p>
      ${pasos([
        `Abre tu cuenta con el <a href="${esc(a.cuenta)}" style="color:${GOLD}">link de CriptoUNAM</a>. Si la abriste en el taller, ya la tienes.`,
        'Haz tu primer trade de al menos <b style="color:#ecf7ff">20 USD</b>.',
        `Registra tu UID en <a href="${esc(a.registro)}" style="color:${GOLD}">criptounam.xyz/activacion</a> para entrar al sorteo.`,
      ])}
      <p style="margin:12px 0 0;font-size:13px;color:#8fa3bf">Cierra el ${esc(a.cierre)}. Sorteamos en enero y avisamos a los ganadores por correo.</p>
      <p style="text-align:center;margin:22px 0 4px">${boton(a.registro, 'Participar')}</p>
    </div>

    <p style="margin-top:26px">¿Quieres seguir practicando lo del taller? Únete al equipo CriptoUNAM en el <a href="${esc(a.torneo)}" style="color:${GOLD}">torneo de trading de Bitget</a> con el código <b style="color:${PAPER}">${TORNEO_CORREO.codigoEquipo}</b>.</p>
    <p style="margin-top:22px">Nos vemos en 2027.<br><b style="color:${PAPER}">Equipo CriptoUNAM</b></p>
    ${avisoSeguridad()}
    <p style="font-size:12px;color:#6f819b;margin-top:18px">Solo mayores de 18 años. Validamos con Bitget que la cuenta esté bajo el link de CriptoUNAM y que el primer trade sea de al menos 20 USD. Operar criptoactivos implica riesgo de pérdida; nada de esto es asesoría financiera. El link de Bitget es un link de afiliado de CriptoUNAM.</p>
    <p style="font-size:12px;color:#6f819b">Recibes este correo porque te inscribiste en la rifa del taller CriptoUNAM × Bitget.</p>`

  const text = [
    hola,
    '',
    'Gracias por acompañarnos en el taller de trading algorítmico con Bitget y en la posada de nuestro cuarto aniversario en Comunal Insurgentes.',
    '',
    'ACTIVACIÓN NAVIDEÑA (hasta el 31 de diciembre)',
    'Sorteamos 3 kits de merch de Bitget entre quienes hagan su primer trade de al menos 20 USD.',
    `1. Abre tu cuenta con el link de CriptoUNAM (si la abriste en el taller, ya la tienes): ${a.cuenta}`,
    '2. Haz tu primer trade de al menos 20 USD.',
    `3. Registra tu UID: ${a.registro}`,
    `Cierra el ${a.cierre}.`,
    '',
    `Torneo de trading de Bitget, equipo CriptoUNAM (código ${TORNEO_CORREO.codigoEquipo}): ${a.torneo}`,
    '',
    'Nos vemos en 2027.',
    'Equipo CriptoUNAM',
    '',
    SEGURIDAD_TXT,
    'Solo mayores de 18. Operar criptoactivos implica riesgo de pérdida; no es asesoría financiera. El link de Bitget es de afiliado.',
  ].join('\n')

  return {
    subject,
    html: layout({
      titulo: subject,
      cuerpo,
      previa: 'Gracias por el taller y la posada. Además: 3 kits de merch de Bitget hasta el jueves 31',
      encabezado: { src: `${appUrl()}/images/correo/premio-bitget.png`, alt: 'CriptoUNAM × Bitget' },
    }),
    text,
  }
}
