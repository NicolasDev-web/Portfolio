import type { ReactNode } from 'react'

interface TagProps {
  children: ReactNode
  variant?: 'default' | 'signal' | 'value'
  className?: string
}

export function Tag({ children, variant = 'default', className = '' }: TagProps) {
  const styles: Record<string, React.CSSProperties> = {
    default: {
      backgroundColor: 'var(--surface-2)',
      color: 'var(--muted)',
      border: 'var(--border-base)',
    },
    signal: {
      backgroundColor: 'var(--signal-dim)',
      color: 'var(--signal)',
      border: '1px solid var(--signal)',
    },
    value: {
      backgroundColor: 'rgba(221,163,43,0.1)',
      color: 'var(--value)',
      border: '1px solid var(--value)',
    },
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--weight-medium)',
        letterSpacing: 'var(--tracking-wide)', /* uppercase exige tracking deliberado */
        textTransform: 'uppercase',
        padding: '2px 8px',
        borderRadius: 'var(--radius-sm)',
        lineHeight: 1.6,
        ...styles[variant],
      }}
      className={className}
    >
      {children}
    </span>
  )
}
