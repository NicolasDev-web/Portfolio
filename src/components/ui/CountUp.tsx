import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { easings } from '@/lib/motion'

interface CountUpProps {
  /** Ex.: "5.000+", "Top 11", "−15h". Só o número conta; o resto fica parado. */
  value: string
  lang: 'pt' | 'en'
  duration?: number
  style?: React.CSSProperties
  className?: string
}

/**
 * Número que conta até o valor quando entra na tela.
 * O valor corre num motion value: nenhum re-render por frame.
 */
export function CountUp({ value, lang, duration = 1.6, style, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  const shouldReduceMotion = useReducedMotion()

  const match = value.match(/^(\D*)([\d.,]+)(.*)$/)
  const prefix = match?.[1] ?? value
  const target = match ? Number(match[2].replace(/[.,]/g, '')) : null
  const suffix = match?.[3] ?? ''

  const format = (n: number) => Math.round(n).toLocaleString(lang === 'en' ? 'en-US' : 'pt-BR')
  const count = useMotionValue(0)
  const text = useTransform(count, (n) => format(n))

  useEffect(() => {
    if (!inView || target === null) return
    const controls = animate(count, target, {
      duration: shouldReduceMotion ? 0 : duration,
      ease: easings.reveal,
    })
    return () => controls.stop()
  }, [inView, target, duration, shouldReduceMotion, count])

  const final = target === null ? value : `${prefix}${format(target)}${suffix}`

  return (
    <span
      ref={ref}
      role="img"
      aria-label={final}
      className={className}
      style={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap', ...style }}
    >
      {prefix}
      {target !== null && <motion.span>{text}</motion.span>}
      {suffix}
    </span>
  )
}
