import { useEffect, useState } from 'react'
import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { projects } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Card, Tag, Button, VerticalLabel } from '@/components/ui'
import { ChurnCurve, VectorSpace, ProgressArc, ChatbotViz } from '@/components/visuals'
import { fadeUp, staggerContainer, imageRevealWrap, imageRevealInner } from '@/lib/motion'

const VISUAL_MAP: Record<string, React.ComponentType<{ inView: boolean; reducedMotion: boolean; lang: Lang }>> = {
  ChurnCurve,
  VectorSpace,
  ProgressArc,
  ChatbotViz,
}

/**
 * Device 2 (label vertical) só existe de md para cima. O componente
 * traz `display: flex` inline, que venceria o `display: none` do
 * global.css, então a decisão sobe para o React.
 */
function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    setIsDesktop(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isDesktop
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
          style={{ marginBottom: 'var(--space-16)', maxWidth: 'var(--measure)' }}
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

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: 'var(--space-8)',
              alignItems: 'start',
              marginLeft: isDesktop ? 'clamp(0px, 5vw, 88px)' : 0,
            }}
          >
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
  Visual: React.ComponentType<{ inView: boolean; reducedMotion: boolean; lang: Lang }>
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
      transition={{ duration: 0.8, delay: index * 0.12, ease: [0.16, 1, 0.3, 1] }}
      /* Deslocamento alternado: o grid é regular, o ritmo não. */
      style={{ marginTop: index % 2 === 1 ? 'var(--space-12)' : 0 }}
    >
      <Card
        as="article"
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          padding: 'var(--space-8)',
        }}
      >
        {/* Receita 9 — a máscara sobe e a viz assenta depois dela */}
        <motion.div
          variants={!shouldReduceMotion ? imageRevealWrap : undefined}
          initial={!shouldReduceMotion ? 'hidden' : undefined}
          animate={inView ? 'show' : undefined}
          style={{
            marginBottom: 'var(--space-6)',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-alt)',
            border: '1px solid var(--border-hairline)',
            overflow: 'hidden',
            minHeight: 200,
          }}
        >
          <motion.div variants={!shouldReduceMotion ? imageRevealInner : undefined}>
            <Visual inView={inView} reducedMotion={shouldReduceMotion} lang={lang} />
          </motion.div>
        </motion.div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Eyebrow meta ACIMA do título — o padrão "PORTRAIT / EDITORIAL"
              da referência editorial. */}
          <p className="t-meta" style={{ marginBottom: 'var(--space-3)' }}>
            {'subtitle' in project ? project.subtitle[lang] : project.period[lang]}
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
            style={{
              paddingTop: 'var(--space-6)',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            <Button
              href={project.github}
              variant="secondary"
              size="base"
              target="_blank"
              rel="noopener noreferrer"
            >
              {t('misc.view_code')} →
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  )
}
