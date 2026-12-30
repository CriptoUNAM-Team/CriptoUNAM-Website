import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useScroll } from 'framer-motion'
import { ArrowLeft, Check, Heart, Share2 } from 'lucide-react'
import { newsletterData, portadaChica, type NewsletterEntryItem } from '../data/newsletterData'
import SEOHead from '../components/SEOHead'
import { useWallet } from '../context/WalletContext'
import { supabase } from '../config/supabase'
import { apiFetch } from '../services/apiClient'
import BlogContent, { Credito } from '../components/BlogContent'
import IndiceCubos from '../components/IndiceCubos'
import Avisame from '../components/Avisame'
import FotoPixel from '../components/goya/FotoPixel'
import { Pixel } from '../components/hub/Pixel'
import { Placa } from '../components/hub/Recorrido'
import { BOTON, BOTON_LINEA, CORTE } from '../components/hub/piezas'
import { BITCOIN, CAMPUS, CODIGO, COHETE, COPA, ESCUDO, LIBRO, PERIODICO, PLANETA, type Forma } from '../components/hub/formas'
import { leerArticulo } from '../utils/articulo'
import { parseDateToTimestamp } from '../utils/fechas'

/** La figura de cada sección sale de su título; gana la primera que coincida. */
const TEMAS: [RegExp, Forma][] = [
  [/hackathon|ganador|premio/i, COPA],
  [/instalar|segur|fraude|robo|riesgo|regula|ley/i, ESCUDO],
  [/bitcoin|defi|finanzas|dinero|stablecoin|econom/i, BITCOIN],
  [/noticias|mundo|global|méxico|latino/i, PLANETA],
  [/solidity|código|contrat|frontend|dapp|herramient|desarroll|técnic/i, CODIGO],
  [/artículo|fuente|lectura|referencia|recurso|aprend|guía|fundament|qué es/i, LIBRO],
  [/unam|universi|comunidad|estudiant/i, CAMPUS],
  [/futuro|próxim|tendencia|2026|2027|ruta/i, COHETE],
]
const RESTO = [PLANETA, LIBRO, CODIGO, COHETE]
const figuraDe = (titulo: string, i: number) => TEMAS.find(([r]) => r.test(titulo))?.[1] ?? RESTO[i % RESTO.length]

const fechaLarga = (fecha: string) => {
  const m = fecha.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' }) : fecha
}

