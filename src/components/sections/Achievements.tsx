import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { achievements } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, Eyebrow, Card, Tag } from '@/components/ui'
import { Lakehouse } from '@/components/visuals'


export function Achievements() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 })

  return (
    <Section id="achievements">
      <motion.div
        initial={!shouldReduceMotion ? { opacity: 0, y: 20 } : undefined}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: 0.5 }}
        style={{ marginBottom: 'var(--space-12)' }}
      >
        <Eyebrow>{t('sections.achievements')}</Eyebrow>
        <h2 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-3xl)',
          fontWeight: 'var(--weight-bold)',
          letterSpacing: 'var(--tracking-tight)',
        }}>
          {t('sections.achievements')}
        </h2>
      </motion.div>

      {achievements.map((item) => (
        <motion.div
          key={item.id}
          ref={ref}
          initial={!shouldReduceMotion ? { opacity: 0, y: 24 } : undefined}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        >
          <Card as="article" elevated>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 'var(--space-8)',
              alignItems: 'center',
            }}>
              {/* Texto */}
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                  <div style={{
                    width: 40,
                    height: 40,
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--signal-dim)',
                    border: '1px solid var(--signal)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-lg)',
                  }}>
                    ⚡
                  </div>
                  <div>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--muted)', letterSpacing: 'var(--tracking-wide)', textTransform: 'uppercase' }}>
                      {item.org}
                    </p>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--muted-2)' }}>
                      {item.period[lang]}
                    </p>
                  </div>
                </div>

                <h3 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-xl)',
                  fontWeight: 'var(--weight-semibold)',
                  marginBottom: 'var(--space-3)',
                  color: 'var(--signal)',
                }}>
                  {item.title[lang]}
                </h3>

                <p style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--muted)',
                  lineHeight: 'var(--leading-normal)',
                  marginBottom: 'var(--space-5)',
                }}>
                  {item.description[lang]}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                  {item.tags.map(tag => <Tag key={tag} variant="signal">{tag}</Tag>)}
                </div>
              </div>

              {/* Viz */}
              <div style={{ borderLeft: 'var(--border-base)', paddingLeft: 'var(--space-6)' }}>
                <Lakehouse inView={inView} reducedMotion={!!shouldReduceMotion} />
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </Section>
  )
}
