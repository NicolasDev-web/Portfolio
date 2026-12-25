import { useRef } from 'react'
import type { ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { durations, easings } from '@/lib/motion'
import { Container } from './Container'

interface SectionProps {
  id?: string
  children: ReactNode
  className?: string
  /** Hora do dia desta faixa do campo. As cores moram em tokens.css. */
  tone?: 'claro' | 'ceu' | 'mata' | 'vala' | 'noite'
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
  tone = 'claro',
  bleed = false,
  bare = false,
}: SectionProps) {
  const classes = [bleed ? 'bleed-section' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <section
      id={id}
      data-tone={tone}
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
 *
 * Quem manda é `seen`, e não `whileInView`: ao trocar o idioma, a palavra nova
 * nasce num título que já entrou e precisa aparecer também.
 */
export function SectionTitle({ children, style }: SectionTitleProps) {
  const shouldReduceMotion = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: '-60px' })

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-block' }}>
      <motion.h2
        className="t-h1"
        aria-label={children}
        style={{ color: 'var(--text-primary)', ...style }}
        initial={!shouldReduceMotion ? 'hidden' : false}
        animate={shouldReduceMotion || seen ? 'show' : 'hidden'}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.09 } } }}
      >
        {children.split(' ').map((word, i) => (
          <span key={i} aria-hidden="true">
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
          animate={{ scaleX: seen ? 1 : 0 }}
          transition={{ duration: durations.reveal, delay: 0.1, ease: easings.reveal }}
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
