import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { identity } from '@/content/cv'
import { Container, Button, Parallax } from '@/components/ui'
import { HeroPlane } from '@/components/visuals'
import { fadeUp, staggerContainer } from '@/lib/motion'

export function Hero() {
  const { t, i18n } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const lang = i18n.language as 'pt' | 'en'
  // PDFs comitados em public/cv/; env vars servem como override opcional.
  const cvUrl = (lang === 'en'
    ? import.meta.env.VITE_CV_URL_EN ?? `${import.meta.env.BASE_URL}cv/nicolas-cv-en.pdf`
    : import.meta.env.VITE_CV_URL_PT ?? `${import.meta.env.BASE_URL}cv/nicolas-cv-pt.pdf`) as string

  return (
    <header
      style={{
        minHeight: '100svh',
        display: 'grid',
        gridTemplateRows: 'auto 1fr auto',
        paddingTop: 'var(--space-24)',
        paddingBottom: 'var(--space-16)',
        position: 'relative',
      }}
    >
      <Container as="header">
        <div style={{
          display: 'grid',
          gridTemplateColumns: '5fr 7fr',
          gap: 'var(--space-10)',
          alignItems: 'center',
          minHeight: '80vh',
        }}>
          {/* Texto */}
          <motion.div
            variants={!shouldReduceMotion ? staggerContainer(0.1, 0.2) : undefined}
            initial={!shouldReduceMotion ? 'hidden' : undefined}
            animate="show"
            style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}
          >
            {/* Status pill */}
            <motion.div variants={!shouldReduceMotion ? fadeUp : undefined}>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                letterSpacing: 'var(--tracking-wide)',
                textTransform: 'uppercase',
                color: 'var(--positive)',
                padding: '4px 12px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'rgba(46,158,107,0.08)',
                border: '1px solid rgba(46,158,107,0.25)',
              }}>
                <span style={{
                  width: 6, height: 6,
                  borderRadius: '50%',
                  backgroundColor: 'var(--positive)',
                  display: 'inline-block',
                }} />
                {t('hero.available')}
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              variants={!shouldReduceMotion ? fadeUp : undefined}
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.75rem, 3vw, var(--text-3xl))',
                fontWeight: 'var(--weight-bold)',
                lineHeight: 'var(--leading-tight)',
                letterSpacing: 'var(--tracking-tight)',
                color: 'var(--ink)',
              }}
            >
              {identity.name}
            </motion.h1>

            {/* Tagline */}
            <motion.p
              variants={!shouldReduceMotion ? fadeUp : undefined}
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.1rem, 2vw, var(--text-xl))',
                color: 'var(--muted)',
                lineHeight: 'var(--leading-snug)',
                maxWidth: '38ch',
              }}
            >
              {identity.headline[lang]}
            </motion.p>

            {/* Tagline principal */}
            <motion.p
              variants={!shouldReduceMotion ? fadeUp : undefined}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-lg)',
                color: 'var(--signal)',
                fontWeight: 'var(--weight-semibold)',
                letterSpacing: '-0.02em',
              }}
            >
              {t('hero.tagline')}
            </motion.p>

            {/* CTAs */}
            <motion.div
              variants={!shouldReduceMotion ? fadeUp : undefined}
              style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}
            >
              <Button href="#projects" variant="primary">
                {t('hero.cta_primary')}
              </Button>
              {cvUrl ? (
                <Button
                  href={cvUrl}
                  variant="secondary"
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('hero.cta_secondary')}
                </Button>
              ) : (
                <Button href={`mailto:${identity.email}`} variant="secondary">
                  {t('hero.cta_secondary')}
                </Button>
              )}
            </motion.div>

            {/* Coordenadas */}
            <motion.p
              variants={!shouldReduceMotion ? fadeUp : undefined}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                color: 'var(--muted-2)',
                letterSpacing: 'var(--tracking-mono)',
                marginTop: 'var(--space-2)',
              }}
            >
              {t('hero.coords')}
            </motion.p>
          </motion.div>

          {/* Viz — plano cartesiano */}
          <motion.div
            initial={!shouldReduceMotion ? { opacity: 0 } : undefined}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.4 }}
            style={{
              height: 'clamp(320px, 50vw, 520px)',
              position: 'relative',
            }}
          >
            <Parallax offset={56} direction="down" style={{ height: '100%' }}>
              <HeroPlane inView reducedMotion={!!shouldReduceMotion} lang={lang} />
            </Parallax>
          </motion.div>
        </div>
      </Container>

      {/* Scroll indicator */}
      <motion.div
        initial={!shouldReduceMotion ? { opacity: 0 } : undefined}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5, duration: 0.6 }}
        style={{
          position: 'absolute',
          bottom: 'var(--space-8)',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-2)',
        }}
      >
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--muted-2)',
          letterSpacing: 'var(--tracking-wide)',
          textTransform: 'uppercase',
        }}>scroll</span>
        <motion.div
          animate={!shouldReduceMotion ? { y: [0, 6, 0] } : undefined}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{
            width: 1,
            height: 32,
            backgroundColor: 'var(--border)',
          }}
        />
      </motion.div>
    </header>
  )
}
