import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface EyebrowProps {
  children: ReactNode
  className?: string
}

export function Eyebrow({ children, className = '' }: EyebrowProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.p
      className={`eyebrow ${className}`}
      initial={!shouldReduceMotion ? { opacity: 0, x: -12 } : undefined}
      whileInView={!shouldReduceMotion ? { opacity: 1, x: 0 } : undefined}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ marginBottom: 'var(--space-3)' }}
    >
      {/* Ornamento tipográfico: marca de instrumento de precisão */}
      <span
        aria-hidden="true"
        style={{
          color: 'var(--signal)',
          marginRight: '0.4em',
          fontWeight: 'var(--weight-bold)',
        }}
      >
        ▸
      </span>
      {children}
    </motion.p>
  )
}
