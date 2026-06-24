/* Variantes Framer Motion compartilhadas — Agente 2 é o dono */

import type { Variants } from 'framer-motion'

/* Easings mapeados para CSS custom properties */
export const easings = {
  outExpo: [0.16, 1, 0.3, 1] as [number, number, number, number],
  inExpo:  [0.7, 0, 0.84, 0] as [number, number, number, number],
  spring:  [0.34, 1.56, 0.64, 1] as [number, number, number, number],
  inOut:   [0.45, 0, 0.55, 1] as [number, number, number, number],
} as const

export const durations = {
  fast:  0.15,
  base:  0.25,
  slow:  0.4,
  long:  0.7,
  crawl: 1.2,
} as const

/* Stagger container — dispara filhos em sequência */
export const staggerContainer = (stagger = 0.08, delay = 0.1): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: stagger,
      delayChildren: delay,
    },
  },
})

/* Reveal orquestrado — para seções de conquista/projeto; stagger mais lento */
export const orchestratedReveal = (delay = 0.15): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: delay,
    },
  },
})

/* Fade + sobe levemente */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.slow, ease: easings.outExpo },
  },
}

/* Fade simples */
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: durations.slow, ease: easings.outExpo },
  },
}

/* Slide da esquerda */
export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -24 },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: durations.slow, ease: easings.outExpo },
  },
}

/* Draw SVG path (strokeDashoffset trick) */
export const drawPath: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: durations.crawl, ease: easings.inOut },
  },
}

/* Scale in — badges/pills */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.88 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: durations.base, ease: easings.spring },
  },
}

/* Reveal de linha (clip-path) */
export const revealLine: Variants = {
  hidden: { clipPath: 'inset(0 100% 0 0)' },
  show: {
    clipPath: 'inset(0 0% 0 0)',
    transition: { duration: durations.long, ease: easings.outExpo },
  },
}

/* Count-up para números/KPIs — fade simples; animação numérica fica no componente */
export const countUp: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.4, ease: easings.outExpo } },
}
