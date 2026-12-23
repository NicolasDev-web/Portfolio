import { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  wrap,
} from 'framer-motion'
import { useTranslation } from 'react-i18next'

interface MarqueeProps {
  /** Texto a repetir. Se omitido, usa misc.marquee do i18n. */
  text?: string
  /** Velocidade base em % de largura por segundo */
  speed?: number
}

/**
 * Receita 6 — marquee direction-aware.
 * (ref-beige, o "Unsplash Unsplash Unsplash" correndo na horizontal)
 *
 * Translação infinita em x; a direção inverte com a direção do scroll e a
 * velocidade escala levemente com a velocidade do scroll.
 *
 * É um DIVISOR entre seções, nunca conteúdo primário — por isso é
 * aria-hidden: não carrega informação que não exista em outro lugar.
 *
 * Este é o único uso legítimo de easing linear em todo o sistema.
 *
 * Reduced motion: uma cópia estática do texto, sem repetição.
 */
export function Marquee({ text, speed = 4 }: MarqueeProps) {
  const { t } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const content = text ?? t('misc.marquee')

  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const scrollVelocity = useVelocity(scrollY)
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 })
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], { clamp: false })

  /* Receita 4 — o trilho inclina com a velocidade da rolagem, até 6°. */
  const skewX = useTransform(smoothVelocity, [-2400, 2400], [6, -6], { clamp: true })

  /* wrap(-50, 0) porque o track renderiza 4 cópias: deslocar 50% devolve
     o track à posição visualmente idêntica, criando o loop sem costura. */
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`)
  const directionFactor = useRef(1)

  /* Fora da tela o trilho não anda: o rAF continua registrado, mas
     sai na primeira linha — nada de escrever transform num elemento
     que ninguém vê. */
  const railRef = useRef<HTMLDivElement>(null)
  const onScreen = useInView(railRef, { margin: '200px 0px' })

  useAnimationFrame((_t, delta) => {
    if (shouldReduceMotion || !onScreen) return

    let moveBy = directionFactor.current * speed * (delta / 1000)

    /* A direção acompanha o scroll: rolar para cima inverte a marcha. */
    if (velocityFactor.get() < 0) directionFactor.current = -1
    else if (velocityFactor.get() > 0) directionFactor.current = 1

    moveBy += directionFactor.current * moveBy * velocityFactor.get()
    baseX.set(baseX.get() + moveBy)
  })

  const railStyle: React.CSSProperties = {
    borderTop: '1px solid var(--border-hairline)',
    borderBottom: '1px solid var(--border-hairline)',
    paddingBlock: 'var(--space-6)',
    overflow: 'hidden',
    userSelect: 'none',
  }

  if (shouldReduceMotion) {
    return (
      <div style={railStyle} aria-hidden="true">
        <span
          className="t-display-2"
          style={{ display: 'block', paddingInline: 'var(--gutter)', color: 'var(--text-primary)' }}
        >
          {content}
        </span>
      </div>
    )
  }

  return (
    <div ref={railRef} style={railStyle} aria-hidden="true">
      <motion.div
        style={{ x, skewX, display: 'flex', flexWrap: 'nowrap', whiteSpace: 'nowrap', willChange: 'transform' }}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <span
            key={i}
            className="t-display-2"
            style={{ paddingRight: '0.4em', color: 'var(--text-primary)' }}
          >
            {content}
          </span>
        ))}
      </motion.div>
    </div>
  )
}
