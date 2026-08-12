import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

interface MagneticButtonProps {
  children: ReactNode
  href?: string
  onClick?: () => void
  /** Força do puxão magnético (0–1) */
  strength?: number
  ariaLabel?: string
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
  download,
  target,
  rel,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const [pointerFine, setPointerFine] = useState(false)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, { stiffness: 120, damping: 20, mass: 0.6 })
  const springY = useSpring(y, { stiffness: 120, damping: 20, mass: 0.6 })

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    setPointerFine(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setPointerFine(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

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

  if (href) {
    return (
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
