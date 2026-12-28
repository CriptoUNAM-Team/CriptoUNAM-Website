import React from 'react'
import Reveal from './Reveal'

/** Ciudad Universitaria en pixel art: solo la imagen, sin fondo, sobre la página. */
const CampusCU: React.FC = () => (
  <section id="campus" className="goya-anchor mx-auto w-full max-w-[1500px] px-5 py-16 sm:px-8 md:px-12 md:py-24">
    <Reveal as="div" variante="scale" delay={100}>
      <img
        src="/images/campus/cu-campus.webp"
        alt="Ciudad Universitaria en pixel art: Biblioteca Central, Rectoría, Las Islas y las facultades"
        width={1600}
        height={832}
        loading="lazy"
        className="mx-auto block h-auto w-full max-w-[1280px]"
      />
    </Reveal>
  </section>
)

export default CampusCU
