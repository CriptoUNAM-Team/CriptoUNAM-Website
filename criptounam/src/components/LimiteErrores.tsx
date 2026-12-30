import React from 'react'

const CLAVE = 'criptounam_recarga'
let recargando = false

/**
 * Una pestaña abierta antes de publicar pide archivos que ya no existen: la
 * página siguiente fallaba al cargar y todo quedaba en blanco. Vite avisa con
 * `vite:preloadError`; recargamos una vez para traer la versión nueva. La marca
 * de tiempo evita un bucle si el problema es otro (p. ej. sin conexión).
 */
export function recargarSiCambioLaVersion() {
  window.addEventListener('vite:preloadError', (e) => {
    let ultima = 0
    try {
      ultima = Number(sessionStorage.getItem(CLAVE)) || 0
      if (Date.now() - ultima < 30_000) return
      sessionStorage.setItem(CLAVE, String(Date.now()))
    } catch {
      return // sin sessionStorage no hay freno contra el bucle: mejor el aviso
    }
    e.preventDefault()
    recargando = true
    window.location.reload()
  })
}

type Props = { children: React.ReactNode; /** Al cambiar (la ruta), se vuelve a intentar. */ clave: string }

/** Si una página truena, deja la barra y el pie, y ofrece recargar. */
export default class LimiteErrores extends React.Component<Props, { error: boolean }> {
  state = { error: false }

  static getDerivedStateFromError() {
    return { error: true }
  }

  componentDidUpdate(previo: Props) {
    if (this.state.error && previo.clave !== this.props.clave) this.setState({ error: false })
  }

  render() {
    if (!this.state.error) return this.props.children
    if (recargando) return null
    return (
      <section role="alert" className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-5 text-center">
        <h1 className="m-0 font-display text-3xl uppercase text-goya-paper">Esta página no cargó</h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-300">
          Puede que hayamos publicado una versión nueva o que se haya ido la conexión.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="goya-cut mt-7 cursor-pointer border-0 bg-goya-amber px-7 py-3.5 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void hover:bg-goya-paper"
          style={{ ['--cut' as string]: '9px' }}
        >
          Recargar
        </button>
      </section>
    )
  }
}
