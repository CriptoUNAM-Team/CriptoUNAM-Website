import React, { useId, useMemo } from 'react'
import { dibujar, FONDO, folio, HOJA, type DatosConstancia } from './dibujo'

const puntos = (p: number[]) => p.reduce((s, n, i) => s + (i % 2 ? ',' : ' ') + +n.toFixed(2), '')

/** Las mismas tipografías que lleva el PDF, para que las letras caigan igual. */
const FUENTES = `
@font-face{font-family:'Tektur Constancia';src:url('/fonts/Tektur-Medium.ttf');font-display:swap}
@font-face{font-family:'Outfit Constancia';src:url('/fonts/Outfit-Regular.ttf');font-display:swap}`

const Constancia: React.FC<{ datos: DatosConstancia; className?: string }> = ({ datos, className = '' }) => {
  const id = useId()
  const trazos = useMemo(() => dibujar(datos), [datos])
  return (
    <svg viewBox={`0 0 ${HOJA.w} ${HOJA.h}`} role="img" className={`block h-auto w-full ${className}`} aria-label={`Constancia de ${datos.nombre} por el curso ${datos.curso}, folio ${folio(datos.id)}`}>
      <style>{FUENTES}</style>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={FONDO[0]} />
        <stop offset="1" stopColor={FONDO[1]} />
      </linearGradient>
      <rect width={HOJA.w} height={HOJA.h} fill={`url(#${id})`} />
      {trazos.map((t, i) => {
        if (t.t === 'poly') return <polygon key={i} points={puntos(t.p)} fill={t.c} opacity={t.o} shapeRendering="geometricPrecision" />
        if (t.t === 'linea') {
          const P = t.cierra ? 'polygon' : 'polyline'
          return <P key={i} points={puntos(t.p)} fill="none" stroke={t.c} strokeWidth={t.g} opacity={t.o} />
        }
        if (t.t === 'logo') return <image key={i} href="/images/constancia-logo.png" x={t.x} y={t.y} width={t.w} height={t.h} />
        return (
          <text key={i} x={t.x} y={t.y} fontSize={t.s} fill={t.c} style={{ fontFamily: t.f === 'titulo' ? "'Tektur Constancia',sans-serif" : "'Outfit Constancia',sans-serif", fontKerning: 'none', fontVariantLigatures: 'none', letterSpacing: 0 }}>
            {t.v}
          </text>
        )
      })}
    </svg>
  )
}

export default Constancia
