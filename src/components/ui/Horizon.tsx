import '@/styles/horizon.css'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import { Sun } from './Crest'
import { H, W, ridge } from './land'
import { MQ, useMediaQuery } from '@/lib/responsive'

/* ============================================================
   HORIZONTE — o sol se põe entre dois trechos do campo.

   É uma divisa, sem texto: a luz só muda aqui, nunca atrás do que se lê.
   Em cima começa no creme da seção que acabou; embaixo termina na noite da
   que vem, então nenhuma das duas bordas aparece como corte.

   No desktop a cena fica presa enquanto o sol desce; no celular é uma
   faixa solta, que não segura o dedo. Só anda `transform` e `opacity`.
   Com movimento reduzido, fica parada no fim de tarde.
   ============================================================ */

const FAR = ridge(150, 46, 0.5, 260, 9)
const NEAR = ridge(190, 40, 2.7, 300, 17)

function Hill({ shape, className, y, night }: { shape: string; className: string; y: MotionValue<string>; night: MotionValue<number> }) {
  return (
    <motion.div className={`horizon__hill ${className}`} style={{ y }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <path d={shape} className="horizon__day" />
        <motion.path d={shape} className="horizon__dark" style={{ opacity: night }} />
      </svg>
    </motion.div>
  )
}

export function Horizon() {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = !!useReducedMotion()
  const loose = useMediaQuery(MQ.nav)
  const pinned = !loose && !reduced

  /* Os dois percursos têm tamanhos diferentes: preso, a noite só cai depois
     que a seção de cima saiu da tela; solto, também.
     "100%" e não "end": com 'end end' o framer passa a opacidade para a
     linha do tempo nativa ("entry"), que acaba antes num alvo mais alto que
     a tela, e o céu para de acompanhar a rolagem. */
  const { scrollYProgress: p } = useScroll({ target: ref, offset: pinned ? ['start end', 'end 100%'] : ['start end', 'end start'] })
  const still = <T,>(value: T, stops: T[]) => (reduced ? stops.map(() => value) : stops)
  const set = pinned ? [0.26, 0.76] : [0.2, 0.56]
  const fall = pinned ? [0.6, 0.95] : [0.57, 0.84]
  const glow = pinned ? [0.25, 0.6, 0.78, 0.95] : [0.15, 0.42, 0.58, 0.78]

  const sunY = useTransform(p, set, still('26vh', ['0vh', '64vh']))
  const amber = useTransform(p, [glow[0], glow[1]], still(0.7, [0, 1]))
  const halo = useTransform(p, glow, still(0.8, [0.35, 1, 0.9, 0]))
  /* No céu a noite desce do alto, com o horizonte aceso até o fim; a terra
     escurece antes, para as colinas se recortarem contra essa luz. */
  const nightY = useTransform(p, fall, still('-100%', ['-100%', '0%']))
  const night = useTransform(p, [fall[0] - 0.06, fall[0] + (fall[1] - fall[0]) * 0.55], still(0, [0, 1]))
  const farY = useTransform(p, [0, set[1]], still('0%', ['26%', '0%']))
  const nearY = useTransform(p, [0, set[1]], still('0%', ['44%', '0%']))
  const step = (fall[1] - fall[0]) / 4
  const lit = [
    useTransform(p, [fall[0] + step * 2, fall[0] + step * 3], still(0, [0, 1])),
    useTransform(p, [fall[0] + step * 2.6, fall[0] + step * 3.6], still(0, [0, 1])),
    useTransform(p, [fall[0] + step * 3.2, fall[0] + step * 4.2], still(0, [0, 1])),
  ]

  return (
    <div ref={ref} className="horizon" data-pinned={pinned || undefined} aria-hidden="true">
      <div className="horizon__view">
        <div className="horizon__sky" />
        <motion.div className="horizon__sky horizon__sky--amber" style={{ opacity: amber }} />
        <Sun className="horizon__sun" y={sunY} halo={halo} />
        <motion.div className="horizon__sky horizon__sky--night" style={{ y: nightY }} />
        <Hill shape={FAR} className="horizon__hill--far" y={farY} night={night} />
        <Hill shape={NEAR} className="horizon__hill--near" y={nearY} night={night} />
        <div className="horizon__lights">
          {lit.map((opacity, i) => <motion.span key={i} style={{ opacity }} data-row={i} />)}
        </div>
        <div className="horizon__foot" />
      </div>
    </div>
  )
}
