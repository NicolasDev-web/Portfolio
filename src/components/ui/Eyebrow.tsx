import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface EyebrowProps {
  children: ReactNode
  /** Índice de seção opcional, ex. "01" — renderiza como "01 —" */
  index?: string
  className?: string
}

/**
 * O eyebrow — tecido conjuntivo do sistema inteiro.
 * Aparece nas quatro referências; deve rotular quase toda seção.
 *
 * 11px, mono, uppercase, tracking .14em, text-muted.
 *
 * O ornamento "▸" da identidade antiga saiu: nas referências o eyebrow
 * é texto puro ("PORTRAIT", "EDITORIAL"). O índice numérico é o único
 * adorno que o sistema admite, e ele emparelha com o label vertical.
 */
export function Eyebrow({ children, index, className = '' }: EyebrowProps) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.p
      className={`t-meta ${className}`}
      initial={!shouldReduceMotion ? { opacity: 0, x: -12 } : undefined}
      whileInView={!shouldReduceMotion ? { opacity: 1, x: 0 } : undefined}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
      style={{ marginBottom: 'var(--space-4)' }}
    >
      {index && (
        <span aria-hidden="true" style={{ marginRight: '0.9em', opacity: 0.6 }}>
          {index} —
        </span>
      )}
      {children}
    </motion.p>
  )
}
