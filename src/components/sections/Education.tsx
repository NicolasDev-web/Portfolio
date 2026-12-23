import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { education } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow } from '@/components/ui'
import { easings, maskLineUp, staggerContainer, staggers } from '@/lib/motion'

/* ============================================================
   06 — EDUCAÇÃO

   Linhas editoriais: raio zero, réguas hairline entre entradas,
   instituição / curso / período. Sem card, sem preenchimento —
   escala e espaço em branco fazem o trabalho.

   Orçamento de motion (limite: 2 por altura de tela):
   1. Receita 1 — line mask reveal, escalonado por linha
   2. As réguas se desenham; nos cursos em andamento, a régua de baixo
      para onde o calendário está hoje.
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

/* Quanto do calendário do curso já passou (0–1). É tempo, não créditos. */
function elapsed([start, end]: readonly [string, string]) {
  const from = Date.parse(`${start}-01`)
  const to = Date.parse(`${end}-01`)
  return Math.min(1, Math.max(0, (Date.now() - from) / (to - from)))
}

const PROGRESS = Object.fromEntries(education.map((e) => [e.id, elapsed(e.span)]))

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
        <div style={{ marginBottom: 'var(--head-gap)', maxWidth: 'var(--measure)' }}>
          <Eyebrow index="06">{t('nav.education')}</Eyebrow>
          <SectionTitle>{t('sections.education')}</SectionTitle>
        </div>

        <div
          style={{
            borderBottom: '1px solid var(--border-hairline)',
            marginLeft: 'var(--indent)',
          }}
        >
          {education.map((edu, i) => (
            /* .edu-row: três colunas no largo; no compacto o período
               desce para baixo do curso (global.css). */
            <div key={edu.id} className="edu-row">
              <motion.span
                aria-hidden="true"
                className="edu-row__rule"
                initial={!reduced ? { scaleX: 0 } : false}
                whileInView={{ scaleX: PROGRESS[edu.id] }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: reduced ? 0 : 1.6, delay: i * 0.12, ease: easings.reveal }}
              />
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

              <span className="t-meta edu-row__period">
                {edu.period[lang]}
                <span className="edu-row__status">
                  {PROGRESS[edu.id] >= 1
                    ? t('misc.completed')
                    : `${Math.round(PROGRESS[edu.id] * 100)}% ${t('misc.elapsed')}`}
                </span>
              </span>
            </div>
          ))}
        </div>
      </motion.div>
    </Section>
  )
}
