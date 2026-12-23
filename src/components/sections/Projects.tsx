import { lazy, Suspense, useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { projects } from '@/content/cv'
import type { Lang, Project } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Card, Tag, Button, VerticalLabel } from '@/components/ui'
import { durations, easings, fadeUp, staggerContainer, imageRevealWrap, imageRevealInner, travel } from '@/lib/motion'
import { MQ, useMediaQuery } from '@/lib/responsive'
import type { ProjectVizProps } from '@/lib/usePhase'

/* Uma animação por projeto, cada uma no seu próprio pacote: algumas levam
   mapas reais dentro, e quem não rola até aqui não precisa baixá-los. */
const VISUAL_MAP: Record<Project['visual'], React.ComponentType<ProjectVizProps>> = {
  MoneyTrail: lazy(() => import('@/components/visuals/MoneyTrail').then((m) => ({ default: m.MoneyTrail }))),
  TaxReceipt: lazy(() => import('@/components/visuals/TaxReceipt').then((m) => ({ default: m.TaxReceipt }))),
  DeliveryAgent: lazy(() => import('@/components/visuals/DeliveryAgent').then((m) => ({ default: m.DeliveryAgent }))),
  NeighborhoodMap: lazy(() => import('@/components/visuals/NeighborhoodMap').then((m) => ({ default: m.NeighborhoodMap }))),
  PixColumns: lazy(() => import('@/components/visuals/PixColumns').then((m) => ({ default: m.PixColumns }))),
}

/**
 * Device 2 (label vertical) só existe de md para cima. O componente
 * traz `display: flex` inline, que venceria o `display: none` do
 * global.css, então a decisão sobe para o React.
 */
function useIsDesktop() {
  return useMediaQuery('(min-width: 768px)')
}

/* ============================================================
   02 — PROJETOS SELECIONADOS

   Orçamento de motion (limite: 2 por altura de tela):
   1. Entrada escalonada dos cards
   2. Receita 9 — image reveal da visualização (máscara clip-path +
      escala interna dessincronizadas)
   3. A animação de cada projeto, que só anda enquanto está na tela
   Sem parallax aqui: disputaria com as animações.
   ============================================================ */

export function Projects() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()
  const isDesktop = useIsDesktop()

  return (
    <Section id="projects">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{ marginBottom: 'var(--head-gap)', maxWidth: 'var(--measure)' }}
        >
          <Eyebrow index="02">{t('nav.projects')}</Eyebrow>
          <SectionTitle>{t('sections.projects')}</SectionTitle>
        </motion.div>

        <div style={{ position: 'relative' }}>
          {/* Device 2 — label vertical fixado na margem esquerda */}
          {isDesktop && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'flex-start',
                pointerEvents: 'none',
              }}
            >
              <VerticalLabel index="02">{t('misc.label_selected')}</VerticalLabel>
            </div>
          )}

          {/* .project-grid: colunas, gap e o deslocamento alternado
              (que só existe quando há duas colunas) moram no CSS. */}
          <div
            className="project-grid"
            style={{ marginLeft: isDesktop ? 'clamp(0px, 5vw, 88px)' : 0 }}
          >
            {projects.map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                lang={lang}
                index={i}
                shouldReduceMotion={!!shouldReduceMotion}
                t={t}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </Section>
  )
}

function ProjectCard({
  project,
  lang,
  index,
  shouldReduceMotion,
  t,
}: {
  project: Project
  lang: Lang
  index: number
  shouldReduceMotion: boolean
  t: (key: string) => string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -80px 0px' })
  const vizRef = useRef<HTMLDivElement>(null)
  /* `near` baixa a animação antes de ela aparecer; `active` a faz andar. */
  const near = useInView(vizRef, { once: true, margin: '900px 0px' })
  const active = useInView(vizRef, { amount: 0.25 })
  const Visual = VISUAL_MAP[project.visual]
  /* Atraso por índice só quando os cards entram lado a lado. */
  const compact = useMediaQuery(MQ.compact)

  return (
    <motion.div
      ref={ref}
      className={project.featured ? 'project-featured' : undefined}
      initial={!shouldReduceMotion ? { opacity: 0, y: travel.y } : undefined}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: durations.reveal, delay: compact ? 0 : index * 0.12, ease: easings.reveal }}
    >
      <Card
        as="article"
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: 'var(--card-pad-tight)',
        }}
      >
        {/* Receita 9 — a máscara sobe e a viz assenta depois dela.
            .viz-panel--top: no compacto sangra até o topo do card. */}
        <motion.div
          variants={!shouldReduceMotion ? imageRevealWrap : undefined}
          initial={!shouldReduceMotion ? 'hidden' : undefined}
          animate={inView ? 'show' : undefined}
          className="viz-panel viz-panel--top project-frame"
          style={{
            marginBottom: 'var(--space-6)',
            padding: 0,
            overflow: 'hidden',
          }}
        >
          <motion.div variants={!shouldReduceMotion ? imageRevealInner : undefined}>
            <div ref={vizRef} className="project-viz" data-viz={project.visual}>
              {near && (
                <Suspense fallback={null}>
                  <Visual inView={inView} active={active} reducedMotion={shouldReduceMotion} lang={lang} />
                </Suspense>
              )}
            </div>
          </motion.div>
        </motion.div>

        {/* No destaque (largura toda) texto e ações dividem a linha;
            nos demais, empilham. Regra em .project-body. */}
        <div className="project-body">
          <div>
            {/* Eyebrow meta ACIMA do título — o padrão "PORTRAIT / EDITORIAL"
                da referência editorial. */}
            <p className="t-meta" style={{ marginBottom: 'var(--space-3)' }}>
              {project.subtitle[lang]}
            </p>

            <h3 className={project.featured ? 't-h2' : 't-h3'} style={{ marginBottom: 'var(--space-4)' }}>
              {project.title[lang]}
            </h3>

            <p className="t-body-sm" style={{ color: 'var(--text-secondary)', maxWidth: 'var(--measure)' }}>
              {project.description[lang]}
            </p>
          </div>

          <div className="project-meta">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {project.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}
            </div>

            <div
              className="cta-row"
              style={{ paddingTop: 'var(--space-6)', borderTop: '1px solid var(--border-hairline)' }}
            >
              {project.live && (
                <Button href={project.live} variant="secondary" size="base" target="_blank" rel="noopener noreferrer">
                  {t('misc.view_project')} →
                </Button>
              )}
              <Button href={project.github} variant="secondary" size="base" target="_blank" rel="noopener noreferrer">
                {t('misc.view_code')} →
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
