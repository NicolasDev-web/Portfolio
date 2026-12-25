import { lazy, Suspense, useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { projects } from '@/content/cv'
import type { Lang, Project } from '@/content/cv'
import { Container, Section, Planted, Button } from '@/components/ui'
import { durations, easings, imageRevealWrap, travel } from '@/lib/motion'
import type { ProjectVizProps } from '@/lib/usePhase'
import '@/styles/projects.css'

/* Uma animação por projeto, cada uma no seu próprio pacote: algumas levam
   mapas reais dentro, e quem não rola até aqui não precisa baixá-los. */
const VISUAL_MAP: Record<Project['visual'], React.ComponentType<ProjectVizProps>> = {
  MoneyTrail: lazy(() => import('@/components/visuals/MoneyTrail').then((m) => ({ default: m.MoneyTrail }))),
  TaxReceipt: lazy(() => import('@/components/visuals/TaxReceipt').then((m) => ({ default: m.TaxReceipt }))),
  DeliveryAgent: lazy(() => import('@/components/visuals/DeliveryAgent').then((m) => ({ default: m.DeliveryAgent }))),
  Neighborhoods3D: lazy(() => import('@/components/visuals/bairros3d/Neighborhoods3D')),
  PixColumns: lazy(() => import('@/components/visuals/PixColumns').then((m) => ({ default: m.PixColumns }))),
}

/* ============================================================
   02 — PROJETOS · a mata, vista de cima

   Bairros de Fortaleza abre em largura total, em 3D. Os outros quatro
   descem em escada, cada um numa peça de cor própria, com o título dentro
   da arte. Descrição e links ficam fora da peça, sobre o verde.
   ============================================================ */

export function Projects() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const reduced = !!useReducedMotion()

  return (
    <Section id="projects" tone="mata" bare className="projects">
      <Planted sky="var(--cream-100)" sun>{t('nav.projects')}</Planted>
      <Container>
      <div className="plots">
        {projects.map((project) => (
          <Plot key={project.id} project={project} lang={lang} reduced={reduced} t={t} />
        ))}
      </div>
      </Container>
    </Section>
  )
}

function Plot({ project, lang, reduced, t }: {
  project: Project
  lang: Lang
  reduced: boolean
  t: (key: string) => string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })
  const vizRef = useRef<HTMLDivElement>(null)
  /* `near` baixa a animação antes de ela aparecer; `active` a faz andar. */
  const near = useInView(vizRef, { once: true, margin: '900px 0px' })
  const active = useInView(vizRef, { amount: 0.25 })
  const Visual = VISUAL_MAP[project.visual]

  return (
    <motion.article
      ref={ref}
      className="plot"
      data-id={project.id}
      data-featured={!!project.featured}
      initial={!reduced ? { opacity: 0, y: travel.y * 2 } : false}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: durations.reveal, ease: easings.reveal }}
    >
      <motion.div
        className="plot__art"
        data-tone={project.featured ? 'mata' : 'papel'}
        variants={!reduced ? imageRevealWrap : undefined}
        initial={!reduced ? 'hidden' : false}
        animate={inView ? 'show' : undefined}
      >
        <h3 className="plot__title">{project.title[lang]}</h3>
        <div ref={vizRef} className="plot__viz" data-viz={project.visual}>
          {near && (
            <Suspense fallback={null}>
              <Visual inView={inView} active={active} reducedMotion={reduced} lang={lang} />
            </Suspense>
          )}
        </div>
      </motion.div>

      <div className="plot__text">
        <div>
          <p className="plot__kicker">{project.subtitle[lang]}</p>
          <p className="t-body">{project.description[lang]}</p>
        </div>
        <div className="plot__meta">
          <p className="plot__stack">{project.tags.join(', ')}</p>
          <div className="cta-row">
            {project.live && (
              <Button href={project.live} variant="solid" target="_blank" rel="noopener noreferrer">
                {t('misc.view_project')}
              </Button>
            )}
            <Button href={project.github} variant="secondary" target="_blank" rel="noopener noreferrer">
              {t('misc.view_code')}
            </Button>
          </div>
        </div>
      </div>
    </motion.article>
  )
}
