import '@/lib/i18n'
import '@/styles/global.css'
import { Navbar } from '@/components/Navbar'
import {
  Hero,
  Experience,
  Projects,
  Achievements,
  Certifications,
  Skills,
  Education,
  Contact,
} from '@/components/sections'

function App() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <Hero />
        <Experience />
        <Projects />
        <Achievements />
        <Certifications />
        <Skills />
        <Education />
        <Contact />
      </main>

      <footer style={{
        borderTop: 'var(--border-base)',
        padding: 'var(--space-8) var(--container-pad)',
        textAlign: 'center',
      }}>
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--muted-2)',
          letterSpacing: 'var(--tracking-mono)',
        }}>
          © 2026 Nicolas dos Santos Xavier · Fortaleza, CE
        </p>
      </footer>
    </>
  )
}

export default App
