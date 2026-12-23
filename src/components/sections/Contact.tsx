import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { identity } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Button, MagneticButton } from '@/components/ui'
import { fadeUp, staggerContainer } from '@/lib/motion'

/* ============================================================
   07 — CONTATO · FAIXA INVERSE (device 5)

   Segunda e última faixa inverse da página. O rodapé logo abaixo
   também é inverse e carrega a palavra em serif display; por isso
   AQUI a tipografia fica toda no grotesk (SectionTitle) — duas
   faixas escuras adjacentes não podem brigar pela mesma atenção.

   Orçamento de motion (limite: 2 por altura de tela):
   1. Entrada escalonada dos blocos
   2. Receita 7 — botão circular magnético (já guardado por
      (hover:hover) and (pointer:fine) dentro do componente)
   ============================================================ */

export function Contact() {
  const { t } = useTranslation()
  const shouldReduceMotion = useReducedMotion()

  return (
    <Section id="contact" inverse>
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer(0.12) : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 'var(--space-12)',
        }}
      >
        {/* Bloco editorial — à esquerda, medida travada */}
        <div style={{ flex: '1 1 min(100%, 420px)', maxWidth: 'var(--measure)' }}>
          <motion.div
            variants={!shouldReduceMotion ? fadeUp : undefined}
            style={{ marginBottom: 'var(--space-8)' }}
          >
            <Eyebrow index="07">{t('nav.contact')}</Eyebrow>
            <SectionTitle>{t('contact.title')}</SectionTitle>
          </motion.div>

          <motion.p
            variants={!shouldReduceMotion ? fadeUp : undefined}
            className="t-body-lg"
            style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-10)' }}
          >
            {t('contact.subtitle')}
          </motion.p>

          <motion.div
            variants={!shouldReduceMotion ? fadeUp : undefined}
            className="cta-row"
          >
            <Button href={identity.linkedin} variant="secondary" target="_blank" rel="noopener noreferrer">
              {t('contact.linkedin_cta')}
            </Button>
            <Button href={identity.github} variant="secondary" target="_blank" rel="noopener noreferrer">
              {t('contact.github_cta')}
            </Button>
            <Button href={identity.whatsapp} variant="secondary" target="_blank" rel="noopener noreferrer">
              {t('contact.whatsapp_cta')}
            </Button>
          </motion.div>
        </div>

        {/* CTA principal — receita 7, o momento certo para ela */}
        <motion.div
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{
            flex: '0 1 auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 'var(--space-6)',
          }}
        >
          <MagneticButton href={`mailto:${identity.email}`} ariaLabel={t('contact.email_cta')} ring={t('misc.contact_ring')}>
            <span
              style={{
                display: 'block',
                textAlign: 'center',
                lineHeight: 1.4,
                padding: '0 var(--space-3)',
              }}
            >
              {t('contact.email_cta')}
            </span>
          </MagneticButton>

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {/* Alvo de toque de 44px mesmo com tipografia de 11px */}
            <a
              href={`mailto:${identity.email}`}
              className="t-meta"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                minHeight: 44,
                color: 'var(--text-primary)',
              }}
            >
              {identity.email}
            </a>
            <a
              href={`tel:${identity.phone.replace(/[^+\d]/g, '')}`}
              className="t-meta"
              style={{ display: 'inline-flex', alignItems: 'center', minHeight: 44 }}
            >
              {identity.phone}
            </a>
          </div>
        </motion.div>
      </motion.div>
    </Section>
  )
}
