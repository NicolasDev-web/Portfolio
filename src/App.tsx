import '@/lib/i18n'
import '@/styles/global.css'
import 'lenis/dist/lenis.css'

import { useReducedMotion } from 'framer-motion'
import { ReactLenis } from 'lenis/react'
import { useTranslation } from 'react-i18next'
import { Me } from '@/components/visuals/campo/Me'
import { Navbar } from '@/components/Navbar'
import { Grain, Container, Crest, Horizon, Marquee, Planted, ScrollProgress } from '@/components/ui'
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
          {/* Crédito exigido pela licença do vídeo (visuals/gulls/motion.ts). */}
          <span className="t-meta nightfall__source">
            {t('footer.gulls')}{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Black-tailed_Gulls,_Matsushima,_Japan_2008-8-8.webm" target="_blank" rel="noopener noreferrer">Nesnad</a>
            {', '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>
          </span>
        </Container>
      </div>
    </footer>
  )
}

function App() {
  const reduced = useReducedMotion()
  return (
    /* Lenis dirige o scroll. O useScroll do framer continua funcionando
       porque o Lenis atualiza o scroll nativo da janela. `scroll-behavior:
       smooth` foi removido do CSS — as duas coisas brigam. */
    <ReactLenis root options={{ lerp: 0.1, smoothWheel: !reduced }}>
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
        <Crest from="var(--awards-edge)" to="var(--cream-100)" />
        <Certifications />
        <Crest sun shape={1} from="linear-gradient(var(--cream-100), var(--cream-200) 45%, color-mix(in srgb, var(--cream-200) 40%, var(--table)))" to="var(--wall)" />
        <Skills />
        <Crest from="var(--wall)" to="var(--cream-100)" />
        <Education />
        <Horizon />
        <Contact />
      </main>

      <Footer />
    </ReactLenis>
  )
}

export default App
