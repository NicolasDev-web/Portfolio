import type { ReactNode } from 'react'

interface EyebrowProps {
  children: ReactNode
  className?: string
}

export function Eyebrow({ children, className = '' }: EyebrowProps) {
  return (
    <p
      className={`eyebrow ${className}`}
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
    </p>
  )
}
