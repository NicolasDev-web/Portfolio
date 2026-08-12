import type { ReactNode, ButtonHTMLAttributes, AnchorHTMLAttributes } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

type BaseProps = {
  children: ReactNode
  variant?: ButtonVariant
  size?: 'sm' | 'base'
  className?: string
}

type ButtonAsButton = BaseProps & ButtonHTMLAttributes<HTMLButtonElement> & { href?: never }
type ButtonAsAnchor = BaseProps & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }
type ButtonProps = ButtonAsButton | ButtonAsAnchor

/* Sem acento cromático: a hierarquia entre variantes é preenchimento
   sólido vs. hairline vs. nada. O primary é tinta cheia com texto creme. */
const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--text-primary)',
    color: 'var(--bg-canvas)',
    border: '1px solid var(--text-primary)',
  },
  secondary: {
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-hairline)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--text-primary)',
    border: '1px solid transparent',
  },
}

export function Button({ children, variant = 'primary', size = 'base', className = '', ...props }: ButtonProps) {
  const sizeStyles: React.CSSProperties = size === 'sm'
    ? { padding: '0 18px', minHeight: 40, fontSize: 'var(--fs-body-sm)' }
    : { padding: '0 26px', minHeight: 44, fontSize: 'var(--fs-body-sm)' } /* 44px = alvo mínimo */

  const sharedStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 'var(--space-2)',
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--fs-meta)',
    letterSpacing: 'var(--ls-meta)',
    textTransform: 'uppercase',
    fontWeight: 500,
    lineHeight: 1,
    borderRadius: 'var(--radius-full)', /* pill — a linguagem de forma do sistema */
    cursor: 'pointer',
    transition: `background-color var(--dur-ui) var(--ease-micro),
                 color var(--dur-ui) var(--ease-micro),
                 border-color var(--dur-ui) var(--ease-micro)`,
    textDecoration: 'none',
    ...variantStyles[variant],
    ...sizeStyles,
  }

  if ('href' in props && props.href) {
    const { href, ...rest } = props as ButtonAsAnchor
    return (
      <a href={href} style={sharedStyles} className={className} {...rest}>
        {children}
      </a>
    )
  }

  return (
    <button
      style={sharedStyles}
      className={className}
      {...(props as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {children}
    </button>
  )
}
