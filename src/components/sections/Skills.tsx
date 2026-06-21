import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import type { Lang } from '@/content/cv'
import { Section, Eyebrow } from '@/components/ui'
import { SkillCloud } from '@/components/visuals'

export function Skills() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 })

  return (
    <Section id="skills">
      <motion.div
        initial={!shouldReduceMotion ? { opacity: 0, y: 20 } : undefined}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        style={{ marginBottom: 'var(--space-12)' }}
      >
        <Eyebrow>{t('sections.skills')}</Eyebrow>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-3xl)',
          fontWeight: 'var(--weight-bold)',
          letterSpacing: 'var(--tracking-tight)',
        }}>
          {t('sections.skills')}
        </h2>
      </motion.div>

      <div ref={ref}>
        <SkillCloud inView={inView} reducedMotion={!!shouldReduceMotion} lang={lang} />
      </div>
    </Section>
  )
}
