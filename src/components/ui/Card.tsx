import type { ReactNode, CSSProperties } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  elevated?: boolean
  as?: 'div' | 'article' | 'li'
  style?: CSSProperties
}

export function Card({ children, className = '', elevated = false, as: Tag = 'div', style }: CardProps) {
  return (
    <Tag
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
    </Tag>
  )
}
