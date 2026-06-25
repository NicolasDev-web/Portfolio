import type { ReactNode, CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface CardProps {
  children: ReactNode
  className?: string
  elevated?: boolean
  as?: 'div' | 'article' | 'li'
  style?: CSSProperties
}

export function Card({ children, className = '', elevated = false, as: Tag = 'div', style }: CardProps) {
  const shouldReduceMotion = useReducedMotion()
  const MotionTag = motion[Tag as 'div']

  return (
    <MotionTag
      whileHover={!shouldReduceMotion ? {
        y: -3,
        boxShadow: 'var(--shadow-lg)',
        transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
      } : undefined}
      style={{
        backgroundColor: 'var(--surface)',
        border: 'var(--border-base)',
        borderLeft: '3px solid var(--signal)', /* régua de laboratório: acento de precisão */
        borderRadius: 'var(--radius)',
        padding: 'var(--space-8)',
        boxShadow: elevated ? 'var(--shadow-lg)' : 'var(--shadow)',
        transition: `box-shadow var(--duration-base) var(--ease-out-expo),
                     transform var(--duration-base) var(--ease-out-expo)`,
        ...style,
      }}
      className={className}
    >
      {children}
    </MotionTag>
  )
}
