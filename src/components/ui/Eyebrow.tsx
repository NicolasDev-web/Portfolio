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
      {children}
    </p>
  )
}
