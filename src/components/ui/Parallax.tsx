import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { MQ, useMediaQuery } from '@/lib/responsive'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'

interface ParallaxProps {
  children: ReactNode
  /** Deslocamento vertical total em px ao cruzar o viewport */
  offset?: number
  /** Direção do movimento */
  direction?: 'up' | 'down'
  /**
   * Receita 10 — fator de profundidade para parallax de ponteiro (0.02–0.12).
   * Quando definido, o elemento também responde ao mouse.
   */
  depth?: number
  style?: React.CSSProperties
  className?: string
}

/**
 * Receita 10 — parallax de prop flutuante.
 *
 * Move o elemento no eixo Y conforme a página rola e, opcionalmente,
 * em direção ao ponteiro por um fator de profundidade. Só transform,
 * sempre com will-change — nunca animar top/left.
 *
 * Reduced motion: props ficam em repouso, deriva desligada.
 *
 * Tela compacta: também em repouso. Em coluna única o painel flutuante
 * não tem vizinho lateral contra o qual derivar — ele só escorregaria
 * por cima do texto acima/abaixo — e uma spring por visual a cada frame
 * de scroll é custo sem retorno num celular.
 */
export function Parallax({
  children,
  offset = 48,
  direction = 'up',
  depth,
  style,
  className,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null)
  const shouldReduceMotion = useReducedMotion()
  const compact = useMediaQuery(MQ.compact)
  const still = !!shouldReduceMotion || compact
  const [pointerFine, setPointerFine] = useState(false)

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  })

  const sign = direction === 'up' ? 1 : -1
  const rawY = useTransform(scrollYProgress, [0, 1], [offset * sign, -offset * sign])
  const scrollY = useSpring(rawY, { stiffness: 120, damping: 30, mass: 0.4 })

  /* Deslocamento de ponteiro, somado ao de scroll */
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const px = useSpring(pointerX, { stiffness: 60, damping: 20, mass: 0.8 })
  const py = useSpring(pointerY, { stiffness: 60, damping: 20, mass: 0.8 })

  useEffect(() => {
    if (!depth) return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    setPointerFine(mq.matches)
    const onChange = (e: MediaQueryListEvent) => setPointerFine(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [depth])

  const pointerActive = !!depth && pointerFine && !shouldReduceMotion

  const handleMove = useCallback(
    (e: PointerEvent) => {
      if (!pointerActive) return
      const cx = window.innerWidth / 2
      const cy = window.innerHeight / 2
      pointerX.set((e.clientX - cx) * depth!)
      pointerY.set((e.clientY - cy) * depth!)
    },
    [pointerActive, depth, pointerX, pointerY],
  )

  useEffect(() => {
    if (!pointerActive) return
    window.addEventListener('pointermove', handleMove, { passive: true })
    return () => window.removeEventListener('pointermove', handleMove)
  }, [pointerActive, handleMove])

  /* Soma scroll + ponteiro num único transform */
  const combinedY = useTransform([scrollY, py] as never, (values: number[]) =>
    pointerActive ? values[0] + values[1] : values[0],
  )

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        ...style,
        x: pointerActive ? px : 0,
        y: still ? 0 : combinedY,
        willChange: still ? undefined : 'transform',
      }}
    >
      {children}
    </motion.div>
  )
}
