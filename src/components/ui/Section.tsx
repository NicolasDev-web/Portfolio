import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Container } from './Container'

interface SectionProps {
  id?: string
  children: ReactNode
  className?: string
}

export function Section({ id, children, className = '' }: SectionProps) {
  return (
    <section
      id={id}
      style={{ paddingTop: 'var(--section-gap)', paddingBottom: 'var(--section-gap)' }}
      className={className}
    >
      <Container>{children}</Container>
    </section>
  )
}

interface SectionTitleProps {
  children: ReactNode
  style?: React.CSSProperties
}

/** h2 section title with a left-to-right underline draw on scroll entry */
export function SectionTitle({ children, style }: SectionTitleProps) {
  const shouldReduceMotion = useReducedMotion()
  return (
    <div style={{ position: 'relative', display: 'inline-block' }}>
      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-3xl)',
          fontWeight: 'var(--weight-bold)',
          letterSpacing: 'var(--tracking-tight)',
          ...style,
        }}
      >
        {children}
      </h2>
      {!shouldReduceMotion && (
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          style={{
            position: 'absolute',
            bottom: -2,
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: 'var(--signal)',
            transformOrigin: 'left',
            opacity: 0.4,
          }}
        />
      )}
    </div>
  )
}