/** Me gusta: el conteo es público; para sumar el tuyo hay que entrar. */
const MeGusta = ({ id }: { id: string }) => {
  const { walletAddress, isConnected, connectWallet } = useWallet()
  const [mio, setMio] = useState(false)
  const [total, setTotal] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!supabase) return
    let vigente = true
    supabase
      .from('likes')
      .select('*', { count: 'exact', head: true })
      .eq('newsletter_id', id)
      .then(({ count }) => vigente && setTotal(count ?? 0))
    return () => {
      vigente = false
    }
  }, [id])

  useEffect(() => {
    setMio(false)
    if (!walletAddress || !supabase) return
    let vigente = true
    supabase
      .from('likes')
      .select('*')
      .eq('user_id', walletAddress)
      .eq('newsletter_id', id)
      .maybeSingle()
      .then(({ data }) => vigente && setMio(!!data))
    return () => {
      vigente = false
    }
  }, [walletAddress, id])

  const cambiar = async () => {
    setError('')
    if (!walletAddress || !isConnected) {
      await connectWallet()
      return
    }
    setEnviando(true)
    try {
      // El like se escribe por la API: la tabla ya no acepta escrituras con la
      // anon key, con la que cualquiera podía dar y quitar likes a nombre de
      // otra wallet. El conteo sigue siendo de lectura pública.
      const { liked, count } = await apiFetch<{ liked: boolean; count: number }>('/likes', {
        method: mio ? 'DELETE' : 'POST',
        body: { newsletter_id: id, wallet: walletAddress },
      })
      setMio(liked)
      setTotal(count)
    } catch {
      setError('No pudimos guardar tu me gusta. Inténtalo otra vez.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <button type="button" onClick={cambiar} disabled={enviando} aria-pressed={mio} className={mio ? BOTON : BOTON_LINEA} style={CORTE}>
        <Heart size={16} fill={mio ? 'currentColor' : 'none'} /> {mio ? 'Te gusta' : 'Me gusta'}{total > 0 && ` · ${total}`}
      </button>
      {error && <p role="alert" className="order-last m-0 w-full text-sm !text-[#ff9c8a]">{error}</p>}
    </>
  )
}

const Compartir = ({ titulo, url }: { titulo: string; url: string }) => {
  const [copiado, setCopiado] = useState(false)
  const compartir = async () => {
    try {
      if (navigator.share) await navigator.share({ title: titulo, url })
      else {
        await navigator.clipboard.writeText(url)
        setCopiado(true)
        window.setTimeout(() => setCopiado(false), 2500)
      }
    } catch {
      /* Cerró el menú de compartir: no hay nada que avisar. */
    }
  }
  return (
    <button type="button" onClick={compartir} className={BOTON_LINEA} style={CORTE}>
      {copiado ? <Check size={16} /> : <Share2 size={16} />} {copiado ? 'Enlace copiado' : 'Compartir'}
    </button>
  )
}

const Edicion = ({ entry }: { entry: NewsletterEntryItem }) => {
  const { scrollYProgress } = useScroll()
  const articulo = useMemo(() => leerArticulo(entry.contenido), [entry])
  const secciones = useMemo(
    () => articulo.secciones.map((s, i) => ({ ...s, id: `s${i + 1}`, titulo: s.titulo, figura: s.titulo ? figuraDe(s.titulo, i) : PERIODICO })),
    [articulo]
  )
  const figuras = useMemo(() => secciones.map((s) => s.figura), [secciones])
  const indice = useMemo(() => secciones.map((s) => ({ id: s.id, titulo: s.titulo || 'Para empezar' })), [secciones])
  const otras = useMemo(
    () => newsletterData.filter((e) => e.id !== entry.id).sort((a, b) => parseDateToTimestamp(b.fecha) - parseDateToTimestamp(a.fecha)).slice(0, 3),
    [entry]
  )
  const url = `https://criptounam.xyz/newsletter/${entry.id}`

  return (
    <>
      <SEOHead title={`${entry.titulo} - CriptoUNAM Newsletter`} description={articulo.bajada.slice(0, 160)} image={entry.imagen} url={url} type="article" />
      <motion.div aria-hidden="true" style={{ scaleX: scrollYProgress }} className="fixed inset-x-0 top-0 z-[1100] h-1 origin-left bg-goya-amber" />

      <article className="mx-auto w-full max-w-[1320px] px-5 pb-16 sm:px-8 md:px-12">
        <header className="grid items-center gap-10 pb-16 pt-10 lg:min-h-[calc(100svh-90px)] lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pb-20">
          <div className="min-w-0">
            <Link to="/newsletter" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-300 no-underline hover:text-goya-amber">
              <ArrowLeft size={16} /> Newsletter
            </Link>
            <h1 className="m-0 mt-6 text-balance font-display text-[clamp(2.1rem,4.6vw,4.2rem)] font-bold uppercase leading-[0.98] tracking-[-0.02em] text-goya-paper [overflow-wrap:anywhere]">{entry.titulo}</h1>
            <Placa className="mt-6 text-lg sm:text-xl">{fechaLarga(entry.fecha)}</Placa>
            {articulo.bajada && <p className="m-0 mt-6 max-w-[34em] text-lg leading-relaxed !text-slate-200">{articulo.bajada}</p>}
            <p className="m-0 mt-4 text-[15px] !text-slate-400">Por {entry.autor} · {articulo.minutos} min de lectura{entry.tags?.length ? ` · ${entry.tags.join(', ')}` : ''}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <MeGusta id={entry.id} />
              <Compartir titulo={entry.titulo} url={url} />
            </div>
          </div>
          {entry.imagen && (
            <figure className="m-0 min-w-0">
              <div className="goya-cut relative aspect-[4/3] overflow-hidden bg-[#0a1424]" style={{ ['--cut' as string]: '32px' }}>
                <FotoPixel src={entry.imagen} alt={entry.imagenAlt || ''} />
              </div>
              {entry.imagenPie && <figcaption className="mt-3 text-[15px] leading-relaxed text-slate-300">{entry.imagenPie}</figcaption>}
              <Credito credito={entry.credito} className="mt-1" />
            </figure>
          )}
        </header>

        <div className="grid gap-14 border-t border-goya-amber/30 pt-14 lg:grid-cols-[300px_minmax(0,720px)] lg:justify-between xl:grid-cols-[360px_minmax(0,760px)]">
          <aside className="hidden lg:block">
            <IndiceCubos figuras={figuras} secciones={indice} />
          </aside>
          <div className="flex min-w-0 flex-col gap-20">
            {secciones.map((s) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                {s.titulo && (
                  <div className="mb-8 flex items-center gap-5">
                    <Pixel mapa={s.figura} className="h-14 shrink-0 lg:hidden" />
                    <h2 className="m-0 min-w-0 text-balance font-display text-[clamp(1.6rem,3.2vw,2.6rem)] font-bold uppercase leading-[1.04] text-goya-paper">{s.titulo}</h2>
                  </div>
                )}
                <BlogContent bloques={s.bloques} destacadas={entry.destacadas} />
              </section>
            ))}
          </div>
        </div>
      </article>

      <section className="mx-auto w-full max-w-[1320px] px-5 pb-24 sm:px-8 md:px-12">
        <div className="goya-cut grid gap-8 bg-[#0a1424] p-7 ring-1 ring-inset ring-goya-amber/40 sm:p-10 lg:grid-cols-2 lg:items-center" style={{ ['--cut' as string]: '28px' }}>
          <div className="flex items-center gap-6">
            <Pixel mapa={PERIODICO} className="h-20 shrink-0 sm:h-24" />
            <div>
              <h2 className="m-0 font-display text-2xl font-bold uppercase leading-tight text-goya-paper sm:text-3xl">Recíbelo en tu correo</h2>
              <p className="m-0 mt-2 text-base leading-relaxed !text-slate-300">Las noticias explicadas en corto. Te puedes dar de baja cuando quieras.</p>
            </div>
          </div>
          <Avisame fuente="newsletter" boton="Suscribirme" />
        </div>

        <h2 className="m-0 mb-6 mt-20 font-display text-2xl font-bold uppercase text-goya-paper sm:text-3xl">Sigue leyendo</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {otras.map((e) => (
            <Link key={e.id} to={`/newsletter/${e.id}`} className="group block no-underline">
              <div className="goya-cut relative aspect-[16/9] overflow-hidden bg-[#0a1424]" style={{ ['--cut' as string]: '18px' }}>
                <img src={portadaChica(e.imagen)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <p className="m-0 mt-4 text-sm !text-slate-400">{fechaLarga(e.fecha)}</p>
              <h3 className="m-0 mt-1 font-display text-lg font-semibold uppercase leading-snug text-goya-paper transition-colors group-hover:text-goya-amber">{e.titulo}</h3>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

const NewsletterEntry = () => {
  const { id } = useParams()
  const entry = newsletterData.find((e) => e.id === id)
  if (entry) return <Edicion key={entry.id} entry={entry} />
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-6 px-5 text-center">
      <Pixel mapa={PERIODICO} className="h-32" />
      <h1 className="m-0 font-display text-3xl font-bold uppercase text-goya-paper">No encontramos esta edición</h1>
      <Link to="/newsletter" className={BOTON} style={CORTE}>Ver todas las ediciones</Link>
    </div>
  )
}

export default NewsletterEntry
