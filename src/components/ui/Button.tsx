import type { ReactNode, ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'solid' | 'secondary' | 'ghost'

type BaseProps = {
  children: ReactNode
  variant?: ButtonVariant
  size?: 'sm' | 'base'
  className?: string
}

type ButtonAsButton = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: never }
type ButtonAsAnchor = BaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
type ButtonProps = ButtonAsButton | ButtonAsAnchor

/* O laranja é do primário: um por tela, na ação principal. */
const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--accent-fill)',
    color: 'var(--ink-900)',
    border: '1px solid var(--accent-fill)',
  },
  solid: {
    backgroundColor: 'var(--text-primary)',
    color: 'var(--bg-canvas)',
    border: '1px solid var(--text-primary)',
  },
  secondary: {
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    border: '1px solid var(--text-muted)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    border: '1px solid transparent',
  },
}

export function Button({ children, variant = 'primary', size = 'base', className = '', ...props }: ButtonProps) {
  const sizeStyles: React.CSSProperties = size === 'sm'
    ? { padding: '0 18px', minHeight: 40 }
    : { padding: '0 26px', minHeight: 44 } /* 44px = alvo mínimo */

  const sharedStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-2)',
    fontFamily: 'var(--font-mono)',
    fontSize: '1rem',
    letterSpacing: 'var(--ls-meta)',
    fontWeight: 600,
    lineHeight: 1,
    borderRadius: 'var(--radius-full)', /* pill — a linguagem de forma do sistema */
    cursor: 'pointer',
    /* transition e :active moram em .btn (global.css) — style inline
       não expressa pseudo-classe, e o toque precisa de resposta. */
    textDecoration: 'none',
    ...variantStyles[variant],
    ...sizeStyles,
  }

  if ('href' in props && props.href) {
    const { href, ...rest } = props as ButtonAsAnchor
    return (
      <a href={href} style={sharedStyles} className={`btn ${className}`.trim()} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <button
      style={sharedStyles}
      className={`btn ${className}`.trim()}
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  )
}
