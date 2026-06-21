import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { education } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, Eyebrow, Divider } from '@/components/ui'
import { fadeUp, staggerContainer } from '@/lib/motion'

export function Education() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()

  return (
    <Section id="education">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div variants={!shouldReduceMotion ? fadeUp : undefined} style={{ marginBottom: 'var(--space-10)' }}>
          <Eyebrow>{t('sections.education')}</Eyebrow>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-3xl)',
            fontWeight: 'var(--weight-bold)',
            letterSpacing: 'var(--tracking-tight)',
          }}>
            {t('sections.education')}
          </h2>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {education.map((edu, i) => (
            <motion.div
              key={edu.id}
              variants={!shouldReduceMotion ? fadeUp : undefined}
            >
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr auto',
                gap: 'var(--space-4)',
                alignItems: 'center',
                padding: 'var(--space-6) 0',
              }}>
                <div>
                  <h3 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-lg)',
                    fontWeight: 'var(--weight-semibold)',
                    marginBottom: 'var(--space-1)',
                  }}>
                    {edu.institution}
                  </h3>
                  <p style={{
                    fontSize: 'var(--text-sm)',
                    color: 'var(--muted)',
                  }}>
                    {edu.degree[lang]}
                  </p>
                </div>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--muted-2)',
                  letterSpacing: 'var(--tracking-mono)',
                  whiteSpace: 'nowrap',
                }}>
                  {edu.period[lang]}
                </span>
              </div>
              {i < education.length - 1 && <Divider />}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Section>
  )
}
