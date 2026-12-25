import '@/styles/horizon.css'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import { H, W, ridge } from './land'

/* ============================================================
   CRISTA — o próximo terreno sobe como colina e cobre o anterior.

   A forma curta das divisas; a longa, em que o sol se põe, é Horizon. É o
   mesmo sol na página inteira, um pouco mais baixo a cada vez: atrás de
   PROJETOS, no passeio de Conquistas, aqui antes de Skills e, por fim, no
   caminho do Contato.
   ============================================================ */

type Move = MotionValue<string> | string

/** O sol do site. Creme e âmbar: o laranja continua reservado à resposta. */
export function Sun({ className = '', y, halo = 0.8 }: { className?: string; y?: Move; halo?: MotionValue<number> | number }) {
  return (
    <motion.span className={`sun ${className}`} style={{ y }} aria-hidden="true">
      <motion.span className="sun__halo" style={{ opacity: halo }} />
      <span className="sun__disc" />
    </motion.span>
  )
}

const SHAPES = [ridge(120, 52, 0.4, 300, 15), ridge(130, 48, 2.5, 300, 15)]

interface CrestProps {
  /** O que está atrás da colina: a cor (ou o degradê) da seção de cima */
  from: string
  /** Cor da seção de baixo */
  to: string
  /** Com céu: a faixa fica mais alta e o sol aparece sobre a colina */
  sun?: boolean
  shape?: 0 | 1
}

export function Crest({ from, to, sun = false, shape = 0 }: CrestProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end 45%'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? ['0%', '0%'] : ['58%', '0%'])
  const sunY = useTransform(scrollYProgress, [0, 1], reduced ? ['8vmin', '8vmin'] : ['-4vmin', '16vmin'])

  return (
    <div ref={ref} className="crest" data-sun={sun || undefined} style={{ background: from }} aria-hidden="true">
      {sun && <Sun className="crest__sun" y={sunY} />}
      <motion.svg className="crest__hill" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" style={{ y }}>
        <path d={SHAPES[shape]} fill={to} />
      </motion.svg>
    </div>
  )
}
