import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { education } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow } from '@/components/ui'
import { maskLineUp, staggerContainer, staggers } from '@/lib/motion'

/* ============================================================
   06 — EDUCAÇÃO

   Linhas editoriais: raio zero, réguas hairline entre entradas,
   instituição / curso / período. Sem card, sem preenchimento —
   escala e espaço em branco fazem o trabalho.

   Orçamento de motion (limite: 2 por altura de tela):
   1. Receita 1 — line mask reveal, escalonado por linha
   Só isso. As réguas ficam estáticas de propósito.
   ============================================================ */

/* .reveal-line faz overflow:hidden; o filho sobe de 110% a 0.
   Sob prefers-reduced-motion o CSS resolve para o estado FINAL. */
function RevealLine({
  children,
  className,
  style,
  reduced,
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  reduced: boolean
}) {
  return (
    <span className="reveal-line">
      <motion.span
        variants={!reduced ? maskLineUp : undefined}
        className={className}
        style={{ paddingBottom: '0.12em', ...style }}
      >
        {children}
      </motion.span>
    </span>
  )
}

export function Education() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()
  const reduced = !!shouldReduceMotion

  return (
    <Section id="education">
      <motion.div
        variants={!reduced ? staggerContainer(staggers.line) : undefined}
        initial={!reduced ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <div style={{ marginBottom: 'var(--space-16)', maxWidth: 'var(--measure)' }}>
          <Eyebrow index="06">{t('nav.education')}</Eyebrow>
          <SectionTitle>{t('sections.education')}</SectionTitle>
        </div>

        <div
          style={{
            borderBottom: '1px solid var(--border-hairline)',
            marginLeft: 'clamp(0px, 5vw, 96px)',
          }}
        >
          {education.map((edu, i) => (
            <div
              key={edu.id}
              style={{
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0, 1fr) auto',
                gap: 'var(--space-6)',
                alignItems: 'baseline',
                padding: 'var(--space-10) 0',
                borderTop: '1px solid var(--border-hairline)',
                borderRadius: 0,
              }}
            >
              <span className="t-meta" aria-hidden="true" style={{ opacity: 0.6 }}>
                {String(i + 1).padStart(2, '0')}
              </span>

              <div>
                <RevealLine reduced={reduced} className="t-h2">
                  {edu.institution}
                </RevealLine>
                <RevealLine
                  reduced={reduced}
                  className="t-body"
                  style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}
                >
                  {edu.degree[lang]}
                </RevealLine>
              </div>

              <span className="t-meta" style={{ whiteSpace: 'nowrap' }}>
                {edu.period[lang]}
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </Section>
  )
}
