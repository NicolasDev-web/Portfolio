import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { Sun } from './Crest'

interface PlantedProps {
  /** Texto do título, como o leitor de tela deve ouvir */
  children: string
  /** Cor do ar atrás das letras: a da seção de cima */
  sky: string
  /** 'p' quando é assinatura, e não título de seção */
  as?: 'h2' | 'p'
  className?: string
  /** O sol alto atrás das letras; pede respiro livre na seção de cima */
  sun?: boolean
}

/**
 * Título de seção plantado na divisa entre dois campos.
 *
 * As letras têm a cor do chão, como se brotassem dele, e a sombra comprida
 * cai para dentro da seção e gira um pouco conforme a página anda.
 * Deve ser o primeiro filho de uma <Section bare>.
 */
export function Planted({ children, sky, as: Root = 'h2', className = '', sun = false }: PlantedProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const skewX = useTransform(scrollYProgress, [0, 1], reduced ? [-24, -24] : [-42, 6])
  const scaleY = useTransform(scrollYProgress, [0, 1], reduced ? [-1.1, -1.1] : [-1.5, -0.8])

  const sunY = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['34%', '-12%'])

  return (
    <div ref={ref} className={`planted ${className}`} style={{ '--sky': sky, '--n': children.length } as React.CSSProperties}>
      <Root className="sr-only">{children}</Root>
      <span className="planted__sky" data-sun={sun || undefined} aria-hidden="true">
        {sun && <Sun className="planted__sun" y={sunY} halo={0.7} />}
        <span className="planted__word">{children}</span>
      </span>
      <span className="planted__ground" aria-hidden="true">
        <motion.span className="planted__word planted__shadow" style={{ skewX, scaleY }}>{children}</motion.span>
      </span>
    </div>
  )
}
