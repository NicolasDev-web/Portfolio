import '@/lib/i18n'
import '@/styles/global.css'
import 'lenis/dist/lenis.css'

import { ReactLenis } from 'lenis/react'
import { useTranslation } from 'react-i18next'
import { Me } from '@/components/visuals/campo/Me'
import { Navbar } from '@/components/Navbar'
import { Grain, Container, Marquee, Planted, ScrollProgress } from '@/components/ui'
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

/* O campo já de noite: o nome de pé no horizonte e os pontos acesos embaixo.
   Os contatos ficam só na seção Contato, logo acima. */
function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="inverse nightfall">
      <Planted as="p" sky="var(--ink-900)" className="planted--signature">Nicolas</Planted>
      <div className="nightfall__field" aria-hidden="true" />
      <Me night flip label={t('misc.me')} className="nightfall__me" />
      <div className="nightfall__credits">
        <Container>
          <span className="t-meta">{t('footer.rights')}</span>
          <span className="t-meta">{t('footer.built')}</span>
        </Container>
      </div>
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
