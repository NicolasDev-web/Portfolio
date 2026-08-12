import type { ReactNode, CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface CardProps {
  children: ReactNode
  className?: string
  elevated?: boolean
  as?: 'div' | 'article' | 'li'
  style?: CSSProperties
}

/**
 * Card de projeto — o cartão flutuante da referência editorial.
 *
 * A régua azul de 3px na borda esquerda saiu junto com a paleta antiga:
 * neste sistema a elevação faz o trabalho que a cor fazia. Um card
 * levantando da tela creme lê tão forte quanto uma mudança de matiz.
 *
 * Repouso --shadow-card → hover --shadow-float + translateY(-4px), 320ms.
 */
export function Card({ children, className = '', elevated = false, as: Tag = 'div', style }: CardProps) {
  const shouldReduceMotion = useReducedMotion()
  const MotionTag = motion[Tag as 'div']

  return (
    <MotionTag
      whileHover={!shouldReduceMotion ? {
        y: -4,
        boxShadow: 'var(--shadow-float)',
        transition: { duration: 0.32, ease: [0.33, 1, 0.68, 1] },
      } : undefined}
      style={{
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-hairline)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-8)',
        boxShadow: elevated ? 'var(--shadow-float)' : 'var(--shadow-card)',
        transition: `box-shadow var(--dur-ui) var(--ease-micro),
                     transform var(--dur-ui) var(--ease-micro)`,
        ...style,
      }}
      className={className}
    >
      {children}
    </MotionTag>
  )
}
