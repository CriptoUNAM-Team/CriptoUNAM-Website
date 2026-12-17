import React, { useEffect, useState } from 'react'
import Seccion from '../goya/Seccion'
import PixelColor from './PixelColor'
import { BITMAP_PUMA, BITMAP_PUMA_GORRO, PALETAS_PUMA } from './bitmapsNavidad'
import { useAnimacionActiva } from '../../hooks/useAnimacionActiva'
import '../../styles/navidad.css'

/** 14 pumas: los dos últimos solo caben en pantallas anchas (6 columnas). */
const MANADA = Array.from({ length: 14 }, (_, i) => ({
  paleta: (i * 5 + Math.floor(i / 6) * 2) % PALETAS_PUMA.length,
  gorro: i % 3 !== 1,
  soloAncho: i >= 12,
}))

const Puma: React.FC<{ inicial: number; gorro: boolean; soloAncho: boolean; indice: number }> = ({
  inicial,
  gorro,
  soloAncho,
  indice,
}) => {
  const [paleta, setPaleta] = useState(inicial)
  return (
    <button
      type="button"
      onClick={() => setPaleta((p) => (p + 1) % PALETAS_PUMA.length)}
      aria-label={`Puma ${indice + 1}: cambiar de color`}
      className={`nv-puma group ${soloAncho ? 'hidden sm:flex' : 'flex'}`}
      style={{ ['--i' as string]: indice }}
    >
      <PixelColor
        bitmap={gorro ? BITMAP_PUMA_GORRO : BITMAP_PUMA}
        paleta={PALETAS_PUMA[paleta]}
        escalonado
        className="nv-puma-sprite h-auto w-[62%]"
      />
    </button>
  )
}

/**
 * La manada: pumas en cuadritos alrededor del emblema real.
 *
 * Los pumas se arman celda por celda la primera vez que la sección entra en
 * pantalla, y cada uno cambia de color al tocarlo. El emblema va al centro
 * con su anillo de luz girando. Con reduced-motion todo queda quieto.
 */
const PumasPixel: React.FC = () => {
  const { activa, ref } = useAnimacionActiva<HTMLDivElement>()
  const [armar, setArmar] = useState(false)

  useEffect(() => {
    if (activa) setArmar(true)
  }, [activa])

  return (
    <Seccion
      centrado
      id="manada"
      rotulo="La manada"
      titulo={
        <>
          Pumas en <span className="text-goya-amber">cuadritos</span>
        </>
      }
      intro="Cuatro años, cientos de pumas. Toca uno para cambiarle el color."
    >
      <div
        ref={ref}
        className={`grid grid-flow-dense grid-cols-4 gap-2 sm:grid-cols-6 sm:gap-3 ${armar ? 'nv-armar' : ''} ${
          activa ? '' : 'nv-quieto'
        }`}
      >
        {/* El logo, al centro */}
        <div className="nv-emblema col-span-2 col-start-2 row-span-2 row-start-2 sm:col-start-3 sm:row-start-1">
          <div aria-hidden="true" className="nv-emblema-anillo" />
          <div aria-hidden="true" className="nv-emblema-rejilla" />
          <img
            src="/images/emblema-criptounam.png"
            alt="Emblema de CriptoUNAM"
            width={292}
            height={292}
            loading="lazy"
            className="nv-emblema-img"
          />
          <span aria-hidden="true" className="nv-esquina nv-esquina--a" />
          <span aria-hidden="true" className="nv-esquina nv-esquina--b" />
          <span aria-hidden="true" className="nv-esquina nv-esquina--c" />
          <span aria-hidden="true" className="nv-esquina nv-esquina--d" />
        </div>

        {MANADA.map((p, i) => (
          <Puma key={i} indice={i} inicial={p.paleta} gorro={p.gorro} soloAncho={p.soloAncho} />
        ))}
      </div>
    </Seccion>
  )
}

export default PumasPixel
