import type { CSSProperties } from 'react'

interface VerticalLabelProps {
  children: string
  /** Índice de seção que acompanha o label, ex. "01" */
  index?: string
  style?: CSSProperties
}

/**
 * Device 2 — label vertical rotacionado.
 * (ref-editorial, o "Categories +" correndo de baixo para cima)
 *
 * Fixado na borda esquerda de uma seção. Some abaixo de md via CSS,
 * conforme o sistema — em telas estreitas não há margem para ele.
 */
export function VerticalLabel({ children, index, style }: VerticalLabelProps) {
  return (
    <div
      className="label-vertical"
      /* display/gap vêm de .label-vertical: inline aqui venceria o
         display:none do bloco compact e o label vazaria no mobile. */
      style={style}
      aria-hidden="true"
    >
      {index && <span style={{ opacity: 0.55 }}>{index}</span>}
      <span>{children}</span>
    </div>
  )
}
