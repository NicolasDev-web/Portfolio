import type { ReactNode } from 'react'

interface ContainerProps {
  children: ReactNode
  className?: string
  as?: 'div' | 'header' | 'footer' | 'main'
}

export function Container({ children, className = '', as: Tag = 'div' }: ContainerProps) {
  return (
    <Tag
      style={{
        maxWidth: 'var(--container-max)',
        paddingLeft: 'var(--container-pad)',
        paddingRight: 'var(--container-pad)',
        marginLeft: 'auto',
        marginRight: 'auto',
        width: '100%',
      }}
      className={className}
    >
      {children}
    </Tag>
  )
}
