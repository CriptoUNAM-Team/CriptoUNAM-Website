/** Un artículo del newsletter, partido en piezas que la página puede dibujar. */
export type Bloque =
  | { tipo: 'parrafo' | 'cita' | 'subtitulo' | 'aviso' | 'nota'; texto: string; etiqueta?: string }
  | { tipo: 'numeros'; items: { n: string; texto: string }[] }
  | { tipo: 'lista'; items: string[] }
  | { tipo: 'fuentes'; ligas: { nombre: string; url: string }[] }
  | { tipo: 'codigo'; codigo: string; lenguaje: string }

export type Seccion = { titulo: string; bloques: Bloque[] }
export type Articulo = { bajada: string; secciones: Seccion[]; minutos: number }

const LIGA = /\[([^\]]+)\]\(([^)\s]+)\)/g

/**
 * Lee el markdown de `newsletterData`. El primer `# ` (o, si no hay, el primer
 * párrafo) es la bajada de la portada; cada `## ` abre una sección. Los
 * elementos de una lista van juntos aunque los separe una línea en blanco.
 */
export function leerArticulo(texto: string): Articulo {
  let bajada = ''
  const secciones: Seccion[] = [{ titulo: '', bloques: [] }]
  let codigo: { lenguaje: string; lineas: string[] } | null = null
  const actual = () => secciones[secciones.length - 1].bloques

  for (const linea of texto.split('\n')) {
    const l = linea.trim()
    if (l.startsWith('```')) {
      if (codigo) {
        actual().push({ tipo: 'codigo', codigo: codigo.lineas.join('\n').trim(), lenguaje: codigo.lenguaje })
        codigo = null
      } else codigo = { lenguaje: l.slice(3).trim() || 'text', lineas: [] }
      continue
    }
    if (codigo) {
      codigo.lineas.push(linea)
      continue
    }
    if (!l) continue

    const titulo = l.match(/^(#{1,2})\s+(.+)/)
    if (titulo) {
      if (titulo[1] === '#' && !bajada && secciones.length === 1 && !actual().length) bajada = titulo[2]
      else secciones.push({ titulo: titulo[2], bloques: [] })
      continue
    }
    const ultimo = actual()[actual().length - 1]
    const numero = l.match(/^(\d+)\.\s+(.+)/)
    const punto = l.match(/^[-*]\s+(.+)/)
    const aviso = l.match(/^\*\*([^*]+):\*\*\s+(.+)/)
    if (l.startsWith('### ')) actual().push({ tipo: 'subtitulo', texto: l.slice(4) })
    else if (l.startsWith('> ')) actual().push({ tipo: 'cita', texto: l.slice(2) })
    else if (numero) {
      const item = { n: numero[1], texto: numero[2] }
      if (ultimo?.tipo === 'numeros') ultimo.items.push(item)
      else actual().push({ tipo: 'numeros', items: [item] })
    } else if (punto) {
      if (ultimo?.tipo === 'lista') ultimo.items.push(punto[1])
      else actual().push({ tipo: 'lista', items: [punto[1]] })
    } else if (/^\*Fuentes?:\*/.test(l)) actual().push({ tipo: 'fuentes', ligas: [...l.matchAll(LIGA)].map(([, nombre, url]) => ({ nombre, url })) })
    else if (aviso) actual().push({ tipo: 'aviso', etiqueta: aviso[1], texto: aviso[2][0].toUpperCase() + aviso[2].slice(1) })
    else if (l.startsWith('Contenido educativo')) actual().push({ tipo: 'nota', texto: l })
    else if (!bajada && secciones.length === 1 && !actual().length) bajada = l
    else actual().push({ tipo: 'parrafo', texto: l })
  }

  const palabras = texto.replace(LIGA, '$1').split(/\s+/).length
  return { bajada, secciones: secciones.filter((s) => s.titulo || s.bloques.length), minutos: Math.ceil(palabras / 220) }
}
