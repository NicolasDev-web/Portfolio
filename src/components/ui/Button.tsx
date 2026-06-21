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

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--signal)',
    color: '#ffffff',
    border: '1px solid var(--signal)',
  },
  secondary: {
    backgroundColor: 'transparent',
    color: 'var(--ink)',
    border: 'var(--border-base)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--signal)',
    border: '1px solid transparent',
  },
}

export function Button({ children, variant = 'primary', size = 'base', className = '', ...props }: ButtonProps) {
  const sizeStyles: React.CSSProperties = size === 'sm'
    ? { padding: '6px 14px', fontSize: 'var(--text-sm)' }
    : { padding: '10px 22px', fontSize: 'var(--text-base)' }

  const sharedStyles: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 'var(--space-2)',
    fontFamily: 'var(--font-body)',
    fontWeight: 'var(--weight-medium)',
    lineHeight: 1,
    borderRadius: 'var(--radius)',
    cursor: 'pointer',
    transition: `opacity var(--duration-fast) var(--ease-out-expo),
                 background-color var(--duration-fast) var(--ease-out-expo),
                 transform var(--duration-fast) var(--ease-out-expo)`,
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
