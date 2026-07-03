import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { certifications } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Card } from '@/components/ui'
import { fadeUp, staggerContainer } from '@/lib/motion'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

export function Certifications() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()

  return (
    <Section id="certifications">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div variants={!shouldReduceMotion ? fadeUp : undefined} style={{ marginBottom: 'var(--space-10)' }}>
          <Eyebrow>{t('sections.certifications')}</Eyebrow>
          <SectionTitle>{t('sections.certifications')}</SectionTitle>
        </motion.div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
          gap: 'var(--space-4)',
        }}>
          {certifications.map((cert) => (
            <motion.div key={cert.id} variants={!shouldReduceMotion ? fadeUp : undefined}>
              <motion.div
                whileHover={!shouldReduceMotion ? { y: -3 } : undefined}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                style={{ height: '100%', willChange: 'transform' }}
              >
                <Card as="article" style={{ height: '100%' }}>
                  <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'flex-start' }}>
                    {/* Logo da instituição */}
                    <div style={{
                      width: 46,
                      height: 46,
                      flexShrink: 0,
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--surface-2)',
                      border: 'var(--border-base)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                      <img
                        src={`${LOGO_BASE}${cert.logo}`}
                        alt={cert.org}
                        width={26}
                        height={26}
                        loading="lazy"
                        style={{ display: 'block', objectFit: 'contain', maxWidth: 26, maxHeight: 26 }}
                      />
                    </div>

                    {/* Texto */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'var(--text-base)',
                        fontWeight: 'var(--weight-semibold)',
                        lineHeight: 'var(--leading-snug)',
                        marginBottom: 'var(--space-1)',
                      }}>
                        {cert.name}
                      </h3>
                      <p style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--text-xs)',
                        color: 'var(--muted)',
                        letterSpacing: 'var(--tracking-mono)',
                      }}>
                        {cert.org} · {cert.date[lang]}
                      </p>
                      {'credentialId' in cert && cert.credentialId && (
                        <p style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 'var(--text-xs)',
                          color: 'var(--muted-2)',
                          letterSpacing: 'var(--tracking-mono)',
                          marginTop: 'var(--space-2)',
                        }}>
                          ID: {cert.credentialId}
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Section>
  )
}
