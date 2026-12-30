import React, { useId, useState } from 'react'
import { Check } from 'lucide-react'
import { CARRERAS, ESCUELAS, PLANTELES_UNAM, SEMESTRES, UNIVERSIDADES, type EscuelaId } from '../../data/hub'
import { hubApi, mensajeDe, type FichaHub } from '../../services/hub.service'
import { BOTON, BOTON_LINEA, CAMPO, CORTE, ETIQUETA } from './piezas'

type Props = {
  inicial?: FichaHub | null
  /** Nombre que ya conocemos de sus cursos, para no pedirlo dos veces. */
  nombreSugerido?: string
  onListo: (ficha: FichaHub) => void
  onCancelar?: () => void
}

/** Ficha del Hub: de qué escuela eres, qué estudias y qué quieres construir. */
const FichaForm: React.FC<Props> = ({ inicial, nombreSugerido = '', onListo, onCancelar }) => {
  const id = useId()
  const [f, setF] = useState<FichaHub>(
    inicial ?? { nombre: nombreSugerido, universidad: '', otra: '', plantel: '', carrera: '', semestre: '', escuelas: [], meta: '' }
  )
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState('')

  const pon = (campo: keyof FichaHub) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF((v) => ({ ...v, [campo]: e.target.value }))
  const alternar = (e: EscuelaId) =>
    setF((v) => ({ ...v, escuelas: v.escuelas.includes(e) ? v.escuelas.filter((x) => x !== e) : [...v.escuelas, e] }))

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.escuelas.length) return setError('Elige al menos una escuela del Hub.')
    setError('')
    setEnviando(true)
    try {
      const { miembro } = await hubApi.guardar(f)
      onListo(miembro)
    } catch (err) {
      setError(mensajeDe(err))
      setEnviando(false)
    }
  }

  return (
    <form onSubmit={enviar} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor={`${id}n`} className={ETIQUETA}>¿Cómo te llamas?</label>
        <input id={`${id}n`} required minLength={2} maxLength={60} autoComplete="name" className={CAMPO} value={f.nombre} onChange={pon('nombre')} />
      </div>
      <div>
        <label htmlFor={`${id}u`} className={ETIQUETA}>Universidad</label>
        <select id={`${id}u`} required className={CAMPO} value={f.universidad} onChange={pon('universidad')}>
          <option value="" disabled>Elige la tuya</option>
          {UNIVERSIDADES.map((u) => (
            <option key={u.id} value={u.id}>{u.id === 'otra' ? u.nombre : `${u.corto} · ${u.nombre}`}</option>
          ))}
        </select>
      </div>
      {f.universidad === 'otra' && (
        <div className="sm:col-span-2">
          <label htmlFor={`${id}o`} className={ETIQUETA}>¿Cuál universidad?</label>
          <input id={`${id}o`} required minLength={2} maxLength={80} className={CAMPO} value={f.otra ?? ''} onChange={pon('otra')} />
        </div>
      )}
      <div>
        <label htmlFor={`${id}p`} className={ETIQUETA}>Facultad, escuela o plantel</label>
        <input id={`${id}p`} required minLength={2} maxLength={80} list={f.universidad === 'unam' ? `${id}pl` : undefined} className={CAMPO} value={f.plantel} onChange={pon('plantel')} />
        <datalist id={`${id}pl`}>{PLANTELES_UNAM.map((p) => <option key={p} value={p} />)}</datalist>
      </div>
      <div>
        <label htmlFor={`${id}c`} className={ETIQUETA}>Carrera</label>
        <input id={`${id}c`} required minLength={2} maxLength={80} list={`${id}cl`} className={CAMPO} value={f.carrera} onChange={pon('carrera')} />
        <datalist id={`${id}cl`}>{CARRERAS.map((c) => <option key={c} value={c} />)}</datalist>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor={`${id}s`} className={ETIQUETA}>Semestre</label>
        <select id={`${id}s`} required className={CAMPO} value={f.semestre} onChange={pon('semestre')}>
          <option value="" disabled>Elige</option>
          {SEMESTRES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </div>

      <fieldset className="m-0 min-w-0 border-0 p-0 sm:col-span-2">
        <legend className={ETIQUETA}>¿A qué escuela del Hub quieres entrar? Puedes elegir varias.</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {ESCUELAS.map((e) => {
            const activa = f.escuelas.includes(e.id)
            return (
              <label
                key={e.id}
                className={`relative flex cursor-pointer flex-col overflow-hidden border transition-colors duration-200 focus-within:outline focus-within:outline-2 focus-within:outline-goya-amber ${
                  activa ? 'border-goya-amber bg-goya-amber/10' : 'border-goya-amber/20 hover:border-goya-amber/60'
                }`}
              >
                <input type="checkbox" className="sr-only" checked={activa} onChange={() => alternar(e.id)} />
                <img src={e.imagen} alt="" width={960} height={540} className={`block h-auto w-full transition-opacity duration-200 ${activa ? '' : 'opacity-60'}`} />
                <span className="p-4">
                  <span className="block font-display text-base uppercase text-goya-paper">{e.nombre}</span>
                  <span className="mt-1 block text-[13px] leading-snug text-slate-300">{e.lema}</span>
                </span>
                {activa && (
                  <span className="absolute right-0 top-0 grid h-8 w-8 place-items-center bg-goya-amber text-goya-void">
                    <Check size={16} strokeWidth={3} aria-hidden="true" />
                  </span>
                )}
              </label>
            )
          })}
        </div>
      </fieldset>

      <div className="sm:col-span-2">
        <label htmlFor={`${id}m`} className={ETIQUETA}>
          ¿Qué te gustaría construir? <span className="font-normal text-slate-400">Opcional</span>
        </label>
        <textarea id={`${id}m`} rows={3} maxLength={240} className={`${CAMPO} resize-y`} placeholder="Una app, un taller, un club en tu facultad…" value={f.meta ?? ''} onChange={pon('meta')} />
      </div>

      {error && <p role="alert" className="m-0 text-sm text-[#ff9c8a] sm:col-span-2">{error}</p>}

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={enviando} className={BOTON} style={CORTE}>
          {enviando ? 'Guardando…' : inicial ? 'Guardar cambios' : 'Unirme al Hub'}
        </button>
        {onCancelar && (
          <button type="button" onClick={onCancelar} className={BOTON_LINEA} style={CORTE}>Cancelar</button>
        )}
      </div>
      <p className="m-0 text-[13px] leading-relaxed text-slate-400 sm:col-span-2">
        Tu ficha solo la ve el equipo de CriptoUNAM, para armar capítulos y squads. En la página pública solo aparece
        cuántas personas hay por universidad. La puedes cambiar o borrar cuando quieras.
      </p>
    </form>
  )
}

export default FichaForm
