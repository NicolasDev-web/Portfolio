import { useRef, type ReactNode } from 'react'
import { motion, useScroll, useTransform, useReducedMotion, useSpring } from 'framer-motion'

interface ParallaxProps {
  children: ReactNode
  /** Deslocamento vertical total em px ao cruzar o viewport (positivo = sobe ao rolar) */
  offset?: number
  /** Direção do movimento */
  direction?: 'up' | 'down'
  style?: React.CSSProperties
  className?: string
}

/**
 * Envolve um elemento e o move suavemente no eixo Y conforme a página rola,
 * criando profundidade (parallax) dirigida pelo scroll. Amortecido com spring
 * para um movimento fluido. Respeita `prefers-reduced-motion`.
 */
export function Parallax({ children, offset = 48, direction = 'up', style, className }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const sign = direction === 'up' ? 1 : -1
  const raw = useTransform(scrollYProgress, [0, 1], [offset * sign, -offset * sign])
  const y = useSpring(raw, { stiffness: 120, damping: 30, mass: 0.4 })

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ ...style, y: shouldReduceMotion ? 0 : y, willChange: 'transform' }}
    >
      {children}
    </motion.div>
  )
}
