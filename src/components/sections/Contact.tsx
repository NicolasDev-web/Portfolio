import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { identity } from '@/content/cv'
import { Section, Eyebrow, Button } from '@/components/ui'
import { fadeUp, staggerContainer } from '@/lib/motion'

export function Contact() {
  const { t } = useTranslation()
  const shouldReduceMotion = useReducedMotion()

  return (
    <Section id="contact">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer(0.12) : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        style={{ maxWidth: 560 }}
      >
        <motion.div variants={!shouldReduceMotion ? fadeUp : undefined} style={{ marginBottom: 'var(--space-6)' }}>
          <Eyebrow>{t('sections.contact')}</Eyebrow>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-3xl)',
            fontWeight: 'var(--weight-bold)',
            letterSpacing: 'var(--tracking-tight)',
          }}>
            {t('contact.title')}
          </h2>
        </motion.div>

        <motion.p
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{
            fontSize: 'var(--text-lg)',
            color: 'var(--muted)',
            lineHeight: 'var(--leading-normal)',
            marginBottom: 'var(--space-8)',
          }}
        >
          {t('contact.subtitle')}
        </motion.p>

        <motion.div
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}
        >
          <Button href={`mailto:${identity.email}`} variant="primary">
            {t('contact.email_cta')}
          </Button>
          <Button href={identity.linkedin} variant="secondary" target="_blank" rel="noopener noreferrer">
            {t('contact.linkedin_cta')}
          </Button>
          <Button href={identity.github} variant="ghost" target="_blank" rel="noopener noreferrer">
            {t('contact.github_cta')}
          </Button>
        </motion.div>

        <motion.div
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{ marginTop: 'var(--space-8)' }}
        >
          <p style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-xs)',
            color: 'var(--muted-2)',
            letterSpacing: 'var(--tracking-mono)',
          }}>
            {identity.email} · {identity.phone}
          </p>
        </motion.div>
      </motion.div>
    </Section>
  )
}
