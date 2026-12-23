import { useCallback, useId, useRef, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { useMediaQuery } from '@/lib/responsive'

interface MagneticButtonProps {
  children: ReactNode
  href?: string
  onClick?: () => void
  /** Força do puxão magnético (0–1) */
  strength?: number
  ariaLabel?: string
  /** Texto que gira em volta do botão (decorativo) */
  ring?: string
  download?: boolean
  target?: string
  rel?: string
}

/**
 * Receita 7 — botão circular magnético.
 * (ref-editorial "Slide", ref-dark-3d "VIEW CASE")
 *
 * O botão translada em direção ao cursor a 0.35 de força quando o ponteiro
 * entra num raio de ~80px, e volta com spring ao sair.
 *
 * Guarda de ponteiro: só liga sob `(hover: hover) and (pointer: fine)`.
 * No toque isto não faz nada além de gastar bateria.
 *
 * Reduced motion: sem translação; o hover vira só a inversão de fill.
 */
export function MagneticButton({
  children,
  href,
  onClick,
  strength = 0.35,
  ariaLabel,
  ring,
  download,
  target,
  rel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null)
  const ringId = useId()
  const shouldReduceMotion = useReducedMotion()
  const pointerFine = useMediaQuery('(hover: hover) and (pointer: fine)')

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 120, damping: 20, mass: 0.6 })
  const springY = useSpring(y, { stiffness: 120, damping: 20, mass: 0.6 })

  const magnetic = pointerFine && !shouldReduceMotion

  const handleMove = useCallback(
    (e: React.PointerEvent) => {
      if (!magnetic || !ref.current) return
      const r = ref.current.getBoundingClientRect()
      x.set((e.clientX - (r.left + r.width / 2)) * strength)
      y.set((e.clientY - (r.top + r.height / 2)) * strength)
    },
    [magnetic, strength, x, y],
  )

  const handleLeave = useCallback(() => {
    x.set(0)
    y.set(0)
  }, [x, y])

  const motionStyle = magnetic ? { x: springX, y: springY } : undefined

  const ringNode = ring && (
    <svg className="btn-ring" viewBox="0 0 160 160" aria-hidden="true">
      <defs>
        <path id={ringId} d="M80,80 m-66,0 a66,66 0 1,1 132,0 a66,66 0 1,1 -132,0" />
      </defs>
      <text>
        {/* textLength fecha o anel: o texto ocupa a volta inteira */}
        <textPath href={`#${ringId}`} textLength={408} lengthAdjust="spacing">{ring}</textPath>
      </text>
    </svg>
  )

  if (href) {
    const link = (
      <motion.a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        aria-label={ariaLabel}
        className="btn-circle"
        download={download}
        target={target}
        rel={rel}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        style={motionStyle}
      >
        {children}
      </motion.a>
    )
    return ring ? <span className="btn-ring-host">{ringNode}{link}</span> : link
  }

  return (
    <motion.button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      aria-label={ariaLabel}
      className="btn-circle"
      onClick={onClick}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={motionStyle}
    >
      {children}
    </motion.button>
  )
}
