import type { ReactNode } from 'react'

interface TagProps {
  children: ReactNode
  /**
   * Sem cor disponível, a hierarquia vem do preenchimento:
   * default = hairline · signal = tinta sólida · value = hairline forte
   */
  variant?: 'default' | 'signal' | 'value'
  className?: string
}

/**
 * Device 4 — pill / chip.
 * (ref-dark-3d, a linha "VISUAL IDENTITY" "WEB DESIGN")
 *
 * Hover inverte para tinta sólida. Numa linha, escalonar a entrada
 * em 60ms (ver chipStagger em lib/motion).
 */
export function Tag({ children, variant = 'default', className = '' }: TagProps) {
  const styles: Record<string, React.CSSProperties> = {
    default: {
      backgroundColor: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-hairline)',
    },
    signal: {
      backgroundColor: 'var(--text-primary)',
      color: 'var(--bg-canvas)',
      border: '1px solid var(--text-primary)',
    },
    value: {
      backgroundColor: 'transparent',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-strong)',
    },
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--fs-meta)',
        fontWeight: 500,
        letterSpacing: 'var(--ls-meta)',
        textTransform: 'uppercase',
        padding: '5px 12px',
        borderRadius: 'var(--radius-full)',
        lineHeight: 1.5,
        ...styles[variant],
      }}
      className={className}
    >
      {children}
    </span>
  )
}
