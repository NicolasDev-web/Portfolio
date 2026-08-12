import type { CSSProperties, ReactNode } from 'react'

interface ContainerProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'header' | 'footer' | 'main' | 'section'
  style?: CSSProperties
}

export function Container({ children, className = '', as: Tag = 'div', style }: ContainerProps) {
  return (
    <Tag
      style={{
        maxWidth: 'var(--layout-max-width)',
        paddingLeft: 'var(--gutter)',
        paddingRight: 'var(--gutter)',
        marginLeft: 'auto',
        marginRight: 'auto',
        width: '100%',
        ...style,
      }}
      className={className}
    >
      {children}
    </Tag>
  )
}
