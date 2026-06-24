import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { projects } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, Eyebrow, Card, Tag, Button } from '@/components/ui'
import { ChurnCurve, VectorSpace, ProgressArc, ChatbotViz } from '@/components/visuals'
import { fadeUp, staggerContainer } from '@/lib/motion'

const VISUAL_MAP: Record<string, React.ComponentType<{ inView: boolean; reducedMotion: boolean }>> = {
  ChurnCurve,
  VectorSpace,
  ProgressArc,
  ChatbotViz,
}

export function Projects() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()

  return (
    <Section id="projects">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div variants={!shouldReduceMotion ? fadeUp : undefined} style={{ marginBottom: 'var(--space-12)' }}>
          <Eyebrow>{t('sections.projects')}</Eyebrow>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-3xl)',
            fontWeight: 'var(--weight-bold)',
            letterSpacing: 'var(--tracking-tight)',
          }}>
            {t('sections.projects')}
          </h2>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 'var(--space-6)',
        }}>
          {projects.map((project, i) => {
            const Visual = VISUAL_MAP[project.visual]
            return (
              <ProjectCard
                key={project.id}
                project={project}
                lang={lang}
                Visual={Visual}
                index={i}
                shouldReduceMotion={!!shouldReduceMotion}
                t={t}
              />
            )
          })}
        </div>
      </motion.div>
    </Section>
  )
}

function ProjectCard({
  project,
  lang,
  Visual,
  index,
  shouldReduceMotion,
  t,
}: {
  project: typeof projects[number]
  lang: Lang
  Visual: React.ComponentType<{ inView: boolean; reducedMotion: boolean }>
  index: number
  shouldReduceMotion: boolean
  t: (key: string) => string
}) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.12 })

  return (
    <motion.div
      ref={ref}
      initial={!shouldReduceMotion ? { opacity: 0, y: 24 } : undefined}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
      style={{ height: '100%' }}
    >
      <Card as="article" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Viz */}
        <div style={{
          marginBottom: 'var(--space-6)',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--surface-2)',
          overflow: 'hidden',
          minHeight: 200,
        }}>
          <Visual inView={inView} reducedMotion={shouldReduceMotion} />
        </div>

        {/* Conteúdo */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <div>
            <h3 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-lg)',
              fontWeight: 'var(--weight-semibold)',
              marginBottom: 'var(--space-1)',
            }}>
              {project.title}
            </h3>
            {'subtitle' in project && (
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--muted)', letterSpacing: 'var(--tracking-wide)' }}>
                {project.subtitle[lang]}
              </p>
            )}
          </div>

          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--muted)', lineHeight: 'var(--leading-normal)', flex: 1 }}>
            {project.description[lang]}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            {project.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}
          </div>

          <Button href={project.github} variant="ghost" size="sm">
            {t('misc.view_code')} →
          </Button>
        </div>
      </Card>
    </motion.div>
  )
}
