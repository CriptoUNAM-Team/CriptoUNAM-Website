import React, { useId, useRef, useState } from 'react'
import { hackathonApi, type Participant } from '../../services/hackathon.service'
import { mensajeDe } from '../../services/hub.service'
import { BOTON, BOTON_LINEA, CAMPO, CORTE, ETIQUETA } from '../hub/piezas'
import AvatarPixel from './AvatarPixel'

type Props = {
  cuenta: string
  nombre: string
  /** Con participación en el hackathon también se editan foto, bio, habilidades y redes. */
  participante: Participant | null
  /** Guarda el nombre en todos lados donde aparece. */
  onNombre: (nombre: string) => Promise<void>
  onParticipante: (p: Participant) => void
  onCerrar: () => void
}

const REDES = [['github', 'GitHub'], ['x', 'X'], ['telegram', 'Telegram']] as const

/** Un solo formulario para los datos personales: el nombre vale para el Hub, los cursos y el hackathon. */
const EditarPerfil: React.FC<Props> = ({ cuenta, nombre: inicial, participante, onNombre, onParticipante, onCerrar }) => {
  const id = useId()
  const archivo = useRef<HTMLInputElement>(null)
  const [nombre, setNombre] = useState(inicial)
  const [foto, setFoto] = useState(participante?.avatar_url ?? '')
  const [bio, setBio] = useState(participante?.bio ?? '')
  const [habilidades, setHabilidades] = useState((participante?.skills ?? []).join(', '))
  const [redes, setRedes] = useState<Record<string, string>>(participante?.socials ?? {})
  const [estado, setEstado] = useState<'' | 'subiendo' | 'guardando'>('')
  const [error, setError] = useState('')

  const subir = async (f?: File) => {
    if (!f) return
    setError('')
    setEstado('subiendo')
    try {
      setFoto(await hackathonApi.uploadImage(f))
    } catch (e) {
      setError(mensajeDe(e))
    } finally {
      setEstado('')
      if (archivo.current) archivo.current.value = ''
    }
  }

  const guardar = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setEstado('guardando')
    try {
      const limpio = nombre.trim()
      if (participante) {
        const { participant } = await hackathonApi.updateProfile({
          full_name: limpio,
          avatar_url: foto || null,
          bio: bio.trim(),
          skills: habilidades.split(',').map((s) => s.trim()).filter(Boolean),
          socials: { ...participante.socials, ...redes },
        })
        onParticipante(participant)
      }
      if (limpio !== inicial) await onNombre(limpio)
      onCerrar()
    } catch (err) {
      setError(mensajeDe(err))
      setEstado('')
    }
  }

  return (
    <form onSubmit={guardar} className="grid gap-5 border-t border-goya-amber/20 p-6 sm:grid-cols-2 sm:p-9">
      {participante && (
        <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
          {foto ? <img src={foto} alt="Tu foto" className="h-20 w-20 object-cover" /> : <AvatarPixel semilla={cuenta} className="h-20 w-20" />}
          <input ref={archivo} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => subir(e.target.files?.[0])} />
          <button type="button" className={BOTON_LINEA} style={CORTE} disabled={!!estado} onClick={() => archivo.current?.click()}>
            {estado === 'subiendo' ? 'Subiendo…' : foto ? 'Cambiar foto' : 'Subir foto'}
          </button>
          {foto && (
            <button type="button" onClick={() => setFoto('')} className="cursor-pointer border-0 bg-transparent p-0 font-sans text-sm normal-case tracking-normal text-slate-300 underline underline-offset-4">
              Usar mi avatar de píxeles
            </button>
          )}
        </div>
      )}
      <div className={participante ? '' : 'sm:col-span-2'}>
        <label htmlFor={`${id}n`} className={ETIQUETA}>Nombre completo</label>
        <input id={`${id}n`} required minLength={2} maxLength={60} autoComplete="name" className={CAMPO} value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <p className="m-0 mt-2 text-[13px] !text-slate-400">Así aparece en tus constancias.</p>
      </div>
      {participante && (
        <>
          <div>
            <label htmlFor={`${id}h`} className={ETIQUETA}>Habilidades, separadas por coma</label>
            <input id={`${id}h`} maxLength={400} className={CAMPO} placeholder="Solidity, React, diseño" value={habilidades} onChange={(e) => setHabilidades(e.target.value)} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor={`${id}b`} className={ETIQUETA}>Sobre ti</label>
            <textarea id={`${id}b`} rows={3} maxLength={1000} className={`${CAMPO} resize-y`} value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <div className="grid gap-5 sm:col-span-2 sm:grid-cols-3">
            {REDES.map(([k, t]) => (
              <div key={k}>
                <label htmlFor={`${id}${k}`} className={ETIQUETA}>{t}</label>
                <input id={`${id}${k}`} maxLength={100} className={CAMPO} placeholder="usuario" value={redes[k] ?? ''} onChange={(e) => setRedes((r) => ({ ...r, [k]: e.target.value }))} />
              </div>
            ))}
          </div>
        </>
      )}
      {error && <p role="alert" className="m-0 text-sm !text-[#ff9c8a] sm:col-span-2">{error}</p>}
      <div className="flex flex-wrap gap-4 sm:col-span-2">
        <button type="submit" className={BOTON} style={CORTE} disabled={!!estado}>{estado === 'guardando' ? 'Guardando…' : 'Guardar'}</button>
        <button type="button" className={BOTON_LINEA} style={CORTE} onClick={onCerrar}>Cancelar</button>
      </div>
    </form>
  )
}

export default EditarPerfil
