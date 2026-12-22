import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { projects } from '@/content/cv'
import type { Lang, Project } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Card, Tag, Button, VerticalLabel } from '@/components/ui'
import { durations, easings, fadeUp, staggerContainer, imageRevealWrap, imageRevealInner, travel } from '@/lib/motion'
import { MQ, useMediaQuery } from '@/lib/responsive'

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
   Sem parallax aqui: estouraria o orçamento.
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
  const { ref, inView } = useInView({ triggerOnce: true, rootMargin: '0px 0px -80px 0px' })
  /* Atraso por índice só quando os cards entram lado a lado. */
  const compact = useMediaQuery(MQ.compact)

  return (
    <motion.div
      ref={ref}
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
          className="viz-panel viz-panel--top"
          style={{
            marginBottom: 'var(--space-6)',
            padding: 0,
            overflow: 'hidden',
          }}
        >
          <motion.div variants={!shouldReduceMotion ? imageRevealInner : undefined}>
            <img
              src={`${import.meta.env.BASE_URL}projects/${project.image}`}
              alt={project.title[lang]}
              width={1200}
              height={630}
              loading="lazy"
              style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '1200 / 630', objectFit: 'cover' }}
            />
          </motion.div>
        </motion.div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Eyebrow meta ACIMA do título — o padrão "PORTRAIT / EDITORIAL"
              da referência editorial. */}
          <p className="t-meta" style={{ marginBottom: 'var(--space-3)' }}>
            {project.subtitle[lang]}
          </p>

          <h3 className="t-h3" style={{ marginBottom: 'var(--space-4)' }}>
            {project.title[lang]}
          </h3>

          <p
            className="t-body-sm"
            style={{
              color: 'var(--text-secondary)',
              maxWidth: 'var(--measure)',
              marginBottom: 'var(--space-6)',
              flex: 1,
            }}
          >
            {project.description[lang]}
          </p>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-2)',
              marginBottom: 'var(--space-6)',
            }}
          >
            {project.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}
          </div>

          <div
            className="cta-row"
            style={{
              paddingTop: 'var(--space-6)',
              borderTop: '1px solid var(--border-hairline)',
            }}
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
      </Card>
    </motion.div>
  )
}
