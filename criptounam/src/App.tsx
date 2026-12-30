import { CONTRATOS_ACTIVOS } from './config/contratos'
import React, { useEffect, lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Backdrop from './components/goya/Backdrop'
import ScrollToTop from './components/ScrollToTop'
import RouteFallback from './components/RouteFallback'
import LimiteErrores from './components/LimiteErrores'
import { registerServiceWorker, preloadCriticalResources } from './utils/optimization'
import { runDiagnostics } from './utils/diagnostics'

/**
 * Cada página se carga bajo demanda. Antes todas se importaban de golpe y el
 * chunk inicial pesaba 955 KB gzip: entrar a la portada descargaba también el
 * perfil, el panel de admin, los juegos y las nueve páginas del hackathon.
 */
const Home = lazy(() => import('./pages/Home'))
const Cursos = lazy(() => import('./pages/Cursos'))
const Comunidad = lazy(() => import('./pages/Comunidad'))
const Perfil = lazy(() => import('./pages/Perfil'))
const Hub = lazy(() => import('./pages/Hub'))
const RegistroCurso = lazy(() => import('./pages/RegistroCurso'))
const Newsletter = lazy(() => import('./pages/Newsletter'))
const NewsletterEntry = lazy(() => import('./pages/NewsletterEntry'))
const Eventos = lazy(() => import('./pages/Eventos'))
const ProyectosDestacados = lazy(() => import('./pages/ProyectosDestacados'))
const YearInReview = lazy(() => import('./pages/YearInReview'))
const Recompensas = lazy(() => import('./pages/Recompensas'))
const AdminPuma = lazy(() => import('./pages/AdminPuma'))
const AdminSuscripciones = lazy(() => import('./pages/AdminSuscripciones'))
const AdminNewsletter = lazy(() => import('./pages/AdminNewsletter'))
const Juegos = lazy(() => import('./pages/Juegos'))
const HackathonLanding = lazy(() => import('./pages/hackathon/HackathonLanding'))
const HackathonPresentacion = lazy(() => import('./pages/hackathon/HackathonPresentacion'))
const HackathonGuia = lazy(() => import('./pages/hackathon/HackathonGuia'))
const HackathonTalleres = lazy(() => import('./pages/hackathon/HackathonTalleres'))
const HackathonDashboard = lazy(() => import('./pages/hackathon/HackathonDashboard'))
const HackathonTeams = lazy(() => import('./pages/hackathon/HackathonTeams'))
const HackathonProjects = lazy(() => import('./pages/hackathon/HackathonProjects'))
const HackathonProjectDetail = lazy(() => import('./pages/hackathon/HackathonProjectDetail'))
const HackathonQuestions = lazy(() => import('./pages/hackathon/HackathonQuestions'))
const HackathonAdmin = lazy(() => import('./pages/hackathon/HackathonAdmin'))
const TorneoTrading = lazy(() => import('./pages/TorneoTrading'))
/** Rifa con registro por wallet (Privy); /rifa/tombola es la ruleta del proyector. */
const Rifa = lazy(() => import('./pages/Rifa'))
const RifaTombola = lazy(() => import('./pages/RifaTombola'))

/** trading.criptounam.xyz sirve la landing del torneo en la raíz. */
const esDominioTrading = typeof window !== 'undefined' && window.location.hostname.startsWith('trading.')
import { WalletProvider } from './context/WalletContext'
import { useSiteProtection } from './hooks/useSiteProtection'
import { usePausaPaginaOculta } from './hooks/useAnimacionActiva'
import './styles/global.css'
import './styles/puma-animations.css'
// Último: sus utilidades deben poder sobrescribir el CSS heredado.
import './styles/tailwind.css'

const AppContent = () => {
  const location = useLocation()
  const isYearInReview = location.pathname === '/year-in-review'
  /**
   * La landing del hackathon trae cabecera y pie propios (barra fija sobre el
   * vídeo de fondo); con los globales encima saldrían dos navegaciones y dos
   * pies. Las demás rutas de /hackathon sí usan los compartidos.
   */
  const esLandingHackathon = location.pathname === '/hackathon'
  const esPresentacionHackathon = location.pathname === '/hackathon/presentacion'
  // El torneo de trading trae su propia barra y pie, como la landing del hackathon.
  const esTorneoTrading = esDominioTrading || location.pathname === '/trading'
  // La tómbola va a pantalla completa en el proyector: sin barra ni pie.
  const esTombola = location.pathname === '/rifa/tombola'
  const sinCromoGlobal = isYearInReview || esLandingHackathon || esPresentacionHackathon || esTorneoTrading || esTombola

  /**
   * El fondo del sistema visual, común a todo el sitio.
   *
   * Las rutas de /hackathon montan el suyo en tono `noche` (el negro del cartel
   * de Goya Hack), así que aquí se omite para no apilar dos fondos fijos. Year
   * in Review también trae composición propia.
   */
  const esHackathon = location.pathname.startsWith('/hackathon')
  const esRifa = location.pathname.startsWith('/rifa') || location.pathname === '/activacion'
  const conFondoGlobal = !esHackathon && !isYearInReview && !esTorneoTrading && !esRifa

  return (
    <div className="app goya-scope">
      {conFondoGlobal && <Backdrop tono="marino" />}
      <ScrollToTop />
      {!sinCromoGlobal && <Navbar />}
      <main style={{ position: 'relative', zIndex: 1 }}>
        <LimiteErrores clave={location.pathname}>
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={esDominioTrading ? <TorneoTrading /> : <Home />} />
          <Route path="/trading" element={<TorneoTrading />} />
          <Route path="/rifa" element={<Rifa />} />
          <Route path="/activacion" element={<Rifa slug="bitget-activacion-navidad-2026" />} />
          <Route path="/rifa/tombola" element={<RifaTombola />} />
          <Route path="/cursos" element={<Cursos />} />
          <Route path="/comunidad" element={<Comunidad />} />
          <Route path="/newsletter" element={<Newsletter />} />
          <Route path="/newsletter/:id" element={<NewsletterEntry />} />
          <Route path="/proyectos" element={<ProyectosDestacados />} />
          <Route path="/eventos" element={<Eventos />} />
          <Route path="/recompensas" element={CONTRATOS_ACTIVOS ? <Recompensas /> : <Navigate to="/perfil" replace />} />
          <Route path="/recompensas/misiones" element={<Navigate to="/recompensas" replace />} />
          <Route path="/misiones" element={<Navigate to="/recompensas" replace />} />
          <Route path="/hub" element={<Hub />} />
          <Route path="/embajadores" element={<Navigate to="/hub" replace />} />
          <Route path="/admin/suscripciones" element={<AdminSuscripciones />} />
          <Route path="/admin/puma" element={CONTRATOS_ACTIVOS ? <AdminPuma /> : <Navigate to="/admin/suscripciones" replace />} />
          <Route path="/admin/newsletter" element={<AdminNewsletter />} />
          <Route path="/claim" element={<Navigate to="/recompensas" replace />} />
          <Route path="/claim/:kindSlug" element={<Navigate to="/recompensas" replace />} />
          <Route path="/claim/:kindSlug/:ref" element={<Navigate to="/recompensas" replace />} />
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/registro-curso/:id" element={<RegistroCurso />} />
          <Route path="/juegos" element={<Juegos />} />
          {/* Plataforma propia: registro, equipos y entrega de BUIDLs viven aquí.
              El catch-all va al final para no tragarse las rutas de abajo. */}
          <Route path="/hackathon" element={<HackathonLanding />} />
          <Route path="/hackathon/presentacion" element={<HackathonPresentacion />} />
          <Route path="/hackathon/guia" element={<HackathonGuia />} />
          <Route path="/hackathon/talleres" element={<HackathonTalleres />} />
          <Route path="/hackathon/dashboard" element={<HackathonDashboard />} />
          <Route path="/hackathon/equipos" element={<HackathonTeams />} />
          <Route path="/hackathon/proyectos" element={<HackathonProjects />} />
          <Route path="/hackathon/proyectos/:id" element={<HackathonProjectDetail />} />
          <Route path="/hackathon/projects/:id" element={<HackathonProjectDetail />} />
          <Route path="/hackathon/dudas" element={<HackathonQuestions />} />
          <Route path="/hackathon/admin" element={<HackathonAdmin />} />
          <Route path="/hackathon/*" element={<Navigate to="/hackathon" replace />} />
          <Route path="/arcade" element={<Navigate to="/juegos" replace />} />
          <Route path="/year-in-review" element={<YearInReview />} />
        </Routes>
        </Suspense>
        </LimiteErrores>
      </main>
      {!sinCromoGlobal && <Footer />}
    </div>
  )
}

const App = () => {
  useSiteProtection(true)
  usePausaPaginaOculta()

  useEffect(() => {
    // Ejecutar diagnósticos en desarrollo
    if (import.meta.env.DEV) {
      // runDiagnostics().then(results => {
      //   console.log('📊 Resultados del diagnóstico:', results)
      // })
    }

    // Temporalmente deshabilitado para resolver problemas de carga
    // registerServiceWorker()

    // Precargar recursos críticos - temporalmente deshabilitado
    // preloadCriticalResources()

    // Prefetch de rutas importantes - temporalmente deshabilitado
    // const prefetchRoutes = ['/cursos', '/comunidad', '/newsletter', '/proyectos']
    // prefetchRoutes.forEach(route => {
    //   const link = document.createElement('link')
    //   link.rel = 'prefetch'
    //   link.href = route
    //   document.head.appendChild(link)
    // })
  }, [])

  return (
    <HelmetProvider>
      <WalletProvider>
        <Router>
          <AppContent />
        </Router>
      </WalletProvider>
    </HelmetProvider>
  )
}

export default App
