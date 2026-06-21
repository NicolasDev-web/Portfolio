import type { ReactNode } from 'react'
import { Container } from './Container'

interface SectionProps {
  id?: string
  children: ReactNode
  className?: string
}

export function Section({ id, children, className = '' }: SectionProps) {
  return (
    <section
      id={id}
      style={{ paddingTop: 'var(--section-gap)', paddingBottom: 'var(--section-gap)' }}
      className={className}
    >
      <Container>{children}</Container>
    </section>
  )
}
