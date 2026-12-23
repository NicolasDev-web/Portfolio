import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { durations, easings } from '@/lib/motion'
import { Container } from './Container'

interface SectionProps {
  id?: string
  children: ReactNode
  className?: string
  /** Faixa inverse (device 5) — tinta quente full-bleed, quebra de ritmo.
   *  No máximo uma ou duas por página. */
  inverse?: boolean
  /** Permite que um filho sangre para fora da tela sem criar scroll
   *  horizontal na página. overflow-x mora aqui, nunca no body. */
  bleed?: boolean
  /** Dispensa o Container quando a seção controla o próprio layout */
  bare?: boolean
}

export function Section({
  id,
  children,
  className = '',
  inverse = false,
  bleed = false,
  bare = false,
}: SectionProps) {
  const classes = [inverse ? 'inverse' : '', bleed ? 'bleed-section' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <section
      id={id}
      style={{
        paddingTop: 'var(--space-section-y)',
        paddingBottom: 'var(--space-section-y)',
      }}
      className={classes}
    >
      {bare ? children : <Container>{children}</Container>}
    </section>
  )
}

interface SectionTitleProps {
  children: string
  style?: React.CSSProperties
}

/**
 * Título de seção — grotesk, não serif.
 * A serif editorial fica reservada para hero words e display headings;
 * usá-la aqui quebraria a regra de uma escala de display por seção.
 *
 * Cada palavra sobe de dentro da própria máscara, em sequência. A máscara
 * é por palavra, e não por linha, porque a quebra de linha muda com a tela.
 */
export function SectionTitle({ children, style }: SectionTitleProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <motion.h2
        className="t-h1"
        aria-label={children}
        style={{ color: 'var(--text-primary)', ...style }}
        initial={!shouldReduceMotion ? 'hidden' : false}
        whileInView="show"
        viewport={{ once: true, margin: '-60px' }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
      >
        {children.split(' ').map((word, i) => (
          <span key={`${word}-${i}`} aria-hidden="true">
            {i > 0 && ' '}
            <span className="word-mask">
              <motion.span
                style={{ display: 'inline-block', transformOrigin: '0% 100%' }}
                variants={{
                  hidden: { y: '115%', rotate: 6 },
                  show: { y: '0%', rotate: 0, transition: { duration: durations.wipe, ease: easings.reveal } },
                }}
              >
                {word}
              </motion.span>
            </span>
          </span>
        ))}
      </motion.h2>
      {!shouldReduceMotion && (
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            bottom: -6,
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: 'currentColor',
            transformOrigin: 'left',
            opacity: 0.28,
          }}
        />
      )}
    </div>
  )
}
