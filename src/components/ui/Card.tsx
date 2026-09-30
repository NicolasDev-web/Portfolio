import type { ReactNode, CSSProperties } from 'react'

interface CardProps {
  children: ReactNode
  className?: string
  elevated?: boolean
  as?: 'div' | 'article' | 'li'
  style?: CSSProperties
}

/**
 * Card de projeto — o cartão flutuante da referência editorial.
 *
 * A régua azul de 3px na borda esquerda saiu junto com a paleta antiga:
 * neste sistema a elevação faz o trabalho que a cor fazia. Um card
 * levantando da tela creme lê tão forte quanto uma mudança de matiz.
 *
 * Repouso --shadow-card → hover --shadow-float + translateY(-4px), 320ms.
 *
 * A elevação vive em CSS (.card em global.css), não em whileHover:
 * a regra fica atrás de `(hover: hover) and (pointer: fine)`, então no
 * toque o card não fica preso levantado depois que o dedo sai.
 */
export function Card({ children, className = '', elevated = false, as: Tag = 'div', style }: CardProps) {
  return (
    <Tag
      style={{
        backgroundColor: 'var(--bg-elevated)',
        border: '1px solid var(--border-hairline)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-8)',
        ...style,
      }}
      className={['card', elevated ? 'card--elevated' : '', className].filter(Boolean).join(' ')}
    >
      {children}
    </Tag>
  )
}
