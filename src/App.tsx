import { Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DemoModal } from './components/demo/DemoModal'
import { Footer } from './components/layout/Footer'
import { Navbar } from './components/layout/Navbar'
import { LoadingScreen } from './components/layout/LoadingScreen'
import { routes } from './routes/routes'

function App() {
  return (
    <BrowserRouter basename="/demo-fryzjer">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[var(--color-espresso)] focus:text-[var(--color-cream)] focus:outline-none focus:ring-2 focus:ring-[var(--color-gold)]"
      >
        Przejdź do treści
      </a>
      <LoadingScreen />
      <div className="flex flex-col min-h-screen">
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
          <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[var(--color-gold)] border-t-transparent rounded-full animate-spin" /></div>}>
            <Routes>
              {routes.map(({ path, component: Component }) => (
                <Route key={path} path={path} element={<Component />} />
              ))}
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
      <DemoModal />
    </BrowserRouter>
  )
}

export default App
