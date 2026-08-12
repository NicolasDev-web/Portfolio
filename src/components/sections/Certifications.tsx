import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { certifications } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Card } from '@/components/ui'
import { fadeUp, staggerContainer } from '@/lib/motion'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

/* ============================================================
   04 — CURSOS & CERTIFICAÇÕES

   Orçamento de motion (limite: 2 por altura de tela):
   1. Entrada escalonada dos cards
   (o hover de elevação do Card é micro-interação, não receita)
   ============================================================ */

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
        <motion.div
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{ marginBottom: 'var(--space-16)', maxWidth: 'var(--measure)' }}
        >
          <Eyebrow index="04">{t('nav.certifications')}</Eyebrow>
          <SectionTitle>{t('sections.certifications')}</SectionTitle>
        </motion.div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))',
            gap: 'var(--space-6)',
            alignItems: 'start',
            marginLeft: 'clamp(0px, 5vw, 96px)',
          }}
        >
          {certifications.map((cert, i) => (
            <motion.div
              key={cert.id}
              variants={!shouldReduceMotion ? fadeUp : undefined}
              /* Ancestral "hoverável" do logo: devolve a cor da marca
                 na interação sem sujar a paleta acromática em repouso. */
              data-logo-host
              style={{ height: '100%' }}
            >
              <Card as="article" style={{ height: '100%', padding: 'var(--space-8)' }}>
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 'var(--space-6)',
                    height: '100%',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 'var(--space-4)',
                    }}
                  >
                    <span
                      style={{
                        width: 48,
                        height: 48,
                        flexShrink: 0,
                        borderRadius: 'var(--radius-md)',
                        backgroundColor: 'var(--bg-alt)',
                        border: '1px solid var(--border-hairline)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <img
                        src={`${LOGO_BASE}${cert.logo}`}
                        alt=""
                        aria-hidden="true"
                        width={26}
                        height={26}
                        loading="lazy"
                        className="brand-logo"
                        style={{ objectFit: 'contain', maxWidth: 26, maxHeight: 26 }}
                      />
                    </span>

                    <span className="t-meta" aria-hidden="true" style={{ opacity: 0.6 }}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>

                  <div style={{ flex: 1 }}>
                    <p className="t-meta" style={{ marginBottom: 'var(--space-3)' }}>
                      {cert.org} · {cert.date[lang]}
                    </p>

                    <h3 className="t-h4" style={{ maxWidth: 'var(--measure)' }}>
                      {cert.name}
                    </h3>
                  </div>

                  {'credentialId' in cert && cert.credentialId && (
                    <p
                      className="t-meta"
                      style={{
                        paddingTop: 'var(--space-4)',
                        borderTop: '1px solid var(--border-hairline)',
                        wordBreak: 'break-all',
                      }}
                    >
                      ID {cert.credentialId}
                    </p>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </Section>
  )
}
