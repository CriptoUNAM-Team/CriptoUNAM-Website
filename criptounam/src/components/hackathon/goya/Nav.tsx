import React from 'react'
import { Link } from 'react-router-dom'
import { HACKATHON_INFO } from '../../../data/hackathonInfo'
import PixelG from '../../goya/PixelG'

const ENLACES = [
  ...(HACKATHON_INFO.finalizado ? [{ href: '#ganadores', label: 'Ganadores' }, { href: '#memoria', label: 'Fotos' }] : []),
  { href: '#premios', label: 'Premios' },
  { href: '#tangem', label: 'Tangem' },
  { href: '#talleres', label: 'Talleres' },
  { href: '#timeline', label: 'Agenda' },
  { href: '#donde', label: 'Dónde' },
  { href: '#patrocinadores', label: 'Aliados' },
  { href: '#faq', label: 'FAQ' },
]

/** Índice de la edición 2026, pegado debajo de la barra del sitio. */
const Nav: React.FC = () => (
  <nav aria-label="Goya Hack 2026" className="sticky top-[70px] z-40 border-b border-goya-amber/20 bg-goya-void/90 backdrop-blur-md">
    <div className="mx-auto flex max-w-[1500px] items-center gap-6 px-5 sm:px-8 md:px-12">
      <Link to="/hackathon/2026" className="flex shrink-0 items-center gap-2.5 py-3 no-underline">
        <PixelG className="w-4 shrink-0 text-goya-amber" />
        <span className="whitespace-nowrap font-display text-base uppercase tracking-wide text-goya-paper">2026</span>
      </Link>
      <div className="flex min-w-0 flex-1 items-center gap-6 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:justify-center lg:gap-8">
        {ENLACES.map((e) => (
          <Link key={e.href} to={`/hackathon/2026${e.href}`} className="shrink-0 py-3 font-mono text-[11px] uppercase tracking-label text-slate-300 no-underline transition-colors duration-300 hover:text-goya-amber">
            {e.label}
          </Link>
        ))}
      </div>
      <Link to="/hackathon" className="hidden shrink-0 bg-goya-amber px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-label text-goya-void no-underline transition-colors duration-300 hover:bg-goya-paper sm:block">
        Ver 2027
      </Link>
    </div>
  </nav>
)

export default Nav
