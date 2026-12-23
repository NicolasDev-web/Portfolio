import '@/lib/i18n'
import '@/styles/global.css'
import 'lenis/dist/lenis.css'

import { ReactLenis } from 'lenis/react'
import { useTranslation } from 'react-i18next'
import { Navbar } from '@/components/Navbar'
import { Grain, Container, Marquee, ScrollProgress } from '@/components/ui'
import { identity } from '@/content/cv'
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

/* ============================================================
   FOOTER — faixa inverse.
   Carrega a palavra de display serif (display-1) sangrando pela
   esquerda. O herói fica com o único display-hero da página; a
   seção Contact logo acima usa grotesk, para que duas faixas
   inverse adjacentes não briguem por atenção tipográfica.
   ============================================================ */
function Footer() {
  const { t } = useTranslation()

  return (
    <footer
      className="inverse bleed-section"
      style={{
        paddingTop: 'var(--space-24)',
        paddingBottom: 'calc(var(--space-12) + env(safe-area-inset-bottom, 0px))',
        position: 'relative',
      }}
    >
      <Container>
        {/* Device 3 — palavra de display, alinhada ao grid do Container */}
        <div
          aria-hidden="true"
          style={{
            marginBottom: 'var(--space-16)',
            userSelect: 'none',
          }}
        >
          <span
            className="t-display-1"
            style={{ display: 'block', color: 'var(--text-primary)', opacity: 0.92 }}
          >
            {t('footer.word')}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-6)',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingTop: 'var(--space-8)',
            borderTop: '1px solid var(--border-hairline)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <a
              href={`mailto:${identity.email}`}
              className="t-h3"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
                color: 'var(--text-primary)',
                overflowWrap: 'anywhere',
              }}
            >
              {identity.email}
            </a>
            <span className="t-meta">{t('footer.place')}</span>
          </div>

          <div className="footer-credits">
            <span className="t-meta">{t('footer.rights')}</span>
            <span className="t-meta" style={{ opacity: 0.7 }}>{t('footer.built')}</span>
          </div>
        </div>
      </Container>
    </footer>
  )
}

function App() {
  return (
    /* Lenis dirige o scroll. O useScroll do framer continua funcionando
       porque o Lenis atualiza o scroll nativo da janela. `scroll-behavior:
       smooth` foi removido do CSS — as duas coisas brigam. */
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: true }}>
      {/* Grain: montado uma vez, na raiz. Não é opcional — é o que
          impede a paleta acromática de ler como bege digital chapado. */}
      <Grain />

      <Navbar />
      <ScrollProgress />

      <main id="main-content">
        <Hero />
        <Experience />
        <Projects />
        <Marquee />
        <Achievements />
        <Certifications />
        <Skills />
        <Education />
        <Contact />
      </main>

      <Footer />
    </ReactLenis>
  )
}

export default App
